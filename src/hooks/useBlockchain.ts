"use client";

import { useCallback, useEffect, useState } from "react";
import { BrowserProvider, Contract, formatEther } from "ethers";
import {
  CONTRACT_ABI,
  CONTRACT_ADDRESS,
  HARDHAT_CHAIN_ID,
  HARDHAT_CHAIN_ID_HEX,
  HARDHAT_NETWORK,
} from "@/lib/contractABI";

declare global {
  interface Window {
    ethereum?: any;
  }
}

export type UserRole = "NONE" | "PATIENT" | "DOCTOR" | "ADMIN";

export interface WalletState {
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

export interface TransactionItem {
  hash: string;
  type: string;
  status: "pending" | "success" | "failed";
  timestamp: string;
}

const defaultWalletState: WalletState = {
  address: "",
  chainId: null,
  balance: "0",
  role: "NONE",
  isConnected: false,
  isAdmin: false,
  isPatient: false,
  isDoctor: false,
  isDoctorVerified: false,
};

function normalizeRole(roleValue: any): UserRole {
  const roleNumber = Number(roleValue);

  if (roleNumber === 1) return "PATIENT";
  if (roleNumber === 2) return "DOCTOR";
  if (roleNumber === 3) return "ADMIN";

  return "NONE";
}

export function useBlockchain() {
  const [walletState, setWalletState] =
    useState<WalletState>(defaultWalletState);

  const [transactions, setTransactions] = useState<TransactionItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isMetaMaskInstalled, setIsMetaMaskInstalled] = useState(false);
  const [error, setError] = useState<string>("");

  const addTransaction = useCallback((tx: TransactionItem) => {
    setTransactions((prev) => [tx, ...prev]);
  }, []);

  const updateTransactionStatus = useCallback(
    (hash: string, status: "success" | "failed") => {
      setTransactions((prev) =>
        prev.map((tx) => (tx.hash === hash ? { ...tx, status } : tx))
      );
    },
    []
  );

  const getProvider = useCallback(() => {
    if (!window.ethereum) {
      throw new Error("MetaMask is not installed.");
    }

    return new BrowserProvider(window.ethereum);
  }, []);

