"use client";

import { useState } from "react";
import algosdk from "algosdk";
import { getPeraWalletInstance } from "../../utils/pera"; // Fixing import path
import WalletConnect from "../../components/WalletConnect";
import ResumeUpload from "../../components/ResumeUpload";
import { Save, Award, ShieldCheck, Loader2 } from "lucide-react";

// CONSTANTS - REPLACE AFTER DEPLOYMENT
const ALGOD_TOKEN = "";
const ALGOD_SERVER = "https://testnet-api.algonode.cloud";
const PORT = 443;
const APP_ID = 755623310; // Replace with your Deployed App ID

export default function Dashboard() {
  const [scoreData, setScoreData] = useState<any>(null);
  const [resumeHash, setResumeHash] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [txId, setTxId] = useState<string | null>(null);
  const [assetId, setAssetId] = useState<number | null>(null);
  const [status, setStatus] = useState<string>("");

  const handleUploadComplete = (hash: string, result: string) => {
    setResumeHash(hash);
    setScoreData(JSON.parse(result));
  };

  const saveToBlockchain = async () => {
    if (!scoreData || !resumeHash) return;

    const peraWallet = getPeraWalletInstance();
    if (!peraWallet.isConnected) {
      alert("Please connect wallet first");
      return;
    }

    setLoading(true);
    setStatus("Preparing transaction...");

    try {
      const client = new algosdk.Algodv2(ALGOD_TOKEN, ALGOD_SERVER, PORT);
      const params = await client.getTransactionParams().do();

      // FIX: access accounts safely
      const accounts = peraWallet.connector?.accounts;
      const sender = accounts && accounts.length > 0 ? accounts[0] : null;

      if (!sender)
        throw new Error("No account found. Please reconnect wallet.");

      console.log("Sender:", sender);

      // Ensure sender is a clean string
      const cleanSender = sender.trim();

      const enc = new TextEncoder();
      // App Call Transaction
      const appArgs = [
        enc.encode("store"),
        enc.encode(resumeHash),
        algosdk.encodeUint64(scoreData.skillScore),
      ];

      // Explicitly using NoOp helper
      const txn = algosdk.makeApplicationNoOpTxnFromObject({
        sender: cleanSender,
        appIndex: Number(APP_ID),
        suggestedParams: params,
        appArgs: appArgs,
      });

      const signedTxn = await peraWallet.signTransaction([
        [{ txn, signers: [sender] }],
      ]);

      setStatus("Sending transaction...");
      const result = await client.sendRawTransaction(signedTxn).do();
      const txId = result.txid;
      setTxId(txId);
      setStatus("Waiting for confirmation...");

      await algosdk.waitForConfirmation(client, txId, 4);
      setStatus("Saved to Blockchain!");
    } catch (error: any) {
      console.error(error);
      setStatus(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const mintNFT = async () => {
    if (!scoreData) return;

    const peraWallet = getPeraWalletInstance();
    if (!peraWallet.isConnected) {
      alert("Please connect wallet first");
      return;
    }

    setLoading(true);
    setStatus("Minting NFT...");

    try {
      const client = new algosdk.Algodv2(ALGOD_TOKEN, ALGOD_SERVER, PORT);
      const params = await client.getTransactionParams().do();
      const accounts = await peraWallet.connector?.accounts;
      const sender = accounts?.[0];

      if (!sender) throw new Error("No account found");

      // Asset Creation Transaction
      const txn = algosdk.makeAssetCreateTxnWithSuggestedParamsFromObject({
        sender: sender,
        suggestedParams: params,
        defaultFrozen: false,
        unitName: "SKILL",
        assetName: "SkillProof Identity",
        manager: sender,
        reserve: sender,
        freeze: sender,
        clawback: sender,
        assetURL: "https://skillproof.ai/metadata.json", // in real app, upload to IPFS
        total: 1,
        decimals: 0,
      });

      const signedTxn = await peraWallet.signTransaction([
        [{ txn, signers: [sender] }],
      ]);

      const result = await client.sendRawTransaction(signedTxn).do();
      const txId = result.txid;
      setStatus("Minting... Waiting for confirmation");

      await algosdk.waitForConfirmation(client, txId, 4);

      // Get Asset ID
      const ptx = await client.pendingTransactionInformation(txId).do();
      setAssetId(Number(ptx.assetIndex));

      setStatus("NFT Minted Successfully!");
    } catch (error: any) {
      console.error(error);
      setStatus(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-10 flex flex-col items-center">
      <header className="w-full max-w-5xl flex justify-between items-center mb-10">
        <h1 className="text-2xl font-bold text-blue-400">Dashboard</h1>
        <WalletConnect />
      </header>

      <div className="grid md:grid-cols-2 gap-10 w-full max-w-5xl">
        {/* Left Column: Upload */}
        <div className="flex flex-col gap-6">
          <ResumeUpload onUploadComplete={handleUploadComplete} />

          {resumeHash && (
            <div className="bg-gray-800 p-4 rounded-lg border border-gray-700">
              <h3 className="text-sm font-semibold text-gray-400 mb-2">
                Resume Hash (SHA256)
              </h3>
              <p className="text-xs font-mono text-green-400 break-all">
                {resumeHash}
              </p>
            </div>
          )}
        </div>

        {/* Right Column: Results & Actions */}
        <div className="flex flex-col gap-6">
          {scoreData ? (
            <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 animate-fade-in-up">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-3xl font-bold">
                    {scoreData.skillScore}/100
                  </h2>
                  <p className="text-gray-400">Skill Score</p>
                </div>
                <Award className="w-10 h-10 text-yellow-400" />
              </div>

              <div className="mb-6">
                <h3 className="font-semibold mb-2">Top Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {scoreData.skills.map((skill: string, i: number) => (
                    <span
                      key={i}
                      className="bg-blue-900/50 text-blue-300 px-3 py-1 rounded-full text-sm border border-blue-500/30"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-3 mt-6">
                <button
                  onClick={saveToBlockchain}
                  disabled={loading}
                  className="flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 py-3 rounded-lg font-bold transition disabled:opacity-50"
                >
                  {loading ? (
                    <Loader2 className="animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  Save to Chain
                </button>

                <button
                  onClick={mintNFT}
                  disabled={loading}
                  className="flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 py-3 rounded-lg font-bold transition disabled:opacity-50"
                >
                  <ShieldCheck className="w-4 h-4" />
                  Mint Identity NFT
                </button>
              </div>

              {status && (
                <div className="mt-4 p-3 bg-gray-900 rounded border border-gray-700 text-sm text-center text-blue-300">
                  {status}
                </div>
              )}

              {txId && (
                <a
                  href={`https://testnet.algoexplorer.io/tx/${txId}`}
                  target="_blank"
                  className="block mt-2 text-xs text-center text-gray-500 hover:text-white underline"
                >
                  View Transaction
                </a>
              )}

              {assetId && (
                <div className="mt-4 text-center">
                  <p className="text-green-400 font-bold">
                    Asset Created: {assetId}
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center justify-center h-full bg-gray-800/30 rounded-xl border border-gray-700/50 border-dashed text-gray-500">
              Upload resume to see analysis
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
