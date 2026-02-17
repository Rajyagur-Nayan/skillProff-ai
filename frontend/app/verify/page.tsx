"use client";

import { useState } from "react";
import algosdk from "algosdk";
import Link from "next/link";
import { Search, CheckCircle, XCircle, ExternalLink } from "lucide-react";

const ALGOD_TOKEN = "";
const ALGOD_SERVER = "https://testnet-api.algonode.cloud";
const PORT = 443;
const CONTRACT_ID = 755623310; // REPLACE WITH DEPLOYED APP ID

export default function VerifyPage() {
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleVerify = async () => {
    if (!address) return;
    setLoading(true);
    setError(null);
    setData(null);

    try {
      const client = new algosdk.Algodv2(ALGOD_TOKEN, ALGOD_SERVER, PORT);

      // 1. Fetch Local State from Contract
      // Note: In production, we should know the App ID.
      // For hackathon, user might need to input App ID or we hardcode it after deploy.
      // Assuming we will update CONTRACT_ID in constants after deploy.

      const accountInfo = await client
        .accountApplicationInformation(address, CONTRACT_ID)
        .do();

      if (
        !accountInfo ||
        !accountInfo.appLocalState ||
        !accountInfo.appLocalState.keyValue
      ) {
        throw new Error("No data found for this address on the contract.");
      }

      const localState = accountInfo.appLocalState.keyValue;
      const formattedData: any = {};

      localState.forEach((item: any) => {
        const key = new TextDecoder().decode(item.key);
        const value = item.value;

        if (key === "resume_hash") {
          formattedData.hash = Array.from(value.bytes, (byte: any) =>
            byte.toString(16).padStart(2, "0"),
          ).join("");
        } else if (key === "skill_score") {
          formattedData.score = Number(value.uint);
        } else if (key === "timestamp") {
          formattedData.timestamp = Number(value.uint);
        }
      });

      setData(formattedData);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Verification failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-10">
      <Link
        href="/"
        className="text-gray-400 hover:text-white mb-8 inline-block"
      >
        &larr; Back to Home
      </Link>

      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-8 flex items-center gap-2">
          <Search className="text-blue-500" /> Verify Profile
        </h1>

        <div className="flex gap-4 mb-8">
          <input
            type="text"
            placeholder="Enter Wallet Address"
            className="flex-1 bg-gray-800 border border-gray-700 rounded p-3 text-white focus:outline-none focus:border-blue-500"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
          <button
            onClick={handleVerify}
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded font-bold disabled:opacity-50"
          >
            {loading ? "Verifying..." : "Check"}
          </button>
        </div>

        {error && (
          <div className="p-4 bg-red-900/20 border border-red-500 text-red-400 rounded flex items-center gap-2">
            <XCircle /> {error}
          </div>
        )}

        {data && (
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700 space-y-4">
            <div className="flex items-center gap-2 text-green-400 mb-4">
              <CheckCircle />{" "}
              <span className="font-bold">Verified On-Chain Data</span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-gray-700/50 rounded">
                <p className="text-sm text-gray-400">Skill Score</p>
                <p className="text-3xl font-bold text-white">{data.score}</p>
              </div>
              <div className="p-4 bg-gray-700/50 rounded">
                <p className="text-sm text-gray-400">Timestamp</p>
                <p className="text-lg text-white">
                  {new Date(data.timestamp * 1000).toLocaleDateString()}
                </p>
              </div>
            </div>

            <div className="p-4 bg-gray-700/50 rounded overflow-hidden">
              <p className="text-sm text-gray-400 mb-1">Resume Hash</p>
              <p className="text-xs font-mono text-gray-300 break-all">
                {data.hash}
              </p>
            </div>

            <a
              href={`https://testnet.algoexplorer.io/address/${address}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-blue-400 hover:text-blue-300 text-sm mt-2"
            >
              View on AlgoExplorer <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
