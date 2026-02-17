"use client";

import { useState } from "react";
import { Upload, FileText, CheckCircle, AlertCircle } from "lucide-react";
// import crypto from "crypto"; // Native Node crypto? No, use Web Crypto API or JS library
// We'll use SubtleCrypto for hashing in browser

export default function ResumeUpload({
  onUploadComplete,
}: {
  onUploadComplete: (hash: string, text: string) => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (selectedFile.type !== "application/pdf") {
        setError("Please upload a PDF file.");
        return;
      }
      if (selectedFile.size > 5 * 1024 * 1024) {
        setError("File size exceeds 5MB limit.");
        return;
      }
      setFile(selectedFile);
      setError(null);
    }
  };

  const calculateHash = async (fileBuffer: ArrayBuffer) => {
    const hashBuffer = await window.crypto.subtle.digest("SHA-256", fileBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
    return hashHex;
  };

  const handleUpload = async () => {
    if (!file) return;

    setUploading(true);
    setError(null);

    try {
      const arrayBuffer = await file.arrayBuffer();
      const hash = await calculateHash(arrayBuffer);

      // Send to backend for processing
      const formData = new FormData();
      formData.append("resume", file);

      const response = await fetch("https://skillproff-ai.onrender.com/score", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorText = await response.text();
        try {
          const errorData = JSON.parse(errorText);
          throw new Error(errorData.error || "Failed to process resume");
        } catch (e) {
          throw new Error(
            `Server Error (${response.status}): ${errorText.substring(0, 100)}`,
          );
        }
      }

      const data = await response.json();
      onUploadComplete(hash, JSON.stringify(data)); // Pass hash and result string back
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-700 w-full max-w-md">
      <h2 className="text-xl font-semibold mb-4 text-white flex items-center gap-2">
        <FileText className="w-5 h-5 text-blue-400" /> Upload Resume
      </h2>

      <div className="flex flex-col gap-4">
        <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-600 border-dashed rounded-lg cursor-pointer bg-gray-700 hover:bg-gray-600 transition">
          <div className="flex flex-col items-center justify-center pt-5 pb-6">
            <Upload className="w-8 h-8 mb-2 text-gray-400" />
            <p className="mb-2 text-sm text-gray-400">
              <span className="font-semibold">Click to upload</span> or drag and
              drop
            </p>
            <p className="text-xs text-gray-500">PDF (MAX. 5MB)</p>
          </div>
          <input
            type="file"
            className="hidden"
            accept=".pdf"
            onChange={handleFileChange}
          />
        </label>

        {file && (
          <div className="text-sm text-green-400 flex items-center gap-2">
            <CheckCircle className="w-4 h-4" /> {file.name}
          </div>
        )}

        {error && (
          <div className="text-sm text-red-400 flex items-center gap-2">
            <AlertCircle className="w-4 h-4" /> {error}
          </div>
        )}

        <button
          onClick={handleUpload}
          disabled={!file || uploading}
          className={`w-full py-2 px-4 rounded font-bold text-white transition ${
            !file || uploading
              ? "bg-gray-600 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          {uploading ? "Analyzing..." : "Analyze Resume"}
        </button>
      </div>
    </div>
  );
}
