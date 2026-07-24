import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  UploadCloud,
  FileText,
  MessageSquare,
  History,
  User,
  Settings,
  LogOut,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  GitCompare,
  Table,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface SidebarProps {
  collapsed: boolean;
  setCollapsed: (val: boolean | ((prev: boolean) => boolean)) => void;
  mobileOpen: boolean;
  setMobileOpen: (val: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  setCollapsed,
  mobileOpen,
  setMobileOpen,
}) => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  const navItems = [
    { label: 'Dashboard', path: '/', icon: LayoutDashboard },
    { label: 'Upload PDF', path: '/upload', icon: UploadCloud },
    { label: 'AI Analysis', path: '/analysis', icon: FileText },
    { label: 'AI Chat Q&A', path: '/chat', icon: MessageSquare },
    { label: 'Compare Docs', path: '/compare', icon: GitCompare },
    { label: 'Data Extractor', path: '/extractor', icon: Table },
    { label: 'History', path: '/history', icon: History },
    { label: 'Profile', path: '/profile', icon: User },
    { label: 'Settings', path: '/settings', icon: Settings },
  ];

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/80 backdrop-blur-md lg:hidden"
        />
      )}

      <aside
        className={`fixed top-0 left-0 z-40 h-screen transition-all duration-300 ease-in-out bg-[#0b0f19]/85 border-r border-white/10 text-slate-300 flex flex-col justify-between backdrop-blur-2xl shadow-2xl ${
          collapsed ? 'w-20' : 'w-64'
        } ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Header Branding */}
        <div>
          <div className="h-20 flex items-center justify-between px-5 border-b border-white/10">
            <div className="flex items-center gap-3 overflow-hidden cursor-pointer" onClick={() => navigate('/')}>
              <div className="w-9 h-9 bg-gradient-to-tr from-cyan-500 via-blue-600 to-violet-600 rounded-xl flex items-center justify-center text-white shrink-0 shadow-lg shadow-cyan-500/25 border border-cyan-400/30">
                <Sparkles className="w-5 h-5 text-cyan-200" />
              </div>
              {!collapsed && (
                <div className="flex flex-col whitespace-nowrap">
                  <span className="font-extrabold text-white tracking-tight text-base flex items-center gap-1.5">
                    Doc<span className="text-cyan-400">Analyzer</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded-md bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-mono shadow-sm">v3.6</span>
                  </span>
                </div>
              )}
            </div>

            <button
              onClick={() => setCollapsed((prev) => !prev)}
              className="hidden lg:flex p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
              title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
            >
              {collapsed ? (
                <ChevronRight className="w-4 h-4 text-cyan-400" />
              ) : (
                <ChevronLeft className="w-4 h-4 text-slate-400" />
              )}
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="p-3 space-y-1 mt-1">
            {!collapsed && (
              <div className="px-3 py-1.5 text-[10px] uppercase tracking-widest text-cyan-400/80 font-mono font-bold">
                Main Workspace
              </div>
            )}
            {navItems.slice(0, 7).map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs transition-all duration-200 group relative ${
                      isActive
                        ? 'bg-gradient-to-r from-cyan-500/20 to-blue-600/10 text-cyan-300 border border-cyan-500/40 font-semibold shadow-lg shadow-cyan-500/10'
                        : 'text-slate-400 hover:text-white hover:bg-white/5'
                    }`
                  }
                >
                  <Icon className="w-4.5 h-4.5 shrink-0 transition-transform duration-200 group-hover:scale-110 text-cyan-400" />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                  {collapsed && (
                    <div className="absolute left-full ml-3 px-2.5 py-1 bg-slate-900 border border-cyan-500/30 text-cyan-200 text-xs rounded-lg shadow-xl whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                      {item.label}
                    </div>
                  )}
                </NavLink>
              );
            })}

            {!collapsed && (
              <div className="pt-3 px-3 py-1.5 text-[10px] uppercase tracking-widest text-slate-500 font-mono font-bold">
                Preferences
              </div>
            )}
            {navItems.slice(7).map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs transition-all duration-200 group relative ${
                      isActive
                        ? 'bg-gradient-to-r from-cyan-500/20 to-blue-600/10 text-cyan-300 border border-cyan-500/40 font-semibold shadow-lg shadow-cyan-500/10'
                        : 'text-slate-400 hover:text-white hover:bg-white/5'
                    }`
                  }
                >
                  <Icon className="w-4.5 h-4.5 shrink-0 transition-transform duration-200 group-hover:scale-110 text-slate-400 group-hover:text-cyan-400" />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                  {collapsed && (
                    <div className="absolute left-full ml-3 px-2.5 py-1 bg-slate-900 border border-slate-800 text-white text-xs rounded-lg shadow-xl whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                      {item.label}
                    </div>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Footer / AI System Active & Sign Out */}
        <div className="p-4 border-t border-white/10 space-y-3">

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors cursor-pointer group relative"
          >
            <LogOut className="w-4.5 h-4.5 shrink-0 transition-transform duration-200 group-hover:-translate-x-0.5" />
            {!collapsed && <span>Sign Out</span>}
            {collapsed && (
              <div className="absolute left-full ml-3 px-2.5 py-1 bg-slate-900 border border-slate-800 text-rose-300 text-xs rounded-lg shadow-xl whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                Sign Out
              </div>
            )}
          </button>
        </div>
      </aside>
    </>
  );
};

