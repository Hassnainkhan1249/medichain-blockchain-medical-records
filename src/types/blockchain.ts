// =============================================
//  BLOCKCHAIN TYPES - Medical Records System
// =============================================

export enum UserRole {
  None = 0,
  Patient = 1,
  Doctor = 2,
  Admin = 3,
}

export enum RecordStatus {
  Active = 0,
  Archived = 1,
  Deleted = 2,
}

export interface PatientProfile {
  walletAddress: string;
  name: string;
  dateOfBirth: string;
  bloodGroup: string;
  contactInfo: string;
  registeredAt: bigint;
  isActive: boolean;
  recordIds: bigint[];
}

export interface DoctorProfile {
  walletAddress: string;
  name: string;
  specialization: string;
  licenseNumber: string;
  hospitalAffiliation: string;
  registeredAt: bigint;
  isVerified: boolean;
  isActive: boolean;
}

export interface MedicalRecord {
  id: bigint;
  patientAddress: string;
  doctorAddress: string;
  recordType: string;
  title: string;
  dataHash: string;
  ipfsHash: string;
  createdAt: bigint;
  updatedAt: bigint;
  status: RecordStatus;
  updateHashes: string[];
}

export interface AccessPermission {
  grantedTo: string;
  grantedBy: string;
  grantedAt: bigint;
  expiresAt: bigint;
  isActive: boolean;
  permissionLevel: string;
}

export interface SystemStats {
  totalPatients: bigint;
  totalDoctors: bigint;
  totalRecords: bigint;
  totalAdmins: bigint;
}

export interface Transaction {
  hash: string;
  type: string;
  status: "pending" | "success" | "failed";
  timestamp: number;
  gasUsed?: string;
}

export interface WalletState {
  isConnected: boolean;
  address: string | null;
  chainId: number | null;
  balance: string | null;
  role: UserRole;
}

export const RECORD_TYPES = [
  "Diagnosis",
  "Prescription",
  "Lab Result",
  "Radiology",
  "Surgery",
  "Vaccination",
  "Allergy",
  "Consultation",
  "Discharge Summary",
  "Follow-up",
] as const;

export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;

export const SPECIALIZATIONS = [
  "General Medicine",
  "Cardiology",
  "Neurology",
  "Orthopedics",
  "Pediatrics",
  "Dermatology",
  "Oncology",
  "Psychiatry",
  "Gynecology",
  "Ophthalmology",
  "Dentistry",
  "Emergency Medicine",
] as const;

// Demo contract address - replace after deployment
export const CONTRACT_ADDRESS = "0x1C0b346dF4e5D81cC3bffA262E52eCF13d32B8Bc";



// Sepolia testnet chain ID
export const SUPPORTED_CHAIN_ID = 11155111;
