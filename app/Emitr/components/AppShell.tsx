"use client";

import { useState } from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";
import { BsWhatsapp } from "react-icons/bs";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const whatsappNumber = "919999999999";
  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 text-black">
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      {/* Main Content Area */}
      <div className="flex flex-col flex-1 min-w-0">
        <Header onMenuClick={() => setIsSidebarOpen(true)} />
        <main className="flex-1 p-2 overflow-y-auto">
          {children}
          <a
            href={`https://wa.me/${whatsappNumber}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat on WhatsApp - Help Center"
            title="Help Center"
            className="fixed bottom-5 right-5 z-50 flex items-center gap-1.5 rounded-full bg-[#25D366] px-3 py-2 text-xs font-semibold text-white shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-xl"
          >
            <BsWhatsapp size={15} />
            <span>Help Center</span>
          </a>
        </main>
      </div>
    </div>
  );
}