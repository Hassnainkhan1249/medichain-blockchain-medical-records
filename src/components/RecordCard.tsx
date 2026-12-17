"use client";

import { useState } from "react";
import {
  FileText, Clock, User, Shield, ChevronDown, ChevronUp,
  CheckCircle2, Archive, Hash, Link, RotateCcw
} from "lucide-react";
import { MedicalRecord, RecordStatus } from "@/types/blockchain";
import { formatAddress, timestampToDate } from "@/lib/cryptoUtils";

interface RecordCardProps {
  record: MedicalRecord;
  onVerify?: (recordId: bigint, hash: string) => void;
  onArchive?: (recordId: bigint) => void;
}

const RECORD_TYPE_COLORS: Record<string, string> = {
  Diagnosis: "bg-red-900/40 text-red-400 border-red-800/50",
  Prescription: "bg-blue-900/40 text-blue-400 border-blue-800/50",
  "Lab Result": "bg-yellow-900/40 text-yellow-400 border-yellow-800/50",
  Radiology: "bg-purple-900/40 text-purple-400 border-purple-800/50",
  Surgery: "bg-orange-900/40 text-orange-400 border-orange-800/50",
  Vaccination: "bg-green-900/40 text-green-400 border-green-800/50",
  Allergy: "bg-pink-900/40 text-pink-400 border-pink-800/50",
  Consultation: "bg-cyan-900/40 text-cyan-400 border-cyan-800/50",
  "Discharge Summary": "bg-indigo-900/40 text-indigo-400 border-indigo-800/50",
  "Follow-up": "bg-teal-900/40 text-teal-400 border-teal-800/50",
};

