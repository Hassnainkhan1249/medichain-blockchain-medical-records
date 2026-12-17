"use client";

import { Clock, CheckCircle2, XCircle, Loader2, ExternalLink } from "lucide-react";
import { Transaction } from "@/types/blockchain";
import { formatAddress } from "@/lib/cryptoUtils";

interface TransactionHistoryProps {
  transactions: Transaction[];
}

export default function TransactionHistory({ transactions }: TransactionHistoryProps) {
  if (transactions.length === 0) {
    return (
      <div className="text-center py-8">
        <Clock className="w-12 h-12 text-gray-600 mx-auto mb-3" />
        <p className="text-gray-500 text-sm">No transactions yet</p>
        <p className="text-gray-600 text-xs mt-1">Your blockchain transactions will appear here</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {transactions.map((tx, index) => (
        <div
          key={`${tx.hash}-${index}`}
          className="flex items-center gap-3 p-3 bg-gray-800/50 rounded-xl border border-gray-700/50"
        >
          {/* Status Icon */}
          <div className="flex-shrink-0">
            {tx.status === "pending" && (
              <Loader2 className="w-5 h-5 text-yellow-400 animate-spin" />
            )}
            {tx.status === "success" && (
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            )}
            {tx.status === "failed" && (
              <XCircle className="w-5 h-5 text-red-400" />
            )}
          </div>

          {/* Details */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-white truncate">{tx.type}</span>
              <span
                className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                  tx.status === "success"
                    ? "bg-emerald-900/40 text-emerald-400"
                    : tx.status === "pending"
                    ? "bg-yellow-900/40 text-yellow-400"
                    : "bg-red-900/40 text-red-400"
                }`}
              >
                {tx.status}
              </span>
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-xs text-gray-500 font-mono">{formatAddress(tx.hash)}</span>
              {tx.gasUsed && (
                <span className="text-xs text-gray-600">· Gas: {parseInt(tx.gasUsed).toLocaleString()}</span>
              )}
            </div>
          </div>

          {/* External Link */}
          <a
            href={`https://sepolia.etherscan.io/tx/${tx.hash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-shrink-0 p-1.5 hover:bg-gray-700 rounded-lg transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5 text-gray-500 hover:text-cyan-400" />
          </a>
        </div>
      ))}
    </div>
  );
}
