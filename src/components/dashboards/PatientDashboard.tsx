"use client";

import { useState, useEffect, useCallback } from "react";
import {
  FileText, Shield, Users, Plus, Lock, Unlock,
  RefreshCw, Activity, Hash, ChevronRight, AlertCircle,
  CheckCircle2, Clock, User, Zap, Eye
} from "lucide-react";
import RecordCard from "@/components/RecordCard";
import TransactionHistory from "@/components/TransactionHistory";
import { MedicalRecord, PatientProfile, UserRole } from "@/types/blockchain";
import { timestampToDate, generateSampleRecordData, formatAddress } from "@/lib/cryptoUtils";
import type { useBlockchain } from "@/hooks/useBlockchain";

type BlockchainHook = ReturnType<typeof useBlockchain>;

interface PatientDashboardProps {
  blockchain: BlockchainHook;
}

type ActiveView = "records" | "access" | "profile" | "transactions";

export default function PatientDashboard({ blockchain }: PatientDashboardProps) {
  const {
    walletState, transactions, isLoading, error,
    getPatient, getPatientRecordIds, getMedicalRecord,
    getPatientDoctors, grantAccess, revokeAccess, verifyRecord,
  } = blockchain;

  const [activeView, setActiveView] = useState<ActiveView>("records");
  const [profile, setProfile] = useState<PatientProfile | null>(null);
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [doctors, setDoctors] = useState<string[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  // Grant access form
  const [showGrantForm, setShowGrantForm] = useState(false);
  const [grantForm, setGrantForm] = useState({
    doctorAddress: "",
    permissionLevel: "read",
    expiresDays: "0",
  });
  const [grantSuccess, setGrantSuccess] = useState(false);
  const [grantError, setGrantError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!walletState.address) return;
    setRefreshing(true);
    try {
      // Load patient profile
      const pt = await getPatient(walletState.address);
      setProfile(pt as PatientProfile);

      // Load records
      const ids = await getPatientRecordIds(walletState.address);
      const recordPromises = (ids as bigint[]).map((id) => getMedicalRecord(id));
      const recs = await Promise.allSettled(recordPromises);
      const validRecs = recs
        .filter((r): r is PromiseFulfilledResult<MedicalRecord> => r.status === "fulfilled")
        .map((r) => r.value);
      setRecords(validRecs);

      // Load doctors
      const docs = await getPatientDoctors(walletState.address);
      setDoctors(docs as string[]);
    } catch {
      // Silently fail if contract not deployed yet
    } finally {
      setRefreshing(false);
    }
  }, [walletState.address, getPatient, getPatientRecordIds, getMedicalRecord, getPatientDoctors]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleGrantAccess = async (e: React.FormEvent) => {
    e.preventDefault();
    setGrantError(null);
    try {
      const expiresSecs =
        grantForm.expiresDays === "0"
          ? 0
          : Math.floor(Date.now() / 1000) + parseInt(grantForm.expiresDays) * 86400;

      await grantAccess(grantForm.doctorAddress, grantForm.permissionLevel, expiresSecs);
      setGrantSuccess(true);
      setShowGrantForm(false);
      setGrantForm({ doctorAddress: "", permissionLevel: "read", expiresDays: "0" });
      await loadData();
    } catch (err) {
      setGrantError(err instanceof Error ? err.message : "Failed to grant access");
    }
  };

  const handleRevokeAccess = async (doctorAddress: string) => {
    try {
      await revokeAccess(doctorAddress);
      await loadData();
    } catch (err) {
      console.error("Revoke failed:", err);
    }
  };

  const handleVerifyRecord = async (recordId: bigint, hash: string) => {
    try {
      return await verifyRecord(recordId, hash);
    } catch {
      return false;
    }
  };

  const stats = [
    { label: "Medical Records", value: records.length, icon: FileText, color: "cyan" },
    { label: "Authorized Doctors", value: doctors.length, icon: Users, color: "blue" },
    { label: "Transactions", value: transactions.length, icon: Activity, color: "emerald" },
    { label: "Blood Group", value: profile?.bloodGroup || "—", icon: Zap, color: "red" },
  ];

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="p-4 bg-gray-900/60 border border-gray-700/50 rounded-2xl">
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center mb-3 ${
              color === "cyan" ? "bg-cyan-500/20 text-cyan-400" :
              color === "blue" ? "bg-blue-500/20 text-blue-400" :
              color === "emerald" ? "bg-emerald-500/20 text-emerald-400" :
              "bg-red-500/20 text-red-400"
            }`}>
              <Icon className="w-4 h-4" />
            </div>
            <div className="text-2xl font-black text-white">{value}</div>
            <div className="text-xs text-gray-500 mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* Demo Notice */}
      <div className="flex items-start gap-3 p-4 bg-yellow-900/20 border border-yellow-700/50 rounded-xl">
        <AlertCircle className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-yellow-300">
          <strong>Demo Mode:</strong> Contract must be deployed on Ethereum before blockchain functions work.
          Deploy MedicalRecords.sol and update <code className="text-yellow-500">CONTRACT_ADDRESS</code> in <code className="text-yellow-500">src/types/blockchain.ts</code>.
          The UI is fully functional once connected to a deployed contract.
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-1 p-1 bg-gray-900/50 border border-gray-800 rounded-2xl">
        {[
          { id: "records", label: "My Records", icon: FileText },
          { id: "access", label: "Access Control", icon: Shield },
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
          title="Refresh"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
        </button>
      </div>

      {/* Records View */}
      {activeView === "records" && (
        <div className="space-y-4 tab-content">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-white">Medical Records</h3>
            <span className="text-xs text-gray-500 bg-gray-800 px-2 py-1 rounded-lg">
              {records.length} record{records.length !== 1 ? "s" : ""}
            </span>
          </div>

          {records.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 gap-4">
              <div className="w-16 h-16 bg-gray-800 rounded-2xl flex items-center justify-center">
                <FileText className="w-8 h-8 text-gray-600" />
              </div>
              <div className="text-center">
                <p className="text-gray-400 font-medium">No medical records yet</p>
                <p className="text-gray-600 text-sm mt-1">
                  Grant a doctor access to your records and they can create entries
                </p>
              </div>
              <button
                onClick={() => setActiveView("access")}
                className="flex items-center gap-2 px-4 py-2 bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 rounded-xl text-sm hover:bg-cyan-500/20 transition-colors"
              >
                <Shield className="w-4 h-4" />
                Manage Access
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {records.map((record) => (
                <RecordCard
                  key={record.id.toString()}
                  record={record}
                  onVerify={handleVerifyRecord}
                />
              ))}
            </div>
          )}

          {/* Sample Record Cards (Demo) */}
          {records.length === 0 && (
            <div className="mt-4">
              <p className="text-xs text-gray-600 text-center mb-3">— Sample record preview (demo) —</p>
              <SampleRecordDemo />
            </div>
          )}
        </div>
      )}

      {/* Access Control View */}
      {activeView === "access" && (
        <div className="space-y-4 tab-content">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-white">Access Permissions</h3>
            <button
              onClick={() => setShowGrantForm(!showGrantForm)}
              className="flex items-center gap-2 px-3 py-1.5 bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 rounded-xl text-sm hover:bg-cyan-500/20 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Grant Access
            </button>
          </div>

          {grantSuccess && (
            <div className="flex items-center gap-2 p-3 bg-emerald-900/20 border border-emerald-700/50 rounded-xl text-emerald-400 text-sm">
              <CheckCircle2 className="w-4 h-4" />
              Access granted successfully on blockchain!
            </div>
          )}

          {/* Grant Access Form */}
          {showGrantForm && (
            <form onSubmit={handleGrantAccess} className="p-5 bg-gray-900 border border-gray-700 rounded-2xl space-y-4">
              <h4 className="font-medium text-white">Grant Doctor Access</h4>

              {grantError && (
                <div className="flex items-center gap-2 p-3 bg-red-900/20 border border-red-700/50 rounded-xl text-red-400 text-xs">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {grantError}
                </div>
              )}

              <div>
                <label className="block text-xs text-gray-400 mb-1.5">Doctor Wallet Address *</label>
                <input
                  type="text"
                  required
                  value={grantForm.doctorAddress}
                  onChange={(e) => setGrantForm((f) => ({ ...f, doctorAddress: e.target.value }))}
                  placeholder="0x..."
                  className="w-full px-3 py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-sm text-white font-mono placeholder-gray-600 focus:outline-none focus:border-cyan-500/50"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-gray-400 mb-1.5">Permission Level</label>
                  <select
                    value={grantForm.permissionLevel}
                    onChange={(e) => setGrantForm((f) => ({ ...f, permissionLevel: e.target.value }))}
                    className="w-full px-3 py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-sm text-white focus:outline-none focus:border-cyan-500/50"
                  >
                    <option value="read">Read Only</option>
                    <option value="write">Read & Write</option>
                    <option value="full">Full Access</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1.5">Expires In</label>
                  <select
                    value={grantForm.expiresDays}
                    onChange={(e) => setGrantForm((f) => ({ ...f, expiresDays: e.target.value }))}
                    className="w-full px-3 py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-sm text-white focus:outline-none focus:border-cyan-500/50"
                  >
                    <option value="0">Permanent</option>
                    <option value="1">1 Day</option>
                    <option value="7">7 Days</option>
                    <option value="30">30 Days</option>
                    <option value="90">90 Days</option>
                    <option value="365">1 Year</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-xl text-sm disabled:opacity-50 hover:opacity-90 transition-opacity"
                >
                  {isLoading ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <Lock className="w-4 h-4" />
                  )}
                  Grant Access
                </button>
                <button
                  type="button"
                  onClick={() => setShowGrantForm(false)}
                  className="px-4 py-2.5 bg-gray-800 text-gray-400 rounded-xl text-sm hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* Doctor List */}
          {doctors.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 gap-3">
              <div className="w-14 h-14 bg-gray-800 rounded-2xl flex items-center justify-center">
                <Users className="w-7 h-7 text-gray-600" />
              </div>
              <p className="text-gray-400 text-sm">No doctors have been granted access</p>
            </div>
          ) : (
            <div className="space-y-3">
              {doctors.map((doctorAddr) => (
                <div key={doctorAddr} className="flex items-center justify-between p-4 bg-gray-900 border border-gray-700 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-blue-500/20 rounded-xl flex items-center justify-center">
                      <User className="w-4 h-4 text-blue-400" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-white font-mono">
                        {formatAddress(doctorAddr)}
                      </div>
                      <div className="text-xs text-green-400 flex items-center gap-1">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                        Access Active
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => handleRevokeAccess(doctorAddr)}
                    disabled={isLoading}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl text-xs hover:bg-red-500/20 transition-colors"
                  >
                    <Unlock className="w-3.5 h-3.5" />
                    Revoke
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Profile View */}
      {activeView === "profile" && (
        <div className="space-y-4 tab-content">
          <h3 className="font-semibold text-white">Patient Profile</h3>
          <div className="p-6 bg-gray-900 border border-gray-700 rounded-2xl space-y-4">
            {profile ? (
              <>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-teal-600/20 border border-emerald-500/30 flex items-center justify-center">
                    <User className="w-8 h-8 text-emerald-400" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">{profile.name}</h3>
                    <p className="text-sm text-emerald-400">Registered Patient</p>
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  {[
                    { label: "Date of Birth", value: profile.dateOfBirth },
                    { label: "Blood Group", value: profile.bloodGroup },
                    { label: "Registered", value: timestampToDate(profile.registeredAt) },
                    { label: "Status", value: profile.isActive ? "Active" : "Inactive" },
                    { label: "Total Records", value: profile.recordIds?.length?.toString() || "0" },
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
              <div className="text-center py-8 text-gray-500">
                {refreshing ? (
                  <div className="flex justify-center">
                    <div className="w-6 h-6 border-2 border-gray-700 border-t-cyan-500 rounded-full animate-spin" />
                  </div>
                ) : (
                  <p className="text-sm">Connect wallet and ensure contract is deployed to view profile</p>
                )}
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

// Demo sample records
function SampleRecordDemo() {
  const sampleRecords = [
    {
      id: BigInt(1),
      patientAddress: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
      doctorAddress: "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC",
      recordType: "Diagnosis",
      title: "Annual Health Checkup — All Clear",
      dataHash: "a3f2e1b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2",
      ipfsHash: "QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG",
      createdAt: BigInt(Math.floor(Date.now() / 1000) - 86400 * 5),
      updatedAt: BigInt(Math.floor(Date.now() / 1000) - 86400 * 5),
      status: 0,
      updateHashes: [],
    },
    {
      id: BigInt(2),
      patientAddress: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
      doctorAddress: "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC",
      recordType: "Prescription",
      title: "Antibiotic Course — Amoxicillin 500mg",
      dataHash: "b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5",
      ipfsHash: "QmZ4tDuvesekSs4qM5ZBKpXiZGun7S2CYtEZRB3DYXkjGx",
      createdAt: BigInt(Math.floor(Date.now() / 1000) - 86400 * 2),
      updatedAt: BigInt(Math.floor(Date.now() / 1000) - 86400 * 2),
      status: 0,
      updateHashes: ["previous_hash_abc123"],
    },
  ];

  return (
    <div className="space-y-3 opacity-60">
      {sampleRecords.map((record) => (
        <RecordCard key={record.id.toString()} record={record} />
      ))}
    </div>
  );
}
