"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function Header({ className }: { className?: string }) {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await fetch("/api/logout", { method: "POST" });
    } finally {
      router.push("/login");
      router.refresh();
    }
  };

  return (
    <header className={`w-full ${className ?? ""}`}>
      {/* Top bar */}
      <div className="w-full flex items-center px-6 py-3" style={{ backgroundColor: "#1a237e" }}>
        <Image
          src="/iiit-logo.png"
          alt="IIIT Naya Raipur Logo"
          width={64}
          height={64}
          className="rounded-full bg-white p-1"
        />
        <div className="ml-4 text-white">
          <div className="text-xs tracking-widest uppercase font-medium opacity-80">
            Dr. SPM International Institute of Information Technology
          </div>
          <div className="text-xl font-bold leading-tight">IIIT Naya Raipur</div>
          <div className="text-xs opacity-70 italic">ज्ञानं लब्ध्वा परां शान्तिं</div>
        </div>
        <div className="ml-auto flex items-center gap-4 text-right text-white">
          <div>
            <div className="text-sm font-semibold">AI Knowledge Assistant</div>
            <div className="text-xs opacity-70">Internal use only</div>
          </div>
          <button
            onClick={handleSignOut}
            disabled={signingOut}
            className="text-xs font-medium rounded px-3 py-1.5 transition-opacity"
            style={{ backgroundColor: "#ffffff22", opacity: signingOut ? 0.6 : 1 }}
          >
            {signingOut ? "Signing out..." : "Sign out"}
          </button>
        </div>
      </div>
      {/* Nav strip */}
      <div className="w-full flex items-center px-6 py-1.5 text-white text-xs font-medium gap-6" style={{ backgroundColor: "#283593" }}>
        <span>Institute Regulations</span>
        <span>|</span>
        <span>AIS Rules</span>
        <span>|</span>
        <span>Travelling Allowances</span>
        <span>|</span>
        <span>CCS / CCA Rules</span>
      </div>
    </header>
  );
}
