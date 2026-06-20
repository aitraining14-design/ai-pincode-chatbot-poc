"use client";

import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });

    if (res.ok) {
      router.push("/");
    } else {
      setError("Incorrect password. Please try again.");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: "#f0f2f8" }}>
      {/* Header */}
      <div className="w-full flex items-center px-6 py-3" style={{ backgroundColor: "#1a237e" }}>
        <Image src="/iiit-logo.png" alt="IIIT Logo" width={56} height={56} className="rounded-full bg-white p-1" />
        <div className="ml-4 text-white">
          <div className="text-xs tracking-widest uppercase font-medium opacity-80">
            Dr. SPM International Institute of Information Technology
          </div>
          <div className="text-xl font-bold leading-tight">IIIT Naya Raipur</div>
          <div className="text-xs opacity-70 italic">ज्ञानं लब्ध्वा परां शान्तिं</div>
        </div>
      </div>

      {/* Login card */}
      <div className="flex flex-grow items-center justify-center">
        <div className="bg-white rounded-xl shadow-lg w-full max-w-sm p-8" style={{ border: "1px solid #c5cae9" }}>
          <div className="flex justify-center mb-4">
            <Image src="/iiit-logo.png" alt="IIIT Logo" width={80} height={80} className="rounded-full" />
          </div>
          <h2 className="text-center text-xl font-bold mb-1" style={{ color: "#1a237e" }}>
            AI Knowledge Assistant
          </h2>
          <p className="text-center text-xs text-gray-500 mb-6">Enter your password to continue</p>

          <form onSubmit={handleSubmit}>
            <label className="block text-sm font-medium mb-1" style={{ color: "#283593" }}>
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 mb-4"
              style={{ borderColor: "#9fa8da" }}
              placeholder="Enter password"
              required
              autoFocus
            />
            {error && (
              <p className="text-red-500 text-xs mb-3">{error}</p>
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full text-white py-2 rounded text-sm font-semibold transition-opacity"
              style={{ backgroundColor: "#1a237e", opacity: loading ? 0.7 : 1 }}
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>
        </div>
      </div>

      <footer className="w-full text-center text-xs py-2" style={{ backgroundColor: "#1a237e", color: "#ffffffaa" }}>
        © IIIT Naya Raipur — Dr. SPM International Institute of Information Technology
      </footer>
    </div>
  );
}