  const getContract = useCallback(
    async (withSigner = true) => {
      const provider = getProvider();

      if (withSigner) {
        const signer = await provider.getSigner();
        return new Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
      }

      return new Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);
    },
    [getProvider]
  );

  const switchToHardhatNetwork = useCallback(async () => {
    if (!window.ethereum) {
      throw new Error("MetaMask is not installed.");
    }

    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: HARDHAT_CHAIN_ID_HEX }],
      });
    } catch (switchError: any) {
      if (switchError?.code === 4902) {
        await window.ethereum.request({
          method: "wallet_addEthereumChain",
          params: [HARDHAT_NETWORK],
        });
      } else {
        throw switchError;
      }
    }
  }, []);

  const refreshWalletState = useCallback(
    async (address?: string) => {
      if (!window.ethereum) return;

      try {
        const provider = getProvider();

        const accounts: string[] = await window.ethereum.request({
          method: "eth_accounts",
        });

        const activeAddress = address || accounts?.[0];

        if (!activeAddress) {
          setWalletState(defaultWalletState);
          return;
        }

        const network = await provider.getNetwork();
        const chainId = Number(network.chainId);
        const balanceWei = await provider.getBalance(activeAddress);
        const balance = formatEther(balanceWei);

        let role: UserRole = "NONE";
        let isDoctorVerified = false;

        try {
          const contract: any = await getContract(false);

          if (typeof contract.getUserRole === "function") {
            const roleValue = await contract.getUserRole(activeAddress);
            role = normalizeRole(roleValue);
          }

          if (role === "DOCTOR") {
            try {
              if (typeof contract.doctors === "function") {
                const doctorData = await contract.doctors(activeAddress);

                if (typeof doctorData?.isVerified !== "undefined") {
                  isDoctorVerified = Boolean(doctorData.isVerified);
                } else if (typeof doctorData?.verified !== "undefined") {
                  isDoctorVerified = Boolean(doctorData.verified);
                }
              } else if (typeof contract.doctorProfiles === "function") {
                const doctorData = await contract.doctorProfiles(activeAddress);

                if (typeof doctorData?.isVerified !== "undefined") {
                  isDoctorVerified = Boolean(doctorData.isVerified);
                } else if (typeof doctorData?.verified !== "undefined") {
                  isDoctorVerified = Boolean(doctorData.verified);
                }
              }
            } catch {
              isDoctorVerified = false;
            }
          }
        } catch {
          role = "NONE";
          isDoctorVerified = false;
        }

        setWalletState({
          address: activeAddress,
          chainId,
          balance,
          role,
          isConnected: true,
          isAdmin: role === "ADMIN",
          isPatient: role === "PATIENT",
          isDoctor: role === "DOCTOR",
          isDoctorVerified,
        });
      } catch (err: any) {
        setError(err?.message || "Failed to refresh wallet state.");
      }
    },
    [getProvider, getContract]
  );

  const connectWallet = useCallback(async () => {
    setError("");
    setIsLoading(true);

    try {
      if (!window.ethereum) {
        throw new Error("MetaMask is not installed.");
      }

      await switchToHardhatNetwork();

      const accounts: string[] = await window.ethereum.request({
        method: "eth_requestAccounts",
      });

      if (!accounts || accounts.length === 0) {
        throw new Error("No wallet account found.");
      }

      await refreshWalletState(accounts[0]);
    } catch (err: any) {
      setError(err?.message || "Failed to connect wallet.");
    } finally {
      setIsLoading(false);
    }
  }, [refreshWalletState, switchToHardhatNetwork]);

  const disconnectWallet = useCallback(() => {
    setWalletState(defaultWalletState);
    setError("");
  }, []);

  const executeTransaction = useCallback(
    async (type: string, txFunction: () => Promise<any>) => {
      setError("");
      setIsLoading(true);

      try {
        const tx = await txFunction();

        addTransaction({
          hash: tx.hash,
          type,
          status: "pending",
          timestamp: new Date().toLocaleString(),
        });

        await tx.wait();

        updateTransactionStatus(tx.hash, "success");
        await refreshWalletState();

        return tx;
      } catch (err: any) {
        const message =
          err?.reason ||
          err?.shortMessage ||
          err?.message ||
          "Transaction failed.";

        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [addTransaction, updateTransactionStatus, refreshWalletState]
  );

  const registerPatient = useCallback(
    async (
      name: string,
      dateOfBirth: string,
      bloodGroup: string,
      contactInfo: string
    ) => {
      return executeTransaction("Register Patient", async () => {
        const contract: any = await getContract(true);

        return contract.registerPatient(
          name,
          dateOfBirth,
          bloodGroup,
          contactInfo
        );
      });
    },
    [executeTransaction, getContract]
  );

  const registerDoctor = useCallback(
    async (
      name: string,
      specialization: string,
      licenseNumber: string,
      contactInfo: string
    ) => {
      return executeTransaction("Register Doctor", async () => {
        const contract: any = await getContract(true);

        return contract.registerDoctor(
          name,
          specialization,
          licenseNumber,
          contactInfo
        );
      });
    },
    [executeTransaction, getContract]
  );

  const verifyDoctor = useCallback(
    async (doctorAddress: string, verified = true) => {
      return executeTransaction("Verify Doctor", async () => {
        const contract: any = await getContract(true);

        try {
          return await contract.verifyDoctor(doctorAddress, verified);
        } catch {
          return await contract.verifyDoctor(doctorAddress);
        }
      });
    },
    [executeTransaction, getContract]
  );

  const grantAccess = useCallback(
    async (doctorAddress: string) => {
      return executeTransaction("Grant Access", async () => {
        const contract: any = await getContract(true);
        return contract.grantAccess(doctorAddress);
      });
    },
    [executeTransaction, getContract]
  );

  const revokeAccess = useCallback(
    async (doctorAddress: string) => {
      return executeTransaction("Revoke Access", async () => {
        const contract: any = await getContract(true);
        return contract.revokeAccess(doctorAddress);
      });
    },
    [executeTransaction, getContract]
  );

  const addMedicalRecord = useCallback(
    async (
      patientAddress: string,
      recordHash: string,
      ipfsReference: string,
      recordType = "General"
    ) => {
      return executeTransaction("Add Medical Record", async () => {
        const contract: any = await getContract(true);

        try {
          return await contract.addMedicalRecord(
            patientAddress,
            recordHash,
            ipfsReference,
            recordType
          );
        } catch {
          try {
            return await contract.createMedicalRecord(
              patientAddress,
              recordHash,
              ipfsReference,
              recordType
            );
          } catch {
            return await contract.createMedicalRecord(
              patientAddress,
              recordHash,
              ipfsReference
            );
          }
        }
      });
    },
    [executeTransaction, getContract]
  );

  const getPatientRecords = useCallback(
    async (patientAddress: string) => {
      const contract: any = await getContract(false);

      try {
        return await contract.getPatientRecords(patientAddress);
      } catch {
        try {
          return await contract.getRecords(patientAddress);
        } catch {
          return [];
        }
      }
    },
    [getContract]
  );

  useEffect(() => {
    setIsMetaMaskInstalled(typeof window !== "undefined" && !!window.ethereum);

    if (!window.ethereum) return;

    refreshWalletState();

    const handleAccountsChanged = (accounts: string[]) => {
      if (!accounts || accounts.length === 0) {
        setWalletState(defaultWalletState);
      } else {
        refreshWalletState(accounts[0]);
      }
    };

    const handleChainChanged = () => {
      refreshWalletState();
    };

    window.ethereum.on?.("accountsChanged", handleAccountsChanged);
    window.ethereum.on?.("chainChanged", handleChainChanged);

    return () => {
      window.ethereum?.removeListener?.(
        "accountsChanged",
        handleAccountsChanged
      );

      window.ethereum?.removeListener?.("chainChanged", handleChainChanged);
    };
  }, [refreshWalletState]);

  return {
    walletState,
    transactions,
    isLoading,
    isMetaMaskInstalled,
    error,

    contractAddress: CONTRACT_ADDRESS,
    hardhatChainId: HARDHAT_CHAIN_ID,

    getProvider,
    getContract,
    connectWallet,
    disconnectWallet,
    switchToHardhatNetwork,
    refreshWalletState,

    registerPatient,
    registerDoctor,
    verifyDoctor,
    grantAccess,
    revokeAccess,
    addMedicalRecord,
    getPatientRecords,
  };
}