"use client";

import { useState, useEffect, useCallback } from "react";
import {
  FileText, Users, Plus, Activity, RefreshCw,
  Hash, AlertCircle, CheckCircle2, User, Stethoscope, Shield
} from "lucide-react";
import RecordCard from "@/components/RecordCard";
import TransactionHistory from "@/components/TransactionHistory";
import { MedicalRecord, RECORD_TYPES, DoctorProfile } from "@/types/blockchain";
import { timestampToDate, generateSampleRecordData, formatAddress } from "@/lib/cryptoUtils";
import type { useBlockchain } from "@/hooks/useBlockchain";

type BlockchainHook = ReturnType<typeof useBlockchain>;

interface DoctorDashboardProps {
  blockchain: BlockchainHook;
}

type ActiveView = "create" | "patients" | "profile" | "transactions";

export default function DoctorDashboard({ blockchain }: DoctorDashboardProps) {
  const {
    walletState, transactions, isLoading,
    getDoctor, createMedicalRecord, getDoctorPatients,
    getPatientRecordIds, getMedicalRecord,
  } = blockchain;

  const [activeView, setActiveView] = useState<ActiveView>("create");
  const [profile, setProfile] = useState<DoctorProfile | null>(null);
  const [patients, setPatients] = useState<string[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<string>("");
  const [patientRecords, setPatientRecords] = useState<MedicalRecord[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [createSuccess, setCreateSuccess] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  // Record creation form
  const [recordForm, setRecordForm] = useState({
    patientAddress: "",
    recordType: "Diagnosis",
    title: "",
    details: "",
  });

  const loadData = useCallback(async () => {
    if (!walletState.address) return;
    setRefreshing(true);
    try {
      const doc = await getDoctor(walletState.address);
      setProfile(doc as DoctorProfile);

      const pts = await getDoctorPatients(walletState.address);
      setPatients(pts as string[]);
    } catch {
      // Contract not deployed
    } finally {
      setRefreshing(false);
    }
  }, [walletState.address, getDoctor, getDoctorPatients]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const loadPatientRecords = useCallback(async (patientAddr: string) => {
    if (!patientAddr) return;
    try {
      const ids = await getPatientRecordIds(patientAddr);
      const recs = await Promise.allSettled(
        (ids as bigint[]).map((id) => getMedicalRecord(id))
      );
      setPatientRecords(
        recs
          .filter((r): r is PromiseFulfilledResult<MedicalRecord> => r.status === "fulfilled")
          .map((r) => r.value)
      );
    } catch {
      setPatientRecords([]);
    }
  }, [getPatientRecordIds, getMedicalRecord]);

  useEffect(() => {
    if (selectedPatient) loadPatientRecords(selectedPatient);
  }, [selectedPatient, loadPatientRecords]);

  const handleCreateRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError(null);
    setCreateSuccess(false);

    try {
      const { hash, ipfsHash } = generateSampleRecordData(
        recordForm.patientAddress,
        recordForm.recordType,
        recordForm.title,
        recordForm.details
      );

      await createMedicalRecord(
        recordForm.patientAddress,
        recordForm.recordType,
        recordForm.title,
        hash,
        ipfsHash
      );

      setCreateSuccess(true);
      setRecordForm({ patientAddress: "", recordType: "Diagnosis", title: "", details: "" });
      await loadData();
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : "Failed to create record");
    }
  };

  const isVerified = profile?.isVerified;

  return (
    <div className="space-y-6">
      {/* Verification Banner */}
      {profile && !isVerified && (
        <div className="flex items-start gap-3 p-4 bg-yellow-900/20 border border-yellow-700/50 rounded-xl">
          <AlertCircle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
          <div>
            <div className="text-sm font-semibold text-yellow-300 mb-1">Pending Admin Verification</div>
            <p className="text-xs text-yellow-400/80">
              Your doctor account is registered but not yet verified by an admin. 
              You cannot create medical records until verified. Please contact your hospital administrator.
            </p>
          </div>
        </div>
      )}

      {!profile && (
        <div className="flex items-start gap-3 p-4 bg-yellow-900/20 border border-yellow-700/50 rounded-xl">
          <AlertCircle className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-yellow-300">
            <strong>Demo Mode:</strong> Deploy the smart contract and update CONTRACT_ADDRESS to enable full blockchain functionality.
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Status", value: isVerified ? "Verified" : "Pending", icon: Shield, color: isVerified ? "emerald" : "yellow" },
          { label: "Patients", value: patients.length, icon: Users, color: "blue" },
          { label: "Specialization", value: profile?.specialization?.split(" ")[0] || "—", icon: Stethoscope, color: "purple" },
          { label: "Transactions", value: transactions.length, icon: Activity, color: "cyan" },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="p-4 bg-gray-900/60 border border-gray-700/50 rounded-2xl">
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center mb-3 ${
              color === "emerald" ? "bg-emerald-500/20 text-emerald-400" :
              color === "yellow" ? "bg-yellow-500/20 text-yellow-400" :
              color === "blue" ? "bg-blue-500/20 text-blue-400" :
              color === "purple" ? "bg-purple-500/20 text-purple-400" :
              "bg-cyan-500/20 text-cyan-400"
            }`}>
              <Icon className="w-4 h-4" />
            </div>
            <div className="text-lg font-black text-white truncate">{value}</div>
            <div className="text-xs text-gray-500 mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-1 p-1 bg-gray-900/50 border border-gray-800 rounded-2xl">
        {[
          { id: "create", label: "Create Record", icon: Plus },
          { id: "patients", label: "My Patients", icon: Users },
          { id: "profile", label: "Profile", icon: User },
          { id: "transactions", label: "Transactions", icon: Activity },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveView(id as ActiveView)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-medium transition-colors ${
              activeView === id
                ? "bg-gray-700 text-white shadow-sm"
                : "text-gray-500 hover:text-gray-300"
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{label}</span>
          </button>
        ))}
        <button
          onClick={loadData}
          className="p-2 rounded-xl text-gray-500 hover:text-cyan-400 hover:bg-gray-700 transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
        </button>
      </div>

      {/* Create Record View */}
      {activeView === "create" && (
        <div className="space-y-4 tab-content">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-white">Create Medical Record</h3>
            {isVerified && (
              <span className="text-xs text-emerald-400 bg-emerald-900/30 px-2 py-1 rounded-lg">
                ✓ Verified Doctor
              </span>
            )}
          </div>

          {createSuccess && (
            <div className="flex items-center gap-2 p-3 bg-emerald-900/20 border border-emerald-700/50 rounded-xl text-emerald-400 text-sm">
              <CheckCircle2 className="w-4 h-4" />
              Medical record created successfully on the blockchain!
            </div>
          )}

          {createError && (
            <div className="flex items-center gap-2 p-3 bg-red-900/20 border border-red-700/50 rounded-xl text-red-400 text-sm">
              <AlertCircle className="w-4 h-4" />
              {createError}
            </div>
          )}

          <form onSubmit={handleCreateRecord} className="p-6 bg-gray-900 border border-gray-700 rounded-2xl space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5">
                Patient Wallet Address *
              </label>
              <input
                type="text"
                required
                value={recordForm.patientAddress}
                onChange={(e) => setRecordForm((f) => ({ ...f, patientAddress: e.target.value }))}
                placeholder="0x..."
                className="w-full px-3 py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-sm text-white font-mono placeholder-gray-600 focus:outline-none focus:border-blue-500/50"
              />
              <p className="text-xs text-gray-600 mt-1">
                Patient must have granted you access first
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1.5">Record Type *</label>
                <select
                  value={recordForm.recordType}
                  onChange={(e) => setRecordForm((f) => ({ ...f, recordType: e.target.value }))}
                  className="w-full px-3 py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500/50"
                >
                  {RECORD_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1.5">Record Title *</label>
                <input
                  type="text"
                  required
                  value={recordForm.title}
                  onChange={(e) => setRecordForm((f) => ({ ...f, title: e.target.value }))}
                  placeholder="Brief summary..."
                  className="w-full px-3 py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500/50"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5">Medical Details</label>
              <textarea
                rows={4}
                value={recordForm.details}
                onChange={(e) => setRecordForm((f) => ({ ...f, details: e.target.value }))}
                placeholder="Clinical notes, findings, recommendations..."
                className="w-full px-3 py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500/50 resize-none"
              />
            </div>

            {/* Hash Preview */}
            {(recordForm.title || recordForm.details) && (
              <div className="p-3 bg-gray-800/50 rounded-xl">
                <div className="flex items-center gap-2 mb-1.5">
                  <Hash className="w-3.5 h-3.5 text-cyan-400" />
                  <span className="text-xs text-gray-500">SHA-256 Hash Preview (auto-generated)</span>
                </div>
                <p className="text-xs font-mono text-gray-400 break-all">
                  {generateSampleRecordData(
                    recordForm.patientAddress || "patient",
                    recordForm.recordType,
                    recordForm.title || "title",
                    recordForm.details
                  ).hash}
                </p>
                <p className="text-xs text-gray-600 mt-1">
                  This hash will be stored immutably on the blockchain
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading || !isVerified}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 text-white font-semibold rounded-xl transition-all disabled:opacity-50 shadow-lg shadow-blue-500/20"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Writing to Blockchain...
                </>
              ) : !isVerified ? (
                <>
                  <AlertCircle className="w-4 h-4" />
                  Verification Required
                </>
              ) : (
                <>
                  <FileText className="w-4 h-4" />
                  Create Medical Record
                </>
              )}
            </button>
          </form>
        </div>
      )}

      {/* Patients View */}
      {activeView === "patients" && (
        <div className="space-y-4 tab-content">
          <h3 className="font-semibold text-white">Authorized Patients</h3>

          {patients.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 gap-3">
              <div className="w-14 h-14 bg-gray-800 rounded-2xl flex items-center justify-center">
                <Users className="w-7 h-7 text-gray-600" />
              </div>
              <p className="text-gray-400 text-sm">No patients have granted you access yet</p>
              <p className="text-gray-600 text-xs">Patients must grant access before you can view their records</p>
            </div>
          ) : (
            <div className="space-y-3">
              {patients.map((patientAddr) => (
                <div key={patientAddr} className="p-4 bg-gray-900 border border-gray-700 rounded-xl">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-emerald-500/20 rounded-xl flex items-center justify-center">
                        <User className="w-4 h-4 text-emerald-400" />
                      </div>
                      <div>
                        <div className="text-sm font-mono text-white">{formatAddress(patientAddr)}</div>
                        <div className="text-xs text-emerald-400">Access Granted</div>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setSelectedPatient(patientAddr);
                      }}
                      className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
                    >
                      View Records
                    </button>
                  </div>

                  {selectedPatient === patientAddr && patientRecords.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-gray-700 space-y-2">
                      {patientRecords.map((rec) => (
                        <RecordCard key={rec.id.toString()} record={rec} />
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Profile View */}
      {activeView === "profile" && (
        <div className="space-y-4 tab-content">
          <h3 className="font-semibold text-white">Doctor Profile</h3>
          <div className="p-6 bg-gray-900 border border-gray-700 rounded-2xl space-y-4">
            {profile ? (
              <>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500/20 to-indigo-600/20 border border-blue-500/30 flex items-center justify-center">
                    <Stethoscope className="w-8 h-8 text-blue-400" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">{profile.name}</h3>
                    <p className="text-sm text-blue-400">{profile.specialization}</p>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      profile.isVerified
                        ? "bg-emerald-900/40 text-emerald-400"
                        : "bg-yellow-900/40 text-yellow-400"
                    }`}>
                      {profile.isVerified ? "✓ Verified" : "⏳ Pending Verification"}
                    </span>
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  {[
                    { label: "License Number", value: profile.licenseNumber },
                    { label: "Hospital", value: profile.hospitalAffiliation },
                    { label: "Registered", value: timestampToDate(profile.registeredAt) },
                    { label: "Status", value: profile.isActive ? "Active" : "Inactive" },
                  ].map(({ label, value }) => (
                    <div key={label} className="p-3 bg-gray-800/50 rounded-xl">
                      <div className="text-xs text-gray-500 mb-1">{label}</div>
                      <div className="text-sm font-medium text-white">{value}</div>
                    </div>
                  ))}
                  <div className="p-3 bg-gray-800/50 rounded-xl sm:col-span-2">
                    <div className="text-xs text-gray-500 mb-1">Wallet Address</div>
                    <div className="text-xs font-mono text-cyan-400 break-all">{profile.walletAddress}</div>
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center py-8 text-gray-500 text-sm">
                Connect wallet and deploy contract to view profile
              </div>
            )}
          </div>
        </div>
      )}

      {/* Transactions View */}
      {activeView === "transactions" && (
        <div className="space-y-4 tab-content">
          <h3 className="font-semibold text-white">Transaction History</h3>
          <div className="p-4 bg-gray-900 border border-gray-700 rounded-2xl">
            <TransactionHistory transactions={transactions} />
          </div>
        </div>
      )}
    </div>
  );
}
