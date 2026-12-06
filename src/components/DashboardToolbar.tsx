import { useEffect, useState } from 'react';

interface DashboardToolbarProps {
  walletBalance: number;
  onRefreshWallet: () => void;
  onEditProfile: () => void;
  onAddProperty: () => void;
  onVerification: () => void;
  onLeads: () => void;
  onHelp: () => void;
  onTopUp: () => void;
}

export default function DashboardToolbar({
  walletBalance,
  onRefreshWallet,
  onEditProfile,
  onAddProperty,
  onVerification,
  onLeads,
  onHelp,
  onTopUp
}: DashboardToolbarProps) {
  const [isStuck, setIsStuck] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const toolbar = document.getElementById('dashboard-toolbar');
      if (!toolbar) return;
      const rect = toolbar.getBoundingClientRect();
      const topOffset = window.innerWidth <= 640 ? 60 : 68;
      setIsStuck(rect.top <= topOffset + 1);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <div
      id="dashboard-toolbar"
      className={`sticky z-30 flex flex-wrap gap-3 items-center justify-between bg-white p-4 rounded-2xl shadow-sm mb-6 transition-all ${
        isStuck ? 'top-16 rounded-none shadow-md p-3' : 'top-20'
      }`}
    >
      <div className="bg-slate-900 text-white px-4 py-2 rounded-full text-sm font-semibold flex items-center gap-2 flex-wrap">
        <span className="text-slate-400 text-[10px] uppercase font-normal">Wallet</span>
        <i className="fas fa-wallet"></i>
        <span className="text-emerald-400">{walletBalance.toLocaleString()}</span>
        <span className="hidden sm:inline text-slate-400">UGX</span>
        <button
          onClick={onTopUp}
          className="ml-1 text-xs bg-emerald-600 text-white px-3 py-0.5 rounded-full hover:bg-emerald-700 transition"
        >
          + Top Up
        </button>
      </div>

      <div className="flex flex-wrap gap-2 items-center">
        <ToolbarButton onClick={onRefreshWallet} icon="fa-sync-alt" label="Refresh" dark />
        <ToolbarButton onClick={onEditProfile} icon="fa-user-edit" label="Edit Profile" />
        <ToolbarButton onClick={onAddProperty} icon="fa-plus-circle" label="Add Property" primary />
        <ToolbarButton onClick={onVerification} icon="fa-shield-alt" label="Verification" amber />
        <ToolbarButton onClick={onLeads} icon="fa-users" label="Leads" green />
        <ToolbarButton onClick={onHelp} icon="fa-question-circle" label="Help" dark />
      </div>
    </div>
  );
}

function ToolbarButton({
  onClick,
  icon,
  label,
  primary,
  green,
  amber,
  dark
}: {
  onClick: () => void;
  icon: string;
  label: string;
  primary?: boolean;
  green?: boolean;
  amber?: boolean;
  dark?: boolean;
}) {
  const cls = primary
    ? 'bg-indigo-600 text-white hover:bg-indigo-700'
    : green
    ? 'bg-emerald-500 text-white hover:bg-emerald-600'
    : amber
    ? 'bg-amber-500 text-white hover:bg-amber-600'
    : dark
    ? 'bg-slate-700 text-white hover:bg-slate-800'
    : 'bg-slate-100 text-slate-800 hover:bg-slate-200';

  return (
    <button
      onClick={onClick}
      title={label}
      className={`px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2 transition min-h-[42px] ${cls}`}
    >
      <i className={`fas ${icon}`} />
      <span className="hidden lg:inline">{label}</span>
    </button>
  );
}
