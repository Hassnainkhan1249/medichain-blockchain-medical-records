"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Shield, Activity, Users, FileText, Lock, ChevronRight,
  Cpu, Globe, Zap, Database, Eye, CheckCircle2, AlertCircle,
  ArrowRight, Menu, X, BookOpen, Code2, Layers
} from "lucide-react";
import WalletConnect from "@/components/WalletConnect";
import PatientDashboard from "@/components/dashboards/PatientDashboard";
import DoctorDashboard from "@/components/dashboards/DoctorDashboard";
import AdminDashboard from "@/components/dashboards/AdminDashboard";
import RegisterModal from "@/components/RegisterModal";
import { useBlockchain } from "@/hooks/useBlockchain";
import { UserRole } from "@/types/blockchain";
import { formatAddress } from "@/lib/cryptoUtils";

// =============================================
//  MAIN APPLICATION PAGE
// =============================================

export default function HomePage() {
  const blockchain = useBlockchain();
  const [activeTab, setActiveTab] = useState<"dashboard" | "contract" | "guide" | "architecture">("dashboard");
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
const {
  walletState,
  transactions = [],
  isLoading = false,
  isMetaMaskInstalled = false,
  error = "",
  contractAddress,
  hardhatChainId,
  connectWallet,
  disconnectWallet,
  switchToHardhatNetwork,
  registerPatient,
  registerDoctor,
  verifyDoctor,
  grantAccess,
  revokeAccess,
  addMedicalRecord,
} = useBlockchain();

  // Auto-show register modal for unregistered users
  useEffect(() => {
    if (walletState.isConnected && walletState.role === UserRole.None) {
      setShowRegisterModal(true);
    }
  }, [walletState.isConnected, walletState.role]);

  const getDashboard = () => {
    if (!walletState.isConnected) return null;
    switch (walletState.role) {
      case UserRole.Patient:
        return <PatientDashboard blockchain={blockchain} />;
      case UserRole.Doctor:
        return <DoctorDashboard blockchain={blockchain} />;
      case UserRole.Admin:
        return <AdminDashboard blockchain={blockchain} />;
      default:
        return (
          <div className="flex flex-col items-center justify-center min-h-[400px] gap-6">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-blue-600/20 border border-cyan-500/30 flex items-center justify-center">
              <Users className="w-10 h-10 text-cyan-400" />
            </div>
            <div className="text-center">
              <h2 className="text-2xl font-bold text-white mb-2">Complete Your Registration</h2>
              <p className="text-gray-400 max-w-md">
                Your wallet is connected. Register as a Patient, Doctor, or Admin to access the full system.
              </p>
            </div>
            <button
              onClick={() => setShowRegisterModal(true)}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-xl hover:from-cyan-400 hover:to-blue-500 transition-all shadow-lg shadow-cyan-500/25"
            >
              Register Now <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 grid-bg">
      {/* ===== HEADER ===== */}
      <header className="sticky top-0 z-50 bg-gray-950/90 backdrop-blur-xl border-b border-gray-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/30">
                  <Shield className="w-5 h-5 text-white" />
                </div>
                <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-emerald-400 border-2 border-gray-950" />
              </div>
              <div>
                <span className="font-bold text-white text-lg">MediChain</span>
                <span className="hidden sm:block text-xs text-gray-500 -mt-0.5">Blockchain Medical Records</span>
              </div>
            </div>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-1">
              {[
                { id: "dashboard", label: "Dashboard", icon: Activity },
                { id: "contract", label: "Smart Contract", icon: Code2 },
                { id: "guide", label: "Deployment Guide", icon: BookOpen },
                { id: "architecture", label: "Architecture", icon: Layers },
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setActiveTab(id as typeof activeTab)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activeTab === id
                      ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/30"
                      : "text-gray-400 hover:text-white hover:bg-gray-800/50"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              ))}
            </nav>

            {/* Right side */}
            <div className="flex items-center gap-3">
              <WalletConnect
                walletState={walletState}
                isLoading={isLoading}
                isMetaMaskInstalled={isMetaMaskInstalled}
                onConnect={connectWallet}
                onDisconnect={disconnectWallet}
              />
              <button
                className="md:hidden p-2 text-gray-400 hover:text-white"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="md:hidden border-t border-gray-800 py-3 space-y-1">
              {[
                { id: "dashboard", label: "Dashboard", icon: Activity },
                { id: "contract", label: "Smart Contract", icon: Code2 },
                { id: "guide", label: "Deployment Guide", icon: BookOpen },
                { id: "architecture", label: "Architecture", icon: Layers },
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => { setActiveTab(id as typeof activeTab); setMobileMenuOpen(false); }}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors text-left ${
                    activeTab === id
                      ? "bg-cyan-500/10 text-cyan-400"
                      : "text-gray-400 hover:text-white hover:bg-gray-800/50"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* ===== ERROR BANNER ===== */}
      {error && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4">
          <div className="flex items-center gap-3 p-4 bg-red-900/20 border border-red-700/50 rounded-xl text-red-400 text-sm">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        </div>
      )}

      {/* ===== MAIN CONTENT ===== */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">

        {/* ===== HERO SECTION (shown when not connected) ===== */}
        {!walletState.isConnected && activeTab === "dashboard" && (
          <HeroSection
            isMetaMaskInstalled={isMetaMaskInstalled}
            isLoading={isLoading}
            onConnect={connectWallet}
          />
        )}

        {/* ===== DASHBOARD TAB ===== */}
        {activeTab === "dashboard" && walletState.isConnected && (
          <div className="tab-content">
            {/* User status bar */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-600/20 border border-cyan-500/30 flex items-center justify-center">
                  <Activity className="w-5 h-5 text-cyan-400" />
                </div>
                <div>
                  <h1 className="font-bold text-white">
                    {walletState.role === UserRole.Patient ? "Patient Dashboard" :
                     walletState.role === UserRole.Doctor ? "Doctor Dashboard" :
                     walletState.role === UserRole.Admin ? "Admin Dashboard" :
                     "Welcome to MediChain"}
                  </h1>
                  <p className="text-xs text-gray-500 font-mono">
                    {formatAddress(walletState.address || "")}
                  </p>
                </div>
              </div>
              {walletState.role === UserRole.None && (
                <button
                  onClick={() => setShowRegisterModal(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-sm font-semibold rounded-xl hover:opacity-90 transition-opacity"
                >
                  Register <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            {getDashboard()}
          </div>
        )}

        {/* ===== SMART CONTRACT TAB ===== */}
        {activeTab === "contract" && (
          <div className="tab-content">
            <SmartContractViewer />
          </div>
        )}

        {/* ===== DEPLOYMENT GUIDE TAB ===== */}
        {activeTab === "guide" && (
          <div className="tab-content">
            <DeploymentGuide />
          </div>
        )}

        {/* ===== ARCHITECTURE TAB ===== */}
        {activeTab === "architecture" && (
          <div className="tab-content">
            <ArchitectureView />
          </div>
        )}
      </main>

      {/* ===== REGISTER MODAL ===== */}
      {showRegisterModal && (
        <RegisterModal
          blockchain={blockchain}
          onClose={() => setShowRegisterModal(false)}
        />
      )}

      {/* ===== TRANSACTION TICKER ===== */}
      {transactions.length > 0 && (
        <div className="fixed bottom-4 right-4 z-40">
          <div className="bg-gray-900 border border-gray-700 rounded-2xl p-3 shadow-2xl max-w-xs">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="w-3.5 h-3.5 text-yellow-400" />
              <span className="text-xs font-medium text-gray-300">Latest Transaction</span>
            </div>
            {(() => {
              const latest = transactions[0];
              return (
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${
                    latest.status === "success" ? "bg-emerald-400" :
                    latest.status === "pending" ? "bg-yellow-400 animate-pulse" :
                    "bg-red-400"
                  }`} />
                  <span className="text-xs text-white">{latest.type}</span>
                  <span className={`text-xs ml-auto ${
                    latest.status === "success" ? "text-emerald-400" :
                    latest.status === "pending" ? "text-yellow-400" :
                    "text-red-400"
                  }`}>{latest.status}</span>
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}

// =============================================
//  HERO SECTION COMPONENT
// =============================================
function HeroSection({
  isMetaMaskInstalled,
  isLoading,
  onConnect,
}: {
  isMetaMaskInstalled: boolean;
  isLoading: boolean;
  onConnect: () => void;
}) {
  return (
    <div className="space-y-16">
      {/* Hero */}
      <div className="text-center py-16 relative">
        {/* Background glow */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />
          <div className="w-72 h-72 bg-blue-600/10 rounded-full blur-3xl ml-20" />
        </div>

        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-cyan-500/10 border border-cyan-500/30 rounded-full text-cyan-400 text-sm font-medium mb-8">
          <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
          Powered by Ethereum Blockchain
        </div>

        {/* Title */}
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white leading-tight mb-6">
          Blockchain-Based
          <br />
          <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-500 bg-clip-text text-transparent">
            Medical Records
          </span>
          <br />
          Management System
        </h1>

        <p className="text-lg text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
          A decentralized, tamper-proof, and patient-controlled healthcare system built on
          Ethereum smart contracts. Your medical data — secured by cryptographic hashing
          and blockchain immutability.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4">
          <button
            onClick={onConnect}
            disabled={isLoading || !isMetaMaskInstalled}
            className="flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold rounded-2xl transition-all shadow-2xl shadow-cyan-500/30 disabled:opacity-50 text-base"
          >
            {isLoading ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Connecting...
              </>
            ) : (
              <>
                <Shield className="w-5 h-5" />
                {isMetaMaskInstalled ? "Connect MetaMask" : "Install MetaMask First"}
              </>
            )}
          </button>
          <a
            href="https://metamask.io/download"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-8 py-4 bg-gray-800 hover:bg-gray-700 text-white font-semibold rounded-2xl transition-colors border border-gray-700 text-base"
          >
            <Globe className="w-5 h-5" />
            Get MetaMask
          </a>
        </div>

        {!isMetaMaskInstalled && (
          <p className="mt-4 text-sm text-yellow-400/80 flex items-center justify-center gap-2">
            <AlertCircle className="w-4 h-4" />
            MetaMask browser extension is required to interact with the blockchain
          </p>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { icon: Shield, label: "Smart Contracts", value: "1", unit: "Deployed", color: "cyan" },
          { icon: Lock, label: "Security Level", value: "SHA-256", unit: "Hashing", color: "blue" },
          { icon: Users, label: "User Roles", value: "3", unit: "Types", color: "purple" },
          { icon: Activity, label: "Functions", value: "20+", unit: "On-Chain", color: "emerald" },
        ].map(({ icon: Icon, label, value, unit, color }) => (
          <div
            key={label}
            className="p-5 bg-gray-900/60 border border-gray-700/50 rounded-2xl card-hover text-center"
          >
            <div className={`w-10 h-10 mx-auto mb-3 rounded-xl flex items-center justify-center ${
              color === "cyan" ? "bg-cyan-500/20 text-cyan-400" :
              color === "blue" ? "bg-blue-500/20 text-blue-400" :
              color === "purple" ? "bg-purple-500/20 text-purple-400" :
              "bg-emerald-500/20 text-emerald-400"
            }`}>
              <Icon className="w-5 h-5" />
            </div>
            <div className="text-2xl font-black text-white">{value}</div>
            <div className="text-xs text-gray-500 mt-0.5">{unit}</div>
            <div className="text-xs text-gray-600 mt-1">{label}</div>
          </div>
        ))}
      </div>

      {/* Features */}
      <div>
        <h2 className="text-2xl font-bold text-white text-center mb-8">System Features</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            {
              icon: Shield,
              title: "Tamper-Proof Records",
              desc: "Medical records stored as cryptographic SHA-256 hashes on the Ethereum blockchain. Once written, data cannot be modified.",
              color: "cyan",
            },
            {
              icon: Lock,
              title: "Patient-Controlled Access",
              desc: "Patients have full sovereignty over their medical data. Grant or revoke doctor access with a single transaction.",
              color: "blue",
            },
            {
              icon: Users,
              title: "Role-Based Access Control",
              desc: "Three distinct roles — Patient, Doctor, Admin — each with fine-grained permissions enforced by smart contract modifiers.",
              color: "purple",
            },
            {
              icon: Activity,
              title: "Complete Audit Trail",
              desc: "Every record update preserves the previous hash in an immutable history. Full transparency and accountability.",
              color: "emerald",
            },
            {
              icon: Cpu,
              title: "Smart Contract Automation",
              desc: "Automated enforcement of business rules via Solidity smart contracts. No intermediaries, no trust required.",
              color: "orange",
            },
            {
              icon: Database,
              title: "Decentralized Storage",
              desc: "Medical data hashes stored on-chain; encrypted content references IPFS for decentralized, censorship-resistant storage.",
              color: "pink",
            },
          ].map(({ icon: Icon, title, desc, color }) => (
            <div
              key={title}
              className="p-5 bg-gray-900/60 border border-gray-700/50 rounded-2xl card-hover"
            >
              <div className={`w-10 h-10 mb-4 rounded-xl flex items-center justify-center ${
                color === "cyan" ? "bg-cyan-500/20 text-cyan-400" :
                color === "blue" ? "bg-blue-500/20 text-blue-400" :
                color === "purple" ? "bg-purple-500/20 text-purple-400" :
                color === "emerald" ? "bg-emerald-500/20 text-emerald-400" :
                color === "orange" ? "bg-orange-500/20 text-orange-400" :
                "bg-pink-500/20 text-pink-400"
              }`}>
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-white mb-2">{title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* How It Works */}
      <div>
        <h2 className="text-2xl font-bold text-white text-center mb-8">How It Works</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { step: "01", title: "Connect Wallet", desc: "Link your MetaMask wallet to authenticate on the Ethereum blockchain." },
            { step: "02", title: "Register Role", desc: "Register as Patient, Doctor, or Admin. Smart contract assigns your role." },
            { step: "03", title: "Manage Records", desc: "Create, view, and share medical records secured by cryptographic hashing." },
            { step: "04", title: "Control Access", desc: "Grant/revoke doctor access. All permissions enforced by smart contracts." },
          ].map(({ step, title, desc }) => (
            <div key={step} className="relative p-5 bg-gray-900/60 border border-gray-700/50 rounded-2xl">
              <div className="text-4xl font-black text-gray-800 mb-3">{step}</div>
              <h3 className="font-semibold text-white mb-2">{title}</h3>
              <p className="text-sm text-gray-500">{desc}</p>
              <ChevronRight className="absolute top-5 right-5 w-4 h-4 text-gray-700" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// =============================================
//  SMART CONTRACT VIEWER COMPONENT
// =============================================
function SmartContractViewer() {
  const [activeSection, setActiveSection] = useState("overview");

  const contractCode = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title MedicalRecordsSystem
 * @notice Blockchain-Based Secure Medical Records Management System
 * @dev Role-based access control + cryptographic hashing + immutable storage
 */
contract MedicalRecordsSystem {

    // ── ENUMS ──────────────────────────────────────
    enum Role { None, Patient, Doctor, Admin }
    enum RecordStatus { Active, Archived, Deleted }

    // ── STRUCTS ────────────────────────────────────
    struct Patient {
        address walletAddress;
        string name;
        string dateOfBirth;
        string bloodGroup;
        string contactInfo;
        uint256 registeredAt;
        bool isActive;
        uint256[] recordIds;
    }

    struct Doctor {
        address walletAddress;
        string name;
        string specialization;
        string licenseNumber;
        string hospitalAffiliation;
        uint256 registeredAt;
        bool isVerified;   // Admin must verify
        bool isActive;
    }

    struct MedicalRecord {
        uint256 id;
        address patientAddress;
        address doctorAddress;
        string recordType;
        string title;
        string dataHash;        // SHA-256 hash of medical data
        string ipfsHash;        // IPFS CID for encrypted storage
        uint256 createdAt;
        uint256 updatedAt;
        RecordStatus status;
        string[] updateHashes;  // Immutable audit trail
    }

    struct AccessPermission {
        address grantedTo;
        address grantedBy;
        uint256 grantedAt;
        uint256 expiresAt;      // 0 = permanent
        bool isActive;
        string permissionLevel; // "read" | "write" | "full"
    }

    // ── STATE VARIABLES ────────────────────────────
    mapping(address => Role) public userRoles;
    mapping(address => Patient) public patients;
    mapping(address => Doctor) public doctors;
    mapping(uint256 => MedicalRecord) public medicalRecords;
    mapping(address => mapping(address => AccessPermission))
        public accessPermissions;
    mapping(string => bool) public recordHashExists;

    uint256 public totalRecords;
    uint256 public totalPatients;
    uint256 public totalDoctors;

    // ── KEY FUNCTIONS ──────────────────────────────

    // Register patient (sets Role.Patient)
    function registerPatient(
        string memory _name,
        string memory _dateOfBirth,
        string memory _bloodGroup,
        string memory _contactInfo
    ) external notRegistered { ... }

    // Register doctor (requires admin verification)
    function registerDoctor(
        string memory _name,
        string memory _specialization,
        string memory _licenseNumber,
        string memory _hospitalAffiliation
    ) external notRegistered { ... }

    // Admin verifies doctor credentials
    function verifyDoctor(address _doctorAddress)
        external onlyAdmin { ... }

    // Create tamper-proof medical record
    function createMedicalRecord(
        address _patientAddress,
        string memory _recordType,
        string memory _title,
        string memory _dataHash,
        string memory _ipfsHash
    ) external onlyVerifiedDoctor hasAccess(_patientAddress) { ... }

    // Patient grants doctor access
    function grantAccess(
        address _doctorAddress,
        string memory _permissionLevel,
        uint256 _expiresAt
    ) external onlyPatient { ... }

    // Patient revokes doctor access
    function revokeAccess(address _doctorAddress)
        external onlyPatient { ... }

    // Verify record integrity (anti-tamper check)
    function verifyRecord(uint256 _recordId, string memory _dataHash)
        external returns (bool isValid) {
        MedicalRecord memory record = medicalRecords[_recordId];
        isValid = keccak256(abi.encodePacked(record.dataHash)) ==
                  keccak256(abi.encodePacked(_dataHash));
        emit RecordVerified(_recordId, _dataHash, isValid, block.timestamp);
        return isValid;
    }
}`;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Solidity Smart Contract</h2>
          <p className="text-gray-500 text-sm mt-1">MedicalRecordsSystem.sol — Complete on-chain implementation</p>
        </div>
        <a
          href="/contracts/MedicalRecords.sol"
          download
          className="flex items-center gap-2 px-4 py-2 bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 rounded-xl text-sm font-medium hover:bg-cyan-500/20 transition-colors"
        >
          <FileText className="w-4 h-4" />
          Download .sol
        </a>
      </div>

      {/* Tab nav */}
      <div className="flex gap-2 border-b border-gray-800">
        {[
          { id: "overview", label: "Overview" },
          { id: "code", label: "Contract Code" },
          { id: "functions", label: "Functions" },
          { id: "events", label: "Events" },
          { id: "security", label: "Security" },
        ].map(({ id, label }) => (
          <button
            key={id}
            onClick={() => setActiveSection(id)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors -mb-px ${
              activeSection === id
                ? "border-cyan-500 text-cyan-400"
                : "border-transparent text-gray-500 hover:text-gray-300"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Overview */}
      {activeSection === "overview" && (
        <div className="space-y-4 tab-content">
          <div className="grid sm:grid-cols-3 gap-4">
            {[
              { label: "Language", value: "Solidity ^0.8.19", icon: Code2, color: "cyan" },
              { label: "License", value: "MIT", icon: Shield, color: "emerald" },
              { label: "Functions", value: "20+ On-Chain", icon: Activity, color: "blue" },
            ].map(({ label, value, icon: Icon, color }) => (
              <div key={label} className="p-4 bg-gray-900 border border-gray-700 rounded-xl">
                <Icon className={`w-5 h-5 mb-2 ${color === "cyan" ? "text-cyan-400" : color === "emerald" ? "text-emerald-400" : "text-blue-400"}`} />
                <div className="text-sm text-gray-500">{label}</div>
                <div className="font-semibold text-white">{value}</div>
              </div>
            ))}
          </div>
          <div className="p-5 bg-gray-900 border border-gray-700 rounded-xl">
            <h3 className="font-semibold text-white mb-3">Contract Architecture</h3>
            <div className="space-y-2 text-sm text-gray-400">
              <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> 4 core structs: Patient, Doctor, Admin, MedicalRecord, AccessPermission</div>
              <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Role-based access via Solidity modifiers (onlyPatient, onlyVerifiedDoctor, onlyAdmin)</div>
              <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> SHA-256 hash storage for tamper detection</div>
              <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Immutable audit trail of all record updates</div>
              <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> IPFS hash storage for off-chain encrypted data</div>
              <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Access expiry timestamps for time-limited permissions</div>
              <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Duplicate hash prevention registry</div>
              <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> 8 comprehensive event emitters for DApp integration</div>
            </div>
          </div>
        </div>
      )}

      {/* Code */}
      {activeSection === "code" && (
        <div className="tab-content">
          <div className="relative bg-gray-950 border border-gray-700 rounded-2xl overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 bg-gray-900 border-b border-gray-700">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <div className="w-3 h-3 rounded-full bg-yellow-500" />
                <div className="w-3 h-3 rounded-full bg-emerald-500" />
              </div>
              <span className="text-xs text-gray-400 font-mono ml-2">MedicalRecords.sol</span>
            </div>
            <pre className="p-6 text-xs text-gray-300 overflow-auto max-h-[600px] font-mono leading-relaxed">
              <code>{contractCode}</code>
            </pre>
          </div>
          <p className="text-xs text-gray-600 mt-2 text-center">
            Full contract available at <code className="text-cyan-500">/contracts/MedicalRecords.sol</code>
          </p>
        </div>
      )}

      {/* Functions */}
      {activeSection === "functions" && (
        <div className="space-y-3 tab-content">
          {[
            { name: "registerPatient", type: "Write", params: "name, dateOfBirth, bloodGroup, contactInfo", desc: "Registers a new patient. Sets Role.Patient for the caller's address.", gas: "~120,000" },
            { name: "registerDoctor", type: "Write", params: "name, specialization, licenseNumber, hospitalAffiliation", desc: "Registers a new doctor. Requires admin verification before creating records.", gas: "~130,000" },
            { name: "verifyDoctor", type: "Write (Admin)", params: "doctorAddress", desc: "Admin approves a doctor, enabling them to create medical records.", gas: "~35,000" },
            { name: "createMedicalRecord", type: "Write (Doctor)", params: "patientAddress, recordType, title, dataHash, ipfsHash", desc: "Creates a tamper-proof medical record. Doctor must have patient's access permission.", gas: "~180,000" },
            { name: "updateMedicalRecord", type: "Write", params: "recordId, newDataHash, newIpfsHash", desc: "Updates a record, preserving the old hash in the immutable audit trail.", gas: "~80,000" },
            { name: "grantAccess", type: "Write (Patient)", params: "doctorAddress, permissionLevel, expiresAt", desc: "Patient grants a doctor access to their records with optional expiry.", gas: "~60,000" },
            { name: "revokeAccess", type: "Write (Patient)", params: "doctorAddress", desc: "Patient revokes a doctor's access immediately.", gas: "~30,000" },
            { name: "verifyRecord", type: "Write", params: "recordId, dataHash", desc: "Cryptographically verifies record integrity. Returns true if data is untampered.", gas: "~25,000" },
            { name: "getPatient", type: "Read (View)", params: "patientAddress", desc: "Returns complete patient profile struct.", gas: "Free" },
            { name: "getMedicalRecord", type: "Read (View)", params: "recordId", desc: "Returns full medical record with access control check.", gas: "Free" },
            { name: "getSystemStats", type: "Read (View)", params: "none", desc: "Returns total patients, doctors, records, and admins.", gas: "Free" },
          ].map((fn) => (
            <div key={fn.name} className="p-4 bg-gray-900 border border-gray-700 rounded-xl">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <code className="text-sm font-bold text-cyan-400">{fn.name}()</code>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                  fn.type.includes("Admin") ? "bg-purple-900/40 text-purple-400" :
                  fn.type.includes("Doctor") ? "bg-blue-900/40 text-blue-400" :
                  fn.type.includes("Patient") ? "bg-emerald-900/40 text-emerald-400" :
                  fn.type.includes("View") ? "bg-gray-800 text-gray-400" :
                  "bg-yellow-900/40 text-yellow-400"
                }`}>{fn.type}</span>
                <span className="text-xs text-gray-600 ml-auto">Gas: {fn.gas}</span>
              </div>
              <p className="text-sm text-gray-400 mb-2">{fn.desc}</p>
              <code className="text-xs text-gray-600 bg-gray-800 px-2 py-1 rounded">
                params: ({fn.params})
              </code>
            </div>
          ))}
        </div>
      )}

      {/* Events */}
      {activeSection === "events" && (
        <div className="space-y-3 tab-content">
          {[
            { name: "PatientRegistered", indexed: ["patient"], params: "name, timestamp", desc: "Emitted when a new patient registers" },
            { name: "DoctorRegistered", indexed: ["doctor"], params: "name, specialization, timestamp", desc: "Emitted when a new doctor registers" },
            { name: "DoctorVerified", indexed: ["doctor", "verifiedBy"], params: "timestamp", desc: "Emitted when admin verifies a doctor" },
            { name: "RecordCreated", indexed: ["recordId", "patient", "doctor"], params: "recordType, dataHash, timestamp", desc: "Emitted when a medical record is created" },
            { name: "RecordUpdated", indexed: ["recordId", "updatedBy"], params: "oldHash, newHash, timestamp", desc: "Emitted on every record update — preserves audit trail" },
            { name: "AccessGranted", indexed: ["patient", "doctor"], params: "permissionLevel, expiresAt, timestamp", desc: "Emitted when patient grants doctor access" },
            { name: "AccessRevoked", indexed: ["patient", "doctor"], params: "timestamp", desc: "Emitted when patient revokes doctor access" },
            { name: "RecordVerified", indexed: ["recordId"], params: "dataHash, isValid, timestamp", desc: "Emitted during record integrity verification" },
          ].map((ev) => (
            <div key={ev.name} className="p-4 bg-gray-900 border border-gray-700 rounded-xl">
              <div className="flex items-center gap-2 mb-1">
                <code className="text-sm font-bold text-yellow-400">event {ev.name}</code>
              </div>
              <p className="text-sm text-gray-400 mb-2">{ev.desc}</p>
              <div className="flex flex-wrap gap-2">
                {ev.indexed.map((i) => (
                  <span key={i} className="text-xs bg-yellow-900/30 text-yellow-500 px-2 py-0.5 rounded font-mono">
                    indexed: {i}
                  </span>
                ))}
                <span className="text-xs bg-gray-800 text-gray-500 px-2 py-0.5 rounded font-mono">
                  {ev.params}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Security */}
      {activeSection === "security" && (
        <div className="space-y-4 tab-content">
          {[
            { title: "SHA-256 Cryptographic Hashing", desc: "All medical data is stored as SHA-256 hashes. Even a single character change produces a completely different hash, making tampering immediately detectable.", icon: Lock },
            { title: "Role-Based Access Modifiers", desc: "Solidity modifiers (onlyPatient, onlyVerifiedDoctor, onlyAdmin) enforce access control at the smart contract level — no server-side bypass possible.", icon: Shield },
            { title: "Immutable Blockchain Storage", desc: "Once a transaction is confirmed on Ethereum, the data cannot be altered or deleted. The blockchain provides cryptographic proof of data integrity.", icon: Database },
            { title: "Duplicate Hash Prevention", desc: "A registry mapping prevents duplicate hashes, ensuring each medical record is unique and cannot be replayed or duplicated on-chain.", icon: Eye },
            { title: "Time-Limited Access Permissions", desc: "Access can be granted with an expiry timestamp. Expired permissions are automatically rejected by the smart contract.", icon: Activity },
            { title: "Decentralized Architecture", desc: "No central server controls the data. The Ethereum blockchain acts as a trustless, decentralized database accessible by all parties.", icon: Globe },
            { title: "Gas Optimization", desc: "Structs are packed efficiently, mappings replace arrays where possible, and events are used for cheap off-chain indexing rather than expensive on-chain loops.", icon: Zap },
            { title: "Re-entrancy Protection", desc: "State changes happen before external calls, following the Checks-Effects-Interactions pattern to prevent re-entrancy attacks.", icon: CheckCircle2 },
          ].map(({ title, desc, icon: Icon }) => (
            <div key={title} className="flex gap-4 p-4 bg-gray-900 border border-gray-700 rounded-xl">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
                <Icon className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <h3 className="font-semibold text-white mb-1">{title}</h3>
                <p className="text-sm text-gray-400">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// =============================================
//  DEPLOYMENT GUIDE COMPONENT
// =============================================
function DeploymentGuide() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white">Deployment Guide</h2>
        <p className="text-gray-500 text-sm mt-1">Step-by-step instructions to deploy the smart contract</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Method 1: Remix IDE */}
        <div className="p-6 bg-gray-900 border border-gray-700 rounded-2xl space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-500/20 rounded-xl flex items-center justify-center">
              <Globe className="w-5 h-5 text-orange-400" />
            </div>
            <div>
              <h3 className="font-bold text-white">Method 1: Remix IDE</h3>
              <p className="text-xs text-gray-500">Browser-based, no installation needed</p>
            </div>
          </div>
          <div className="space-y-3">
            {[
              { step: "1", text: "Visit remix.ethereum.org in your browser" },
              { step: "2", text: "Create new file: MedicalRecords.sol" },
              { step: "3", text: "Copy contract code from /contracts/MedicalRecords.sol" },
              { step: "4", text: "Select compiler 0.8.19+ and click Compile" },
              { step: "5", text: "Go to Deploy tab → Environment: Injected Provider (MetaMask)" },
              { step: "6", text: "Select Sepolia Testnet in MetaMask" },
              { step: "7", text: "Click Deploy → Confirm transaction in MetaMask" },
              { step: "8", text: "Copy deployed contract address and update CONTRACT_ADDRESS in src/types/blockchain.ts" },
            ].map(({ step, text }) => (
              <div key={step} className="flex gap-3">
                <div className="w-6 h-6 rounded-full bg-orange-500/20 text-orange-400 text-xs font-bold flex items-center justify-center flex-shrink-0">
                  {step}
                </div>
                <p className="text-sm text-gray-400">{text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Method 2: Hardhat */}
        <div className="p-6 bg-gray-900 border border-gray-700 rounded-2xl space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-yellow-500/20 rounded-xl flex items-center justify-center">
              <Cpu className="w-5 h-5 text-yellow-400" />
            </div>
            <div>
              <h3 className="font-bold text-white">Method 2: Hardhat</h3>
              <p className="text-xs text-gray-500">Professional development framework</p>
            </div>
          </div>
          <div className="space-y-3">
            {[
              { step: "1", cmd: "mkdir hardhat-medical && cd hardhat-medical" },
              { step: "2", cmd: "npm init -y && npm install hardhat" },
              { step: "3", cmd: "npx hardhat init → Select TypeScript project" },
              { step: "4", cmd: "npm install @nomicfoundation/hardhat-toolbox" },
              { step: "5", cmd: "Copy MedicalRecords.sol to contracts/ folder" },
              { step: "6", cmd: "npx hardhat compile" },
              { step: "7", cmd: "Configure hardhat.config.ts with Sepolia RPC + private key" },
              { step: "8", cmd: "npx hardhat run scripts/deploy.ts --network sepolia" },
            ].map(({ step, cmd }) => (
              <div key={step} className="flex gap-3">
                <div className="w-6 h-6 rounded-full bg-yellow-500/20 text-yellow-400 text-xs font-bold flex items-center justify-center flex-shrink-0">
                  {step}
                </div>
                <code className="text-xs text-gray-400 font-mono bg-gray-800 px-2 py-1 rounded flex-1">{cmd}</code>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Hardhat Config */}
      <div className="p-6 bg-gray-900 border border-gray-700 rounded-2xl">
        <h3 className="font-bold text-white mb-4">Hardhat Config (hardhat.config.ts)</h3>
        <pre className="text-xs text-gray-300 font-mono overflow-auto bg-gray-950 p-4 rounded-xl">
{`import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";

const config: HardhatUserConfig = {
  solidity: {
    version: "0.8.19",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,  // Gas optimization
      },
    },
  },
  networks: {
    hardhat: {}, // Local development
    sepolia: {
      url: process.env.SEPOLIA_RPC_URL || "",
      accounts: [process.env.PRIVATE_KEY || ""],
    },
    mainnet: {
      url: process.env.MAINNET_RPC_URL || "",
      accounts: [process.env.PRIVATE_KEY || ""],
    },
  },
  etherscan: {
    apiKey: process.env.ETHERSCAN_API_KEY,
  },
};

export default config;`}
        </pre>
      </div>

      {/* Deploy Script */}
      <div className="p-6 bg-gray-900 border border-gray-700 rounded-2xl">
        <h3 className="font-bold text-white mb-4">Deploy Script (scripts/deploy.ts)</h3>
        <pre className="text-xs text-gray-300 font-mono overflow-auto bg-gray-950 p-4 rounded-xl">
{`import { ethers } from "hardhat";

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying with account:", deployer.address);
  console.log("Account balance:", ethers.formatEther(
    await ethers.provider.getBalance(deployer.address)
  ), "ETH");

  // Deploy contract
  const MedicalRecords = await ethers.getContractFactory(
    "MedicalRecordsSystem"
  );
  const contract = await MedicalRecords.deploy();
  await contract.waitForDeployment();

  const address = await contract.getAddress();
  console.log("Contract deployed to:", address);
  console.log("Copy this address to src/types/blockchain.ts");

  // Verify on Etherscan (optional)
  // await run("verify:verify", { address });
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});`}
        </pre>
      </div>

      {/* Test Accounts */}
      <div className="p-6 bg-gray-900 border border-gray-700 rounded-2xl">
        <h3 className="font-bold text-white mb-4">Sample Test Accounts (Hardhat Local)</h3>
        <div className="space-y-2">
          {[
            { role: "Admin (Deployer)", address: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266", key: "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80" },
            { role: "Patient #1", address: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8", key: "0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d" },
            { role: "Doctor #1", address: "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC", key: "0x5de4111afa1a4b94908f83103eb1f1706367c2e68ca870fc3fb9a804cdab365a" },
            { role: "Patient #2", address: "0x90F79bf6EB2c4f870365E785982E1f101E93b906", key: "0x7c852118294e51e653712a81e05800f419141751be58f605c371e15141b007a6" },
          ].map(({ role, address, key }) => (
            <div key={address} className="p-3 bg-gray-800/50 rounded-xl">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold text-cyan-400">{role}</span>
              </div>
              <div className="text-xs font-mono text-gray-400 truncate">Address: {address}</div>
              <div className="text-xs font-mono text-gray-600 truncate">Key: {key}</div>
            </div>
          ))}
        </div>
        <p className="text-xs text-yellow-400 mt-3 flex items-center gap-1">
          <AlertCircle className="w-3.5 h-3.5" />
          Never use these private keys on mainnet — for local testing only!
        </p>
      </div>

      {/* Get Test ETH */}
      <div className="p-5 bg-blue-900/20 border border-blue-700/50 rounded-2xl">
        <h3 className="font-semibold text-white mb-2">Get Sepolia Test ETH</h3>
        <div className="space-y-2 text-sm text-gray-400">
          <div className="flex items-center gap-2">
            <ChevronRight className="w-4 h-4 text-blue-400 flex-shrink-0" />
            <span>Alchemy Faucet: <a href="https://sepoliafaucet.com" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">sepoliafaucet.com</a></span>
          </div>
          <div className="flex items-center gap-2">
            <ChevronRight className="w-4 h-4 text-blue-400 flex-shrink-0" />
            <span>Infura Faucet: <a href="https://www.infura.io/faucet/sepolia" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">infura.io/faucet/sepolia</a></span>
          </div>
          <div className="flex items-center gap-2">
            <ChevronRight className="w-4 h-4 text-blue-400 flex-shrink-0" />
            <span>Get Sepolia ETH → Deploy contract → Copy address → Update CONTRACT_ADDRESS</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// =============================================
//  ARCHITECTURE VIEW COMPONENT
// =============================================
function ArchitectureView() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white">System Architecture</h2>
        <p className="text-gray-500 text-sm mt-1">Full-stack blockchain healthcare system design</p>
      </div>

      {/* Architecture Diagram */}
      <div className="p-6 bg-gray-900 border border-gray-700 rounded-2xl">
        <h3 className="font-semibold text-white mb-6 text-center">System Architecture Diagram</h3>
        <div className="flex flex-col items-center gap-4">
          {/* Frontend */}
          <div className="w-full max-w-2xl p-4 bg-blue-900/20 border border-blue-700/50 rounded-2xl text-center">
            <div className="font-semibold text-blue-300 mb-2">🌐 Frontend Layer</div>
            <div className="text-xs text-gray-400">Next.js 16 • React 19 • Tailwind CSS • TypeScript</div>
            <div className="flex justify-center gap-2 mt-2 flex-wrap">
              {["Patient Dashboard", "Doctor Dashboard", "Admin Dashboard", "Record Manager"].map(c => (
                <span key={c} className="text-xs bg-blue-900/40 text-blue-400 px-2 py-0.5 rounded">{c}</span>
              ))}
            </div>
          </div>

          <div className="flex flex-col items-center gap-1">
            <div className="w-0.5 h-6 bg-gray-700" />
            <div className="text-xs text-gray-500 bg-gray-800 px-3 py-1 rounded-full">Ethers.js v6</div>
            <div className="w-0.5 h-6 bg-gray-700" />
          </div>

          {/* Blockchain */}
          <div className="w-full max-w-2xl p-4 bg-cyan-900/20 border border-cyan-700/50 rounded-2xl text-center">
            <div className="font-semibold text-cyan-300 mb-2">⛓️ Blockchain Layer</div>
            <div className="text-xs text-gray-400">Ethereum • Solidity 0.8.19 • Smart Contracts</div>
            <div className="flex justify-center gap-2 mt-2 flex-wrap">
              {["MedicalRecordsSystem.sol", "Role Management", "Access Control", "Hash Registry"].map(c => (
                <span key={c} className="text-xs bg-cyan-900/40 text-cyan-400 px-2 py-0.5 rounded">{c}</span>
              ))}
            </div>
          </div>

          <div className="flex flex-col items-center gap-1">
            <div className="w-0.5 h-6 bg-gray-700" />
            <div className="text-xs text-gray-500 bg-gray-800 px-3 py-1 rounded-full">IPFS CID Reference</div>
            <div className="w-0.5 h-6 bg-gray-700" />
          </div>

          {/* Storage */}
          <div className="w-full max-w-2xl p-4 bg-purple-900/20 border border-purple-700/50 rounded-2xl text-center">
            <div className="font-semibold text-purple-300 mb-2">💾 Storage Layer</div>
            <div className="text-xs text-gray-400">IPFS (Encrypted Data) • PostgreSQL (App Data) • Blockchain (Hashes)</div>
            <div className="flex justify-center gap-2 mt-2 flex-wrap">
              {["Encrypted Records", "IPFS Pinning", "Hash Verification", "Audit Logs"].map(c => (
                <span key={c} className="text-xs bg-purple-900/40 text-purple-400 px-2 py-0.5 rounded">{c}</span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Folder Structure */}
      <div className="p-6 bg-gray-900 border border-gray-700 rounded-2xl">
        <h3 className="font-semibold text-white mb-4">📁 Project Folder Structure</h3>
        <pre className="text-xs text-gray-400 font-mono leading-relaxed overflow-auto">
{`medichain/
├── public/
│   └── contracts/
│       ├── MedicalRecords.sol        # Solidity smart contract
│       └── MedicalRecords.abi.json   # Contract ABI
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── health/route.ts       # Health check endpoint
│   │   ├── layout.tsx                # Root layout
│   │   ├── page.tsx                  # Main application page
│   │   └── globals.css               # Global styles
│   ├── components/
│   │   ├── WalletConnect.tsx         # MetaMask wallet UI
│   │   ├── RegisterModal.tsx         # Registration form
│   │   ├── RecordCard.tsx            # Medical record display
│   │   ├── TransactionHistory.tsx    # TX history display
│   │   └── dashboards/
│   │       ├── PatientDashboard.tsx  # Patient interface
│   │       ├── DoctorDashboard.tsx   # Doctor interface
│   │       └── AdminDashboard.tsx    # Admin interface
│   ├── hooks/
│   │   └── useBlockchain.ts          # Central blockchain hook
│   ├── lib/
│   │   ├── contractABI.ts            # TypeScript ABI definition
│   │   └── cryptoUtils.ts            # Crypto utility functions
│   ├── types/
│   │   └── blockchain.ts             # TypeScript interfaces
│   └── db/
│       ├── index.ts                  # Drizzle ORM config
│       └── schema.ts                 # Database schema
├── hardhat/ (separate project)
│   ├── contracts/
│   ├── scripts/
│   ├── test/
│   └── hardhat.config.ts
├── .env                              # Environment variables
├── package.json
└── tsconfig.json`}
        </pre>
      </div>

      {/* Data Flow */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="p-5 bg-gray-900 border border-gray-700 rounded-2xl">
          <h3 className="font-semibold text-white mb-4">Data Flow: Creating a Record</h3>
          <div className="space-y-3">
            {[
              { n: 1, text: "Doctor fills out record form on frontend", color: "blue" },
              { n: 2, text: "Frontend generates SHA-256 hash of record data", color: "cyan" },
              { n: 3, text: "Encrypted data uploaded to IPFS (demo: mock CID)", color: "purple" },
              { n: 4, text: "Doctor calls createMedicalRecord() via ethers.js", color: "yellow" },
              { n: 5, text: "MetaMask prompts to sign & broadcast transaction", color: "orange" },
              { n: 6, text: "Ethereum validates, executes smart contract", color: "red" },
              { n: 7, text: "Record hash + IPFS CID stored permanently on-chain", color: "emerald" },
              { n: 8, text: "RecordCreated event emitted, frontend updates UI", color: "cyan" },
            ].map(({ n, text, color }) => (
              <div key={n} className="flex items-start gap-3">
                <div className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                  color === "blue" ? "bg-blue-900/50 text-blue-400" :
                  color === "cyan" ? "bg-cyan-900/50 text-cyan-400" :
                  color === "purple" ? "bg-purple-900/50 text-purple-400" :
                  color === "yellow" ? "bg-yellow-900/50 text-yellow-400" :
                  color === "orange" ? "bg-orange-900/50 text-orange-400" :
                  color === "red" ? "bg-red-900/50 text-red-400" :
                  "bg-emerald-900/50 text-emerald-400"
                }`}>{n}</div>
                <p className="text-xs text-gray-400">{text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="p-5 bg-gray-900 border border-gray-700 rounded-2xl">
          <h3 className="font-semibold text-white mb-4">Security Model</h3>
          <div className="space-y-3">
            {[
              { label: "Authentication", value: "Ethereum wallet (ECDSA signature)", icon: "🔑" },
              { label: "Authorization", value: "Smart contract modifiers (role-based)", icon: "🛡️" },
              { label: "Data Integrity", value: "SHA-256 hash comparison", icon: "🔒" },
              { label: "Immutability", value: "Ethereum blockchain consensus", icon: "⛓️" },
              { label: "Privacy", value: "AES encryption + IPFS off-chain storage", icon: "🔐" },
              { label: "Audit Trail", value: "Immutable hash history on-chain", icon: "📋" },
              { label: "Access Control", value: "Patient-controlled permissions with expiry", icon: "⏱️" },
              { label: "Decentralization", value: "No single point of failure or control", icon: "🌐" },
            ].map(({ label, value, icon }) => (
              <div key={label} className="flex items-start gap-3">
                <span className="text-base">{icon}</span>
                <div>
                  <div className="text-xs font-medium text-gray-300">{label}</div>
                  <div className="text-xs text-gray-500">{value}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Gas Optimization */}
      <div className="p-5 bg-gray-900 border border-gray-700 rounded-2xl">
        <h3 className="font-semibold text-white mb-4">⚡ Gas Optimization Techniques</h3>
        <div className="grid sm:grid-cols-2 gap-3">
          {[
            { tech: "Mappings over Arrays", desc: "O(1) lookup cost instead of O(n) iteration" },
            { tech: "Solidity Optimizer", desc: "200 runs optimizer reduces bytecode size" },
            { tech: "Events for Indexing", desc: "Store searchable data in events (cheaper than storage)" },
            { tech: "Struct Packing", desc: "Pack small types together in 32-byte slots" },
            { tech: "view/pure Functions", desc: "Read-only calls cost zero gas from external callers" },
            { tech: "String to Hash", desc: "Store hashes instead of full strings reduces storage cost" },
            { tech: "Short-circuit Evaluation", desc: "Cheap checks (role checks) run before expensive ones" },
            { tech: "minimal Storage Writes", desc: "Update only changed fields; reads are free" },
          ].map(({ tech, desc }) => (
            <div key={tech} className="flex gap-3 p-3 bg-gray-800/50 rounded-xl">
              <Zap className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-semibold text-white">{tech}</div>
                <div className="text-xs text-gray-500">{desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