export default function RecordCard({ record, onVerify, onArchive }: RecordCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [verificationResult, setVerificationResult] = useState<boolean | null>(null);

  const typeColor =
    RECORD_TYPE_COLORS[record.recordType] ||
    "bg-gray-800 text-gray-400 border-gray-700";

  const handleVerify = async () => {
    if (onVerify) {
      const result = (await onVerify(record.id, record.dataHash)) as unknown as boolean;
      setVerificationResult(result);
    }
  };

  const statusLabel = {
    [RecordStatus.Active]: { label: "Active", class: "text-emerald-400 bg-emerald-900/30" },
    [RecordStatus.Archived]: { label: "Archived", class: "text-yellow-400 bg-yellow-900/30" },
    [RecordStatus.Deleted]: { label: "Deleted", class: "text-red-400 bg-red-900/30" },
  }[record.status] || { label: "Unknown", class: "text-gray-400 bg-gray-800" };

  return (
    <div className="bg-gray-800/60 border border-gray-700/50 rounded-2xl overflow-hidden hover:border-cyan-500/30 transition-all duration-200">
      {/* Header */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 flex-1 min-w-0">
            <div className="p-2 bg-gray-700/50 rounded-xl flex-shrink-0">
              <FileText className="w-5 h-5 text-cyan-400" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-sm font-semibold text-white truncate">{record.title}</h3>
                <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${typeColor}`}>
                  {record.recordType}
                </span>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusLabel.class}`}>
                  {statusLabel.label}
                </span>
              </div>
              <div className="flex items-center gap-3 mt-1">
                <div className="flex items-center gap-1 text-xs text-gray-500">
                  <Clock className="w-3 h-3" />
                  {timestampToDate(record.createdAt)}
                </div>
                <div className="flex items-center gap-1 text-xs text-gray-500">
                  <span className="text-gray-600">ID:</span>
                  <span className="font-mono">#{record.id.toString()}</span>
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={() => setExpanded(!expanded)}
            className="p-1.5 hover:bg-gray-700 rounded-lg transition-colors flex-shrink-0"
          >
            {expanded ? (
              <ChevronUp className="w-4 h-4 text-gray-400" />
            ) : (
              <ChevronDown className="w-4 h-4 text-gray-400" />
            )}
          </button>
        </div>

        {/* Quick Hash Preview */}
        <div className="mt-3 flex items-center gap-2 p-2 bg-gray-900/50 rounded-lg">
          <Hash className="w-3.5 h-3.5 text-cyan-500 flex-shrink-0" />
          <span className="font-mono text-xs text-gray-500 truncate">{record.dataHash}</span>
          {verificationResult !== null && (
            <CheckCircle2
              className={`w-3.5 h-3.5 flex-shrink-0 ${verificationResult ? "text-emerald-400" : "text-red-400"}`}
            />
          )}
        </div>
      </div>

      {/* Expanded Details */}
      {expanded && (
        <div className="border-t border-gray-700/50 p-4 space-y-4">
          {/* Addresses */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3 bg-gray-900/50 rounded-xl">
              <div className="flex items-center gap-2 mb-1">
                <User className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-xs text-gray-500">Patient</span>
              </div>
              <span className="font-mono text-xs text-white">
                {formatAddress(record.patientAddress)}
              </span>
            </div>
            <div className="p-3 bg-gray-900/50 rounded-xl">
              <div className="flex items-center gap-2 mb-1">
                <Shield className="w-3.5 h-3.5 text-blue-400" />
                <span className="text-xs text-gray-500">Doctor</span>
              </div>
              <span className="font-mono text-xs text-white">
                {formatAddress(record.doctorAddress)}
              </span>
            </div>
          </div>

          {/* IPFS Hash */}
          {record.ipfsHash && (
            <div className="p-3 bg-gray-900/50 rounded-xl">
              <div className="flex items-center gap-2 mb-1">
                <Link className="w-3.5 h-3.5 text-purple-400" />
                <span className="text-xs text-gray-500">IPFS Storage</span>
              </div>
              <span className="font-mono text-xs text-purple-300 break-all">{record.ipfsHash}</span>
            </div>
          )}

          {/* Update History */}
          {record.updateHashes && record.updateHashes.length > 0 && (
            <div className="p-3 bg-gray-900/50 rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <RotateCcw className="w-3.5 h-3.5 text-yellow-400" />
                <span className="text-xs text-gray-500">
                  Update History ({record.updateHashes.length} revision{record.updateHashes.length > 1 ? "s" : ""})
                </span>
              </div>
              <div className="space-y-1">
                {record.updateHashes.map((hash, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <span className="text-xs text-gray-600 w-4">v{i + 1}</span>
                    <span className="font-mono text-xs text-gray-500 truncate">{hash}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Timestamps */}
          <div className="grid grid-cols-2 gap-3 text-xs text-gray-500">
            <div>
              <span className="block text-gray-600">Created</span>
              <span>{timestampToDate(record.createdAt)}</span>
            </div>
            <div>
              <span className="block text-gray-600">Last Updated</span>
              <span>{timestampToDate(record.updatedAt)}</span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 pt-1">
            {onVerify && (
              <button
                onClick={handleVerify}
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-400 rounded-xl text-xs font-medium transition-colors"
              >
                <Shield className="w-3.5 h-3.5" />
                Verify Integrity
              </button>
            )}
            {onArchive && record.status === RecordStatus.Active && (
              <button
                onClick={() => onArchive(record.id)}
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-yellow-500/10 hover:bg-yellow-500/20 border border-yellow-500/30 text-yellow-400 rounded-xl text-xs font-medium transition-colors"
              >
                <Archive className="w-3.5 h-3.5" />
                Archive
              </button>
            )}
          </div>

          {verificationResult !== null && (
            <div
              className={`flex items-center gap-2 p-3 rounded-xl text-sm ${
                verificationResult
                  ? "bg-emerald-900/30 border border-emerald-700/50 text-emerald-400"
                  : "bg-red-900/30 border border-red-700/50 text-red-400"
              }`}
            >
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              {verificationResult
                ? "✓ Record integrity verified — data has not been tampered with"
                : "✗ Verification failed — data may have been altered"}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
