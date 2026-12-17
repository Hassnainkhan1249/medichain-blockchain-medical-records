import { pgTable, text, serial, timestamp, boolean, integer } from "drizzle-orm/pg-core";

// =============================================
//  DATABASE SCHEMA - MediChain
//  Off-chain metadata storage for performance
//  Actual medical data is stored on blockchain
// =============================================

/**
 * Off-chain user registry for quick lookups
 * Primary source of truth is the blockchain
 */
export const userRegistry = pgTable("user_registry", {
  id: serial("id").primaryKey(),
  walletAddress: text("wallet_address").notNull().unique(),
  role: text("role").notNull().default("none"), // patient | doctor | admin | none
  displayName: text("display_name"),
  registeredAt: timestamp("registered_at").defaultNow(),
  lastSeen: timestamp("last_seen").defaultNow(),
  isActive: boolean("is_active").default(true),
});

/**
 * Activity logs for off-chain analytics
 */
export const activityLogs = pgTable("activity_logs", {
  id: serial("id").primaryKey(),
  walletAddress: text("wallet_address").notNull(),
  action: text("action").notNull(),
  details: text("details"),
  txHash: text("tx_hash"),
  createdAt: timestamp("created_at").defaultNow(),
});

/**
 * IPFS content registry (off-chain index)
 */
export const ipfsRegistry = pgTable("ipfs_registry", {
  id: serial("id").primaryKey(),
  ipfsHash: text("ipfs_hash").notNull().unique(),
  recordId: integer("record_id"),
  patientAddress: text("patient_address").notNull(),
  encryptedSize: integer("encrypted_size"),
  pinnedAt: timestamp("pinned_at").defaultNow(),
  isActive: boolean("is_active").default(true),
});
