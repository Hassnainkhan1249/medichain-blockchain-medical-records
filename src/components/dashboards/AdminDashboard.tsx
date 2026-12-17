"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Users, Shield, Activity, CheckCircle2, AlertCircle,
  RefreshCw, BarChart3, Zap, Lock, Globe, Database,
  User, Stethoscope, FileText
} from "lucide-react";
import TransactionHistory from "@/components/TransactionHistory";
import { SystemStats } from "@/types/blockchain";
import { formatAddress, timestampToDate } from "@/lib/cryptoUtils";
import type { useBlockchain } from "@/hooks/useBlockchain";

type BlockchainHook = ReturnType<typeof useBlockchain>;

interface AdminDashboardProps {
  blockchain: BlockchainHook;
}

type ActiveView = "overview" | "verify" | "stats" | "transactions";

export default function AdminDashboard({ blockchain }: AdminDashboardProps) {
  const {
    walletState, transactions, isLoading,
    getSystemStats, verifyDoctor,
  } = blockchain;

  const [activeView, setActiveView] = useState<ActiveView>("overview");
  const [systemStats, setSystemStats] = useState<SystemStats | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [verifyAddress, setVerifyAddress] = useState("");
  const [verifySuccess, setVerifySuccess] = useState(false);
  const [verifyError, setVerifyError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setRefreshing(true);
    try {
      const stats = await getSystemStats();
      setSystemStats(stats as SystemStats);
    } catch {
      // Contract not deployed
    } finally {
      setRefreshing(false);
    }
  }, [getSystemStats]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleVerifyDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    setVerifyError(null);
    setVerifySuccess(false);

    try {
      await verifyDoctor(verifyAddress);
      setVerifySuccess(true);
      setVerifyAddress("");
      await loadData();
    } catch (err) {
      setVerifyError(err instanceof Error ? err.message : "Verification failed");
    }
  };

  const stats = [
    {
      label: "Total Patients",
      value: systemStats ? systemStats.totalPatients.toString() : "—",
      icon: User,
      color: "emerald",
    },
    {
      label: "Total Doctors",
      value: systemStats ? systemStats.totalDoctors.toString() : "—",
      icon: Stethoscope,
      color: "blue",
    },
    {
      label: "Medical Records",
      value: systemStats ? systemStats.totalRecords.toString() : "—",
      icon: FileText,
      color: "cyan",
    },
    {
      label: "Admins",
      value: systemStats ? systemStats.totalAdmins.toString() : "—",
      icon: Shield,
      color: "purple",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Demo Notice */}
      <div className="flex items-start gap-3 p-4 bg-purple-900/20 border border-purple-700/50 rounded-xl">
        <Shield className="w-4 h-4 text-purple-400 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-purple-300">
          <strong>Admin Panel:</strong> You have full administrative access.
          Deploy the smart contract and update CONTRACT_ADDRESS to enable live blockchain management.
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="p-4 bg-gray-900/60 border border-gray-700/50 rounded-2xl">
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center mb-3 ${
              color === "emerald" ? "bg-emerald-500/20 text-emerald-400" :
              color === "blue" ? "bg-blue-500/20 text-blue-400" :
              color === "cyan" ? "bg-cyan-500/20 text-cyan-400" :
              "bg-purple-500/20 text-purple-400"
            }`}>
              <Icon className="w-4 h-4" />
            </div>
            <div className="text-2xl font-black text-white">{value}</div>
            <div className="text-xs text-gray-500 mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-1 p-1 bg-gray-900/50 border border-gray-800 rounded-2xl">
        {[
          { id: "overview", label: "Overview", icon: BarChart3 },
          { id: "verify", label: "Verify Doctors", icon: CheckCircle2 },
          { id: "stats", label: "Blockchain Stats", icon: Globe },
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

      {/* Overview */}
      {activeView === "overview" && (
        <div className="space-y-4 tab-content">
          <h3 className="font-semibold text-white">System Overview</h3>

          {/* Feature Cards */}
          <div className="grid sm:grid-cols-2 gap-4">
            {[
              {
                icon: Shield,
                title: "Smart Contract Security",
                desc: "MedicalRecordsSystem.sol deployed on Ethereum. Role-based modifiers enforce access control at the EVM level.",
                color: "cyan",
                stat: "20+ Functions",
              },
              {
                icon: Lock,
                title: "Cryptographic Hashing",
                desc: "All records use SHA-256 hashing. Even 1-character changes produce a completely different hash.",
                color: "blue",
                stat: "SHA-256",
              },
              {
                icon: Database,
                title: "Immutable Storage",
                desc: "Record hashes stored permanently on Ethereum. Cannot be deleted, altered, or censored.",
                color: "purple",
                stat: "Blockchain",
              },
              {
                icon: Users,
                title: "Patient Sovereignty",
                desc: "Patients control all access. Grant/revoke doctor permissions with a single transaction.",
                color: "emerald",
                stat: "Self-Custody",
              },
            ].map(({ icon: Icon, title, desc, color, stat }) => (
              <div key={title} className="p-5 bg-gray-900 border border-gray-700 rounded-2xl">
                <div className="flex items-start justify-between mb-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    color === "cyan" ? "bg-cyan-500/20 text-cyan-400" :
                    color === "blue" ? "bg-blue-500/20 text-blue-400" :
                    color === "purple" ? "bg-purple-500/20 text-purple-400" :
                    "bg-emerald-500/20 text-emerald-400"
                  }`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs text-gray-600 bg-gray-800 px-2 py-1 rounded">{stat}</span>
                </div>
                <h4 className="font-semibold text-white mb-2">{title}</h4>
                <p className="text-xs text-gray-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>

          {/* Quick Actions */}
          <div className="p-5 bg-gray-900 border border-gray-700 rounded-2xl">
            <h4 className="font-semibold text-white mb-4">Admin Quick Actions</h4>
            <div className="grid sm:grid-cols-3 gap-3">
              {[
                { label: "Verify Doctor", desc: "Approve doctor registration", icon: CheckCircle2, action: () => setActiveView("verify") },
                { label: "View Stats", desc: "Blockchain system statistics", icon: BarChart3, action: () => setActiveView("stats") },
                { label: "Transactions", desc: "View all admin transactions", icon: Activity, action: () => setActiveView("transactions") },
              ].map(({ label, desc, icon: Icon, action }) => (
                <button
                  key={label}
                  onClick={action}
                  className="flex flex-col gap-2 p-4 bg-gray-800/50 hover:bg-gray-800 border border-gray-700 hover:border-cyan-500/30 rounded-xl transition-all text-left"
                >
                  <Icon className="w-5 h-5 text-cyan-400" />
                  <div>
                    <div className="text-sm font-medium text-white">{label}</div>
                    <div className="text-xs text-gray-500">{desc}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Contract Info */}
          <div className="p-5 bg-gray-900 border border-gray-700 rounded-2xl">
            <h4 className="font-semibold text-white mb-4">Contract Information</h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-gray-800/50 rounded-xl">
                <span className="text-xs text-gray-500">Your Address (Owner)</span>
                <span className="font-mono text-xs text-cyan-400">{formatAddress(walletState.address || "")}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-800/50 rounded-xl">
                <span className="text-xs text-gray-500">Contract Address</span>
                <span className="font-mono text-xs text-yellow-400">Not Deployed (Demo)</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-800/50 rounded-xl">
                <span className="text-xs text-gray-500">Network</span>
                <span className="text-xs text-gray-300">
                  {walletState.chainId === 1 ? "Ethereum Mainnet" :
                   walletState.chainId === 11155111 ? "Sepolia Testnet" :
                   walletState.chainId === 1337 ? "Local (Hardhat)" :
                   `Chain ID: ${walletState.chainId}`}
                </span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-800/50 rounded-xl">
                <span className="text-xs text-gray-500">Balance</span>
                <div className="flex items-center gap-1">
                  <Zap className="w-3 h-3 text-yellow-400" />
                  <span className="text-xs text-white font-mono">
                    {walletState.balance ? parseFloat(walletState.balance).toFixed(4) : "0.0000"} ETH
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Verify Doctors */}
      {activeView === "verify" && (
        <div className="space-y-4 tab-content">
          <h3 className="font-semibold text-white">Verify Doctor Registration</h3>
          <p className="text-sm text-gray-500">
            After a doctor registers, you must verify their credentials on-chain before they can create medical records.
          </p>

          {verifySuccess && (
            <div className="flex items-center gap-2 p-3 bg-emerald-900/20 border border-emerald-700/50 rounded-xl text-emerald-400 text-sm">
              <CheckCircle2 className="w-4 h-4" />
              Doctor verified successfully on the blockchain!
            </div>
          )}

          {verifyError && (
            <div className="flex items-center gap-2 p-3 bg-red-900/20 border border-red-700/50 rounded-xl text-red-400 text-sm">
              <AlertCircle className="w-4 h-4" />
              {verifyError}
            </div>
          )}

          <form onSubmit={handleVerifyDoctor} className="p-6 bg-gray-900 border border-gray-700 rounded-2xl space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5">
                Doctor Wallet Address *
              </label>
              <input
                type="text"
                required
                value={verifyAddress}
                onChange={(e) => setVerifyAddress(e.target.value)}
                placeholder="0x..."
                className="w-full px-3 py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-sm text-white font-mono placeholder-gray-600 focus:outline-none focus:border-purple-500/50"
              />
              <p className="text-xs text-gray-600 mt-1">
                The doctor must already be registered via registerDoctor()
              </p>
            </div>

            <div className="p-3 bg-purple-900/20 border border-purple-700/50 rounded-xl text-xs text-purple-400">
              <strong>Important:</strong> Verify credentials (license number, hospital affiliation) off-chain before approving.
              Blockchain verification is permanent and cannot be undone.
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-400 hover:to-indigo-500 text-white font-semibold rounded-xl transition-all disabled:opacity-50 shadow-lg shadow-purple-500/20"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Writing to Blockchain...
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  Verify Doctor on Blockchain
                </>
              )}
            </button>
          </form>

          {/* Verification Process */}
          <div className="p-5 bg-gray-900 border border-gray-700 rounded-2xl">
            <h4 className="font-semibold text-white mb-4">Verification Process</h4>
            <div className="space-y-3">
              {[
                { step: "1", text: "Doctor registers via registerDoctor() — sets isVerified = false", color: "blue" },
                { step: "2", text: "Admin reviews doctor's license number and hospital affiliation off-chain", color: "yellow" },
                { step: "3", text: "Admin calls verifyDoctor(address) — sets isVerified = true on blockchain", color: "purple" },
                { step: "4", text: "DoctorVerified event emitted — doctor can now create medical records", color: "emerald" },
              ].map(({ step, text, color }) => (
                <div key={step} className="flex gap-3">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                    color === "blue" ? "bg-blue-900/50 text-blue-400" :
                    color === "yellow" ? "bg-yellow-900/50 text-yellow-400" :
                    color === "purple" ? "bg-purple-900/50 text-purple-400" :
                    "bg-emerald-900/50 text-emerald-400"
                  }`}>{step}</div>
                  <p className="text-sm text-gray-400">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Blockchain Stats */}
      {activeView === "stats" && (
        <div className="space-y-4 tab-content">
          <h3 className="font-semibold text-white">Blockchain Statistics</h3>

          {systemStats ? (
            <div className="grid sm:grid-cols-2 gap-4">
              {[
                { label: "Total Patients Registered", value: systemStats.totalPatients.toString(), icon: User, color: "emerald" },
                { label: "Total Doctors Registered", value: systemStats.totalDoctors.toString(), icon: Stethoscope, color: "blue" },
                { label: "Total Medical Records", value: systemStats.totalRecords.toString(), icon: FileText, color: "cyan" },
                { label: "Total Admins", value: systemStats.totalAdmins.toString(), icon: Shield, color: "purple" },
              ].map(({ label, value, icon: Icon, color }) => (
                <div key={label} className="p-5 bg-gray-900 border border-gray-700 rounded-2xl">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${
                    color === "emerald" ? "bg-emerald-500/20 text-emerald-400" :
                    color === "blue" ? "bg-blue-500/20 text-blue-400" :
                    color === "cyan" ? "bg-cyan-500/20 text-cyan-400" :
                    "bg-purple-500/20 text-purple-400"
                  }`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="text-3xl font-black text-white">{value}</div>
                  <div className="text-sm text-gray-500 mt-1">{label}</div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 bg-gray-900 border border-gray-700 rounded-2xl text-center">
              <Globe className="w-10 h-10 text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400 text-sm">Deploy contract and connect to fetch live blockchain statistics</p>
            </div>
          )}

          {/* Network Info */}
          <div className="p-5 bg-gray-900 border border-gray-700 rounded-2xl">
            <h4 className="font-semibold text-white mb-4">Network Information</h4>
            <div className="space-y-3">
              {[
                { label: "Network", value: walletState.chainId === 1 ? "Ethereum Mainnet" : walletState.chainId === 11155111 ? "Sepolia Testnet" : walletState.chainId === 1337 ? "Local Hardhat" : `Chain ID: ${walletState.chainId}` },
                { label: "Block Explorer", value: walletState.chainId === 11155111 ? "sepolia.etherscan.io" : walletState.chainId === 1 ? "etherscan.io" : "local" },
                { label: "Consensus", value: "Proof of Stake (PoS)" },
                { label: "Smart Contract Language", value: "Solidity ^0.8.19" },
                { label: "Frontend Framework", value: "Next.js 16 + React 19" },
                { label: "Web3 Library", value: "Ethers.js v6" },
              ].map(({ label, value }) => (
                <div key={label} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-xl">
                  <span className="text-xs text-gray-500">{label}</span>
                  <span className="text-xs text-white">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Transactions */}
      {activeView === "transactions" && (
        <div className="space-y-4 tab-content">
          <h3 className="font-semibold text-white">Admin Transaction History</h3>
          <div className="p-4 bg-gray-900 border border-gray-700 rounded-2xl">
            <TransactionHistory transactions={transactions} />
          </div>
        </div>
      )}
    </div>
  );
}
