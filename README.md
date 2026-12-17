# MediChain — Blockchain-Based Medical Records System

A decentralized application for storing and sharing medical records with **patient-controlled access**.
Records are hashed and tracked on an **Ethereum smart contract**, sensitive fields are **AES-encrypted**
client-side, and each role (admin, doctor, patient) gets its own dashboard.

## Features

- **Role-based access** enforced on-chain with Solidity modifiers (`onlyAdmin`, `onlyVerifiedDoctor`, `onlyPatient`, `hasAccess`)
- **Doctor verification**: admins verify doctors before they can create records
- **Patient consent**: patients grant and revoke doctor access at any time
- **Tamper evidence**: each record stores a content hash; `RecordVerified` checks integrity and duplicate hashes are rejected
- **Full audit trail** through events: registration, record created/updated/archived, access granted/revoked
- **Client-side encryption** of record data with AES (crypto-js) before it leaves the browser
- **MetaMask integration** via ethers.js, plus a transaction-history view
- PostgreSQL (Drizzle ORM) for off-chain metadata

## Architecture

```
 Browser (Next.js + React)
   ├── WalletConnect  ── MetaMask ──►  MedicalRecordsSystem.sol (Hardhat / Ethereum)
   ├── Admin / Doctor / Patient dashboards        ▲
   ├── cryptoUtils (AES encrypt / decrypt)         │ ABI + address in public/contracts
   └── useBlockchain hook ─────────────────────────┘
 Next.js API routes ──► PostgreSQL (Drizzle)   — off-chain metadata
```

## Tech stack

Solidity 0.8.19 · Hardhat · ethers.js v6 · Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 · PostgreSQL · Drizzle ORM · crypto-js

## Project structure

```
contracts/MedicalRecords.sol      Smart contract (roles, records, access control, events)
scripts/deploy.ts                 Deploys the contract and writes ABI + address to public/contracts
hardhat.config.ts
public/contracts/                 Generated ABI and deployed address (local Hardhat network)
src/
├── app/                          Next.js App Router pages and /api/health
├── components/
│   ├── WalletConnect.tsx, RegisterModal.tsx, RecordCard.tsx, TransactionHistory.tsx
│   └── dashboards/               AdminDashboard, DoctorDashboard, PatientDashboard
├── hooks/useBlockchain.ts        Contract calls through ethers.js
├── lib/                          contractABI.ts, cryptoUtils.ts (AES)
├── db/                           Drizzle schema and client
└── types/blockchain.ts
```

## Run locally

```bash
npm install

# 1. start a local chain
npx hardhat node

# 2. in a second terminal, deploy the contract
npx hardhat run scripts/deploy.ts --network localhost

# 3. start the web app
npm run dev        # http://localhost:3000
```

Import one of the Hardhat test accounts into MetaMask (network `localhost:8545`, chain ID `31337`).
The first account is the contract admin.

Optional: set `DATABASE_URL` for PostgreSQL (default in `drizzle.config.json`:
`postgresql://postgres:postgres@127.0.0.1:5432/app_db`).

## Security notes

- Only hashes and access rules live on-chain; record content is encrypted before storage.
- The private keys shown in the app are Hardhat's **public test accounts**. Never use them on a real network.
