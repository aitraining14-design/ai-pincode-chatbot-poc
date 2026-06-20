"use client";

import Chat from "@/components/Chat";
import Header from "@/components/Header";
import React from "react";

const Page: React.FC = () => {
  return (
    <div className="flex flex-col h-screen bg-white max-w-full">
      <Header />
      <div className="flex w-full flex-grow overflow-hidden">
        <Chat />
      </div>
      <footer
        className="w-full text-center text-xs py-2"
        style={{ backgroundColor: "#1a237e", color: "#ffffffaa" }}
      >
        © IIIT Naya Raipur — Dr. SPM International Institute of Information Technology &nbsp;|&nbsp; AI Knowledge Assistant
      </footer>
    </div>
  );
};

export default Page;
