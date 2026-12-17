import { NextResponse } from "next/server";
import { db } from "@/db";
import { sql } from "drizzle-orm";

export async function GET() {
  try {
    // Check database connectivity
    await db.execute(sql`SELECT 1`);

    return NextResponse.json({
      status: "ok",
      service: "MediChain - Blockchain Medical Records System",
      version: "1.0.0",
      timestamp: new Date().toISOString(),
      database: "connected",
      blockchain: {
        network: "Ethereum",
        contract: "MedicalRecordsSystem.sol",
        language: "Solidity ^0.8.19",
        web3Library: "Ethers.js v6",
      },
      features: [
        "Patient Registration",
        "Doctor Registration & Verification",
        "Medical Record Creation",
        "Blockchain Hash Storage",
        "Patient-Controlled Access",
        "Cryptographic Verification",
        "Role-Based Access Control",
        "Immutable Audit Trail",
      ],
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      {
        status: "error",
        service: "MediChain",
        database: "disconnected",
        error: message,
      },
      { status: 500 }
    );
  }
}
