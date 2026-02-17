"use client";

import Link from "next/link";
import { ArrowRight, Shield, Award, Cpu } from "lucide-react";
import WalletConnect from "../components/WalletConnect";

export default function Home() {
  return (
    <main className="flex flex-col min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <header className="w-full py-6 px-10 flex justify-between items-center border-b border-gray-800">
        <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">
          SkillProof AI
        </h1>
        <div className="flex gap-4 items-center">
          <Link
            href="/verify"
            className="text-gray-400 hover:text-white transition"
          >
            Verify Identity
          </Link>
          <WalletConnect />
        </div>
      </header>

      {/* Hero Section */}
      <section className="flex flex-col items-center justify-center flex-1 text-center px-4">
        <div className="max-w-4xl space-y-8">
          <div className="inline-block px-4 py-1.5 rounded-full bg-blue-900/30 border border-blue-500/30 text-blue-400 text-sm font-medium mb-4">
            Powered by Algorand & OpenAI
          </div>
          <h2 className="text-5xl md:text-7xl font-extrabold tracking-tight">
            Verify Your Skills on the{" "}
            <span className="text-blue-500">Blockchain</span>
          </h2>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Upload your resume, get an AI-verified skill score, and mint your
            professional identity as a tamper-proof NFT.
          </p>

          <div className="flex gap-6 justify-center pt-8">
            <Link
              href="/dashboard"
              className="px-8 py-4 bg-blue-600 hover:bg-blue-700 rounded-lg font-bold text-lg flex items-center gap-2 transition transform hover:scale-105"
            >
              Launch App <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/verify"
              className="px-8 py-4 bg-gray-800 hover:bg-gray-700 rounded-lg font-bold text-lg border border-gray-700 transition"
            >
              Verify Profile
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="grid md:grid-cols-3 gap-8 px-10 py-20 bg-gray-900/50">
        <div className="p-6 rounded-2xl bg-gray-800/50 border border-gray-700 hover:border-blue-500/50 transition">
          <Cpu className="w-12 h-12 text-blue-400 mb-4" />
          <h3 className="text-xl font-bold mb-2">AI Analysis</h3>
          <p className="text-gray-400">
            Advanced LLMs analyze your resume to extract skills and calculate a
            verified score.
          </p>
        </div>
        <div className="p-6 rounded-2xl bg-gray-800/50 border border-gray-700 hover:border-purple-500/50 transition">
          <Shield className="w-12 h-12 text-purple-400 mb-4" />
          <h3 className="text-xl font-bold mb-2">On-Chain Proof</h3>
          <p className="text-gray-400">
            Your score and resume hash are stored immutably on the Algorand
            blockchain.
          </p>
        </div>
        <div className="p-6 rounded-2xl bg-gray-800/50 border border-gray-700 hover:border-green-500/50 transition">
          <Award className="w-12 h-12 text-green-400 mb-4" />
          <h3 className="text-xl font-bold mb-2">NFT Identity</h3>
          <p className="text-gray-400">
            Mint a unique ASA NFT that represents your professional skillset and
            ownership.
          </p>
        </div>
      </section>
    </main>
  );
}
