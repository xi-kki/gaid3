import React, { useEffect, useState } from 'react';
import { LogOut, Zap, AlertCircle, CheckCircle2, Copy, Droplets } from 'lucide-react';
import { useZkLogin } from '../hooks/useZkLogin';

const SUI_RPC = 'https://fullnode.testnet.sui.io:443';

/** Polls the Sui testnet SUI balance (in SUI) for an address; null while unknown. */
function useSuiBalance(address?: string) {
  const [balance, setBalance] = useState<number | null>(null);
  useEffect(() => {
    if (!address) return;
    let alive = true;
    const load = async () => {
      try {
        const r = await fetch(SUI_RPC, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'suix_getBalance', params: [address, '0x2::sui::SUI'] }),
        });
        const j = await r.json();
        if (alive && j?.result?.totalBalance != null) setBalance(Number(j.result.totalBalance) / 1e9);
      } catch {
        /* network hiccup: keep last value */
      }
    };
    load();
    const t = setInterval(load, 10000);
    return () => { alive = false; clearInterval(t); };
  }, [address]);
  return balance;
}

export const ZkLoginButton: React.FC = () => {
  const { state, login, loginDemo, logout } = useZkLogin();
  const balance = useSuiBalance(state.status === 'ready' ? state.address : undefined);
  const [copied, setCopied] = useState(false);

  if (state.status === 'ready') {
    const addr = state.address;
    const short = `${addr.slice(0, 6)}…${addr.slice(-4)}`;
    return (
      <div className="flex items-center gap-2 bg-black/60 backdrop-blur-md border border-[#90EE90]/50 rounded-full px-3.5 py-1.5 shadow-lg">
        <span className="w-2 h-2 rounded-full bg-[#90EE90] animate-pulse" />
        <span className="text-xs font-mono text-white/95">{short}</span>
        <span className="flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-[#90EE90]/20 text-[#90EE90] font-semibold tracking-wide border border-[#90EE90]/30">
          <CheckCircle2 className="w-3 h-3" />
          <span>{state.isDemo ? 'Practice wallet' : 'Signed in'}</span>
        </span>
        <span className="text-xs font-mono text-white/80" title="Sui testnet balance">
          {balance == null ? '…' : `${balance.toFixed(2)} SUI`}
        </span>
        <button
          onClick={() => { navigator.clipboard?.writeText(addr); setCopied(true); setTimeout(() => setCopied(false), 1500); }}
          className="text-white/60 hover:text-white cursor-pointer"
          title="Copy address"
          aria-label="Copy wallet address"
        >
          {copied ? <CheckCircle2 className="w-3.5 h-3.5 text-[#90EE90]" /> : <Copy className="w-3.5 h-3.5" />}
        </button>
        {balance === 0 && (
          <a
            href={`https://faucet.sui.io/?address=${state.address}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-[#89CFF0]/20 text-[#89CFF0] border border-[#89CFF0]/40 hover:bg-[#89CFF0]/30"
            title="Get free test SUI from the official faucet"
          >
            <Droplets className="w-3 h-3" />
            <span>Get test SUI</span>
          </a>
        )}
        <button
          onClick={logout}
          className="text-[11px] text-white/60 hover:text-white transition-colors ml-1 flex items-center gap-1 hover:underline cursor-pointer"
          title="Disconnect wallet session"
        >
          <LogOut className="w-3 h-3" />
          <span>Disconnect</span>
        </button>
      </div>
    );
  }

  if (state.status === 'loading') {
    return (
      <div className="flex items-center gap-2.5 bg-black/50 backdrop-blur-md border border-white/20 rounded-full px-4 py-2 text-xs text-white/90 shadow-xl">
        <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-[#EC612C] rounded-full animate-spin" />
        <span>Authenticating sovereign session…</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          onClick={login}
          className="group flex items-center gap-2.5 bg-white text-black font-semibold px-4 py-2.5 min-h-11 rounded-full shadow-2xl hover:scale-105 active:scale-95 transition-all text-xs md:text-sm cursor-pointer"
        >
          <svg width="16" height="16" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
          </svg>
          <span>Sign in with Google</span>
        </button>

        <button
          onClick={loginDemo}
          className="flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white/90 border border-white/20 font-medium px-3.5 py-2.5 min-h-11 rounded-full backdrop-blur-md shadow-lg hover:scale-105 active:scale-95 transition-all text-xs cursor-pointer"
        >
          <Zap className="w-3.5 h-3.5 text-yellow-400" />
          <span>Try a practice wallet</span>
        </button>
      </div>

      {state.status === 'error' && (
        <div className="flex items-center gap-2 text-xs text-red-200 bg-red-950/80 border border-red-500/30 rounded-xl px-3 py-1.5 max-w-[340px] text-center">
          <AlertCircle className="w-3.5 h-3.5 text-red-400 shrink-0" />
          <span>{state.error}</span>
        </div>
      )}
    </div>
  );
};
