interface Props {
  wallet: number;
  active: string | null;
  onPanel: (p: string) => void;
  onRefresh: () => void;
  onHelp: () => void;
  onTopUp: () => void;
}

export function DashboardToolbar({ wallet, active, onPanel, onRefresh, onHelp, onTopUp }: Props) {
  const btn = (id: string, icon: string, label: string, cls: string) => (
    <button onClick={() => onPanel(id)} title={label}
      className={`px-4 py-2.5 rounded-full text-sm font-semibold inline-flex items-center gap-2 transition min-h-[42px] ${active === id ? 'ring-2 ring-offset-2 ring-indigo-400 ' : ''}${cls}`}>
      <i className={`fas ${icon}`} /><span className="hidden lg:inline">{label}</span>
    </button>
  );

  return (
    <div className="sticky top-[68px] z-30 bg-white border border-slate-200 rounded-2xl shadow-sm p-4 mb-6 flex flex-wrap items-center gap-3">
      <div className="bg-slate-900 text-white px-4 py-2 rounded-full text-sm font-semibold inline-flex items-center gap-2">
        <span className="text-[10px] uppercase text-slate-400 font-normal hidden sm:inline">Wallet</span>
        <i className="fas fa-wallet" />
        <span className="text-emerald-400 num">{wallet.toLocaleString()}</span>
        <span className="text-slate-400 hidden sm:inline">UGX</span>
        <button onClick={onTopUp} className="ml-1 text-xs bg-emerald-600 hover:bg-emerald-700 px-3 py-0.5 rounded-full transition">+ Top up</button>
      </div>
      <div className="flex flex-wrap gap-2 items-center ml-auto">
        <button onClick={onRefresh} title="Refresh" className="px-4 py-2.5 rounded-full text-sm font-semibold bg-slate-700 text-white hover:bg-slate-800 transition min-h-[42px]"><i className="fas fa-rotate" /><span className="hidden lg:inline ml-2">Refresh</span></button>
        {btn('profile', 'fa-user-pen', 'Profile', 'bg-slate-100 text-slate-800 hover:bg-slate-200')}
        {btn('add', 'fa-plus-circle', 'Add property', 'bg-indigo-600 text-white hover:bg-indigo-700')}
        {btn('verify', 'fa-shield-halved', 'Verification', 'bg-amber-500 text-white hover:bg-amber-600')}
        {btn('leads', 'fa-bolt', 'Leads', 'bg-emerald-600 text-white hover:bg-emerald-700')}
        <button onClick={onHelp} title="Help" className="px-4 py-2.5 rounded-full text-sm font-semibold bg-slate-700 text-white hover:bg-slate-800 transition min-h-[42px]"><i className="fas fa-circle-question" /><span className="hidden lg:inline ml-2">Help</span></button>
      </div>
    </div>
  );
}

export default DashboardToolbar;
