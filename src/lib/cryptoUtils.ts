// =============================================
//  CRYPTOGRAPHIC UTILITY FUNCTIONS
//  For secure medical record hashing
// =============================================

import CryptoJS from "crypto-js";

/**
 * Generate a SHA-256 hash of medical record data
 * This hash is stored on the blockchain for tamper detection
 */
export function generateDataHash(data: Record<string, unknown>): string {
  const jsonString = JSON.stringify(data, Object.keys(data).sort());
  return CryptoJS.SHA256(jsonString).toString(CryptoJS.enc.Hex);
}

/**
 * Generate a SHA-256 hash of a plain string
 */
export function hashString(input: string): string {
  return CryptoJS.SHA256(input).toString(CryptoJS.enc.Hex);
}

/**
 * Encrypt sensitive medical data before off-chain storage
 * Uses AES encryption with patient's wallet as key component
 */
export function encryptData(data: Record<string, unknown>, secretKey: string): string {
  const jsonString = JSON.stringify(data);
  return CryptoJS.AES.encrypt(jsonString, secretKey).toString();
}

/**
 * Decrypt encrypted medical data
 */
export function decryptData(encryptedData: string, secretKey: string): Record<string, unknown> | null {
  try {
    const bytes = CryptoJS.AES.decrypt(encryptedData, secretKey);
    const decryptedString = bytes.toString(CryptoJS.enc.Utf8);
    return JSON.parse(decryptedString) as Record<string, unknown>;
  } catch {
    return null;
  }
}

/**
 * Generate a mock IPFS hash (CID) for demo purposes
 * In production, use actual IPFS/Filecoin storage
 */
export function generateMockIPFSHash(): string {
  const randomBytes = CryptoJS.lib.WordArray.random(32);
  return "Qm" + randomBytes.toString(CryptoJS.enc.Hex).substring(0, 44);
}

/**
 * Verify data integrity by comparing hashes
 */
export function verifyDataIntegrity(
  data: Record<string, unknown>,
  storedHash: string
): boolean {
  const computedHash = generateDataHash(data);
  return computedHash === storedHash;
}

/**
 * Format a blockchain address for display
 */
export function formatAddress(address: string): string {
  if (!address) return "";
  return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
}

/**
 * Convert Unix timestamp to readable date
 */
export function timestampToDate(timestamp: bigint | number): string {
  const ts = typeof timestamp === "bigint" ? Number(timestamp) : timestamp;
  if (ts === 0) return "Never";
  return new Date(ts * 1000).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * Format ETH balance for display
 */
export function formatEther(weiValue: string): string {
  const ether = parseFloat(weiValue) / 1e18;
  return ether.toFixed(4);
}

/**
 * Generate sample medical record data for demo
 */
export function generateSampleRecordData(
  patientName: string,
  recordType: string,
  title: string,
  details: string
): { data: Record<string, unknown>; hash: string; ipfsHash: string } {
  const data = {
    patientName,
    recordType,
    title,
    details,
    timestamp: Date.now(),
    version: "1.0",
  };
  const hash = generateDataHash(data);
  const ipfsHash = generateMockIPFSHash();
  return { data, hash, ipfsHash };
}
