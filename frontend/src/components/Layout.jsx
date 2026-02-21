import { useState } from 'react';
import Sidebar from './Sidebar';
import { HiOutlineMenu } from 'react-icons/hi';

export default function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f0c29] via-[#302b63] to-[#24243e] relative overflow-hidden">
      <div className="fixed inset-0 flex items-center justify-center pointer-events-none select-none z-0 lg:ml-72">
        <h1 className="text-[8rem] md:text-[12rem] lg:text-[14rem] font-black text-white/[0.03] leading-none tracking-tight text-center whitespace-nowrap">
          FinTrust<br/>Bank
        </h1>
      </div>

      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="lg:ml-72 relative z-10">
        <header className="sticky top-0 z-30 bg-[#1a1a2e]/80 backdrop-blur-xl border-b border-white/5">
          <div className="flex items-center justify-between px-6 py-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg hover:bg-white/5 transition-colors"
            >
              <HiOutlineMenu className="text-xl text-white" />
            </button>
            <div className="flex items-center gap-3">
              <div className="hidden lg:block text-sm text-gray-400">
                {new Date().toLocaleDateString('en-IN', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-green-500/10 text-green-400 border border-green-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse"></span>
                Secure
              </span>
            </div>
          </div>
        </header>

        <main className="p-4 md:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
