"use client";

import { useState } from "react";
import { X, User, Stethoscope, Shield, ArrowRight, AlertCircle } from "lucide-react";
import { BLOOD_GROUPS, SPECIALIZATIONS } from "@/types/blockchain";
import type { useBlockchain } from "@/hooks/useBlockchain";

type BlockchainHook = ReturnType<typeof useBlockchain>;

interface RegisterModalProps {
  blockchain: BlockchainHook;
  onClose: () => void;
}

type RegisterTab = "patient" | "doctor";

export default function RegisterModal({ blockchain, onClose }: RegisterModalProps) {
  const [activeTab, setActiveTab] = useState<RegisterTab>("patient");
  const [success, setSuccess] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const { registerPatient, registerDoctor, isLoading } = blockchain;

  // Patient form state
  const [patientForm, setPatientForm] = useState({
    name: "",
    dateOfBirth: "",
    bloodGroup: "O+",
    contactInfo: "",
  });

  // Doctor form state
  const [doctorForm, setDoctorForm] = useState({
    name: "",
    specialization: "General Medicine",
    licenseNumber: "",
    hospitalAffiliation: "",
  });

  const handlePatientSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    try {
      await registerPatient(
        patientForm.name,
        patientForm.dateOfBirth,
        patientForm.bloodGroup,
        patientForm.contactInfo
      );
      setSuccess(true);
      setTimeout(onClose, 2500);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Registration failed";
      setLocalError(msg.includes("already registered") ? "This wallet is already registered." : msg);
    }
  };

  const handleDoctorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    try {
      await registerDoctor(
        doctorForm.name,
        doctorForm.specialization,
        doctorForm.licenseNumber,
        doctorForm.hospitalAffiliation
      );
      setSuccess(true);
      setTimeout(onClose, 2500);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Registration failed";
      setLocalError(msg.includes("already registered") ? "This wallet is already registered." : msg);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-gray-900 border border-gray-700 rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-gray-800">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-cyan-500/20 to-blue-600/20 border border-cyan-500/30 rounded-xl flex items-center justify-center">
                <Shield className="w-5 h-5 text-cyan-400" />
              </div>
              <div>
                <h2 className="font-bold text-white">Register on MediChain</h2>
                <p className="text-xs text-gray-500">Your role will be stored on the Ethereum blockchain</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-gray-800 rounded-xl transition-colors">
              <X className="w-5 h-5 text-gray-400" />
            </button>
          </div>
        </div>

        {/* Success State */}
        {success ? (
          <div className="p-10 flex flex-col items-center gap-4 text-center">
            <div className="w-16 h-16 bg-emerald-500/20 border border-emerald-500/30 rounded-2xl flex items-center justify-center">
              <Shield className="w-8 h-8 text-emerald-400" />
            </div>
            <h3 className="text-xl font-bold text-white">Registration Successful!</h3>
            <p className="text-gray-400 text-sm">
              Your profile has been stored on the Ethereum blockchain. Transaction confirmed!
            </p>
            <div className="w-8 h-1 bg-emerald-500 rounded-full animate-pulse" />
          </div>
        ) : (
          <>
            {/* Tabs */}
            <div className="flex p-2 gap-2 border-b border-gray-800 mx-4 mt-4">
              <button
                onClick={() => setActiveTab("patient")}
                className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                  activeTab === "patient"
                    ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                    : "text-gray-500 hover:text-gray-300 hover:bg-gray-800/50"
                }`}
              >
                <User className="w-4 h-4" />
                Register as Patient
              </button>
              <button
                onClick={() => setActiveTab("doctor")}
                className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                  activeTab === "doctor"
                    ? "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                    : "text-gray-500 hover:text-gray-300 hover:bg-gray-800/50"
                }`}
              >
                <Stethoscope className="w-4 h-4" />
                Register as Doctor
              </button>
            </div>

            {/* Error */}
            {localError && (
              <div className="mx-6 mt-4 flex items-center gap-3 p-3 bg-red-900/20 border border-red-700/50 rounded-xl text-red-400 text-sm">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                {localError}
              </div>
            )}

            {/* Patient Form */}
            {activeTab === "patient" && (
              <form onSubmit={handlePatientSubmit} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1.5">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={patientForm.name}
                    onChange={(e) => setPatientForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="John Doe"
                    className="w-full px-3 py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:border-emerald-500/50 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1.5">Date of Birth *</label>
                  <input
                    type="date"
                    required
                    value={patientForm.dateOfBirth}
                    onChange={(e) => setPatientForm((p) => ({ ...p, dateOfBirth: e.target.value }))}
                    className="w-full px-3 py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:border-emerald-500/50 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1.5">Blood Group</label>
                  <select
                    value={patientForm.bloodGroup}
                    onChange={(e) => setPatientForm((p) => ({ ...p, bloodGroup: e.target.value }))}
                    className="w-full px-3 py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500/50 transition-colors"
                  >
                    {BLOOD_GROUPS.map((bg) => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1.5">Contact Info</label>
                  <input
                    type="text"
                    value={patientForm.contactInfo}
                    onChange={(e) => setPatientForm((p) => ({ ...p, contactInfo: e.target.value }))}
                    placeholder="Phone or email (will be hashed)"
                    className="w-full px-3 py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:border-emerald-500/50 transition-colors"
                  />
                </div>

                <div className="p-3 bg-emerald-900/20 border border-emerald-700/50 rounded-xl text-xs text-emerald-400">
                  This transaction will register your wallet as a Patient on the Ethereum blockchain and cost a small amount of gas.
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-semibold rounded-xl transition-all disabled:opacity-50 shadow-lg shadow-emerald-500/20"
                >
                  {isLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Registering on Blockchain...
                    </>
                  ) : (
                    <>
                      Register as Patient
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            )}

            {/* Doctor Form */}
            {activeTab === "doctor" && (
              <form onSubmit={handleDoctorSubmit} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1.5">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={doctorForm.name}
                    onChange={(e) => setDoctorForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="Dr. Jane Smith"
                    className="w-full px-3 py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500/50 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1.5">Specialization</label>
                  <select
                    value={doctorForm.specialization}
                    onChange={(e) => setDoctorForm((p) => ({ ...p, specialization: e.target.value }))}
                    className="w-full px-3 py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500/50 transition-colors"
                  >
                    {SPECIALIZATIONS.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1.5">License Number *</label>
                  <input
                    type="text"
                    required
                    value={doctorForm.licenseNumber}
                    onChange={(e) => setDoctorForm((p) => ({ ...p, licenseNumber: e.target.value }))}
                    placeholder="MD-2024-12345"
                    className="w-full px-3 py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500/50 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1.5">Hospital / Clinic</label>
                  <input
                    type="text"
                    value={doctorForm.hospitalAffiliation}
                    onChange={(e) => setDoctorForm((p) => ({ ...p, hospitalAffiliation: e.target.value }))}
                    placeholder="City General Hospital"
                    className="w-full px-3 py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500/50 transition-colors"
                  />
                </div>

                <div className="p-3 bg-blue-900/20 border border-blue-700/50 rounded-xl text-xs text-blue-400">
                  Doctors require admin verification before they can create medical records. You will be notified once verified.
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 text-white font-semibold rounded-xl transition-all disabled:opacity-50 shadow-lg shadow-blue-500/20"
                >
                  {isLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Registering on Blockchain...
                    </>
                  ) : (
                    <>
                      Register as Doctor
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
}
