import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';

export const AppLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#06080d] text-slate-100 font-sans antialiased selection:bg-cyan-500 selection:text-slate-950 relative overflow-hidden">

      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern opacity-30" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1200px] h-[600px] bg-radial-gradient opacity-100 animate-pulse-glow" />
        <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] bg-cyan-500/15 rounded-full blur-[150px]" />
        <div className="absolute bottom-[-10%] left-[-5%] w-[700px] h-[700px] bg-purple-600/15 rounded-full blur-[180px]" />
        <div className="absolute top-[40%] left-[20%] w-[400px] h-[400px] bg-blue-600/10 rounded-full blur-[140px]" />
      </div>

      {/* Top Navbar */}
      <Navbar collapsed={collapsed} setMobileOpen={setMobileOpen} />

      {/* Sidebar Navigation */}
      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      {/* Main Content View Container */}
      <main
        className={`pt-24 pb-16 px-4 sm:px-6 lg:px-8 min-h-screen relative z-10 transition-all duration-300 ${
          collapsed ? 'lg:pl-24' : 'lg:pl-68'
        }`}
      >
        <div className="max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

