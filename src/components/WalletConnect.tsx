// src/components/WalletConnect.tsx

"use client";

import {
  Wallet,
  AlertCircle,
  CheckCircle,
  Loader2,
  Shield,
  User,
  Stethoscope,
  UserCog,
  LogOut,
} from "lucide-react";

type UserRole = "NONE" | "PATIENT" | "DOCTOR" | "ADMIN";

interface WalletState {
  address: string;
  chainId: number | null;
  balance: string;
  role: UserRole;
  isConnected: boolean;
  isAdmin: boolean;
  isPatient: boolean;
  isDoctor: boolean;
  isDoctorVerified: boolean;
}

interface WalletConnectProps {
  walletState: WalletState;
  isLoading: boolean;
  isMetaMaskInstalled: boolean;
  error?: string;
  connectWallet: () => Promise<void>;
  disconnectWallet?: () => void;
  switchToHardhatNetwork?: () => Promise<void>;
  hardhatChainId?: number;
}

const roleConfigs: Record<
  UserRole,
  {
    label: string;
    bg: string;
    color: string;
    icon: React.ElementType;
  }
> = {
  NONE: {
    label: "Unregistered",
    bg: "bg-slate-800",
    color: "text-slate-300",
    icon: User,
  },
  PATIENT: {
    label: "Patient",
    bg: "bg-emerald-950",
    color: "text-emerald-300",
    icon: User,
  },
  DOCTOR: {
    label: "Doctor",
    bg: "bg-blue-950",
    color: "text-blue-300",
    icon: Stethoscope,
  },
  ADMIN: {
    label: "Admin",
    bg: "bg-purple-950",
    color: "text-purple-300",
    icon: UserCog,
  },
};

export default function WalletConnect({
  walletState,
  isLoading,
  isMetaMaskInstalled,
  error = "",
  connectWallet,
  disconnectWallet,
  switchToHardhatNetwork,
  hardhatChainId = 31337,
}: WalletConnectProps) {
  const safeRole: UserRole = walletState?.role || "NONE";
  const roleConfig = roleConfigs[safeRole] || roleConfigs.NONE;
  const RoleIcon = roleConfig.icon;

  const isWrongNetwork =
    walletState?.isConnected &&
    walletState?.chainId !== null &&
    walletState?.chainId !== hardhatChainId;

  const shortAddress = (address: string) => {
    if (!address) return "N/A";
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  if (!isMetaMaskInstalled) {
    return (
      <div className="rounded-2xl border border-red-800 bg-red-950 p-5 text-red-200">
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5" />
          <div>
            <h3 className="font-semibold">MetaMask Not Installed</h3>
            <p className="mt-1 text-sm">
              Please install MetaMask to connect your wallet and use MediChain.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!walletState?.isConnected) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <Wallet className="h-7 w-7 text-emerald-400" />
              <div>
                <h2 className="text-xl font-bold text-white">
                  Connect Wallet
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Connect MetaMask to access the blockchain medical records
                  system.
                </p>
              </div>
            </div>

            {error && (
              <div className="mt-4 rounded-xl border border-red-800 bg-red-950 px-4 py-3 text-sm text-red-200">
                {error}
              </div>
            )}
          </div>

          <button
            onClick={connectWallet}
            disabled={isLoading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Connecting...
              </>
            ) : (
              <>
                <Wallet className="h-5 w-5" />
                Connect MetaMask
              </>
            )}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-full bg-emerald-950 p-2">
              <CheckCircle className="h-5 w-5 text-emerald-300" />
            </div>

            <div>
              <h2 className="text-xl font-bold text-white">
                Wallet Connected
              </h2>
              <p className="mt-1 break-all text-sm text-slate-400">
                {walletState.address}
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
              <p className="text-xs uppercase tracking-wide text-slate-500">
                Address
              </p>
              <p className="mt-1 font-semibold text-white">
                {shortAddress(walletState.address)}
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
              <p className="text-xs uppercase tracking-wide text-slate-500">
                Balance
              </p>
              <p className="mt-1 font-semibold text-white">
                {Number(walletState.balance || 0).toFixed(4)} ETH
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
              <p className="text-xs uppercase tracking-wide text-slate-500">
                Chain ID
              </p>
              <p className="mt-1 font-semibold text-white">
                {walletState.chainId || "N/A"}
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <span
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${roleConfig.bg} ${roleConfig.color}`}
            >
              <RoleIcon className="h-4 w-4" />
              {roleConfig.label}
            </span>

            {walletState.isDoctor && (
              <span
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${
                  walletState.isDoctorVerified
                    ? "bg-emerald-950 text-emerald-300"
                    : "bg-yellow-950 text-yellow-300"
                }`}
              >
                <Shield className="h-4 w-4" />
                {walletState.isDoctorVerified
                  ? "Verified Doctor"
                  : "Pending Verification"}
              </span>
            )}

            {isWrongNetwork && (
              <span className="inline-flex items-center gap-2 rounded-full bg-red-950 px-4 py-2 text-sm font-semibold text-red-300">
                <AlertCircle className="h-4 w-4" />
                Wrong Network
              </span>
            )}
          </div>

          {error && (
            <div className="mt-4 rounded-xl border border-red-800 bg-red-950 px-4 py-3 text-sm text-red-200">
              {error}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
          {isWrongNetwork && switchToHardhatNetwork && (
            <button
              onClick={switchToHardhatNetwork}
              disabled={isLoading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-yellow-400 px-5 py-3 font-semibold text-slate-950 transition hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <AlertCircle className="h-5 w-5" />
              )}
              Switch Network
            </button>
          )}

          {disconnectWallet && (
            <button
              onClick={disconnectWallet}
              disabled={isLoading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-500 px-5 py-3 font-semibold text-white transition hover:bg-red-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <LogOut className="h-5 w-5" />
              Disconnect
            </button>
          )}
        </div>
      </div>
    </div>
  );
}