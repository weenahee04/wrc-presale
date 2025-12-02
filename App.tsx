import React, { useState, useEffect, useRef } from 'react';
import {
  PieChart, Pie, Cell, Tooltip as RechartsTooltip, ResponsiveContainer,
  AreaChart, Area, XAxis, YAxis, CartesianGrid, LineChart, Line,
  BarChart, Bar
} from 'recharts';
import {
  CheckCircle, XCircle, TrendingUp, Users, Shield,
  Coins, Layers, ArrowRight, Zap, Menu, X, PlayCircle, Wallet,
  Globe, BarChart3, Rocket, ChevronRight, HeartPulse, Gamepad2,
  ShoppingBag, CreditCard, LayoutGrid, Award, ExternalLink, Timer,
  Home, PieChart as PieChartIcon, Settings, Bell, Search, LogOut,
  ArrowUpRight, ArrowDownLeft, Copy, RefreshCw, DollarSign, Info, Lock, Percent,
  User, Mail, Smartphone, Eye, EyeOff, Check, Share2, Twitter, Facebook, Linkedin, Github,
  AlertCircle, FileText, HelpCircle, Loader2, Fingerprint, Calendar, MoreHorizontal, QrCode, SmartphoneNfc,
  Briefcase, Download, Upload, Server, PenTool, Edit3, Save, Database, Gift
} from 'lucide-react';
import * as solanaWeb3 from '@solana/web3.js';
import bs58 from 'bs58';
import { QRCodeSVG } from 'qrcode.react';
import { encodeURL } from '@solana/pay';
import BigNumber from 'bignumber.js';

import { Section } from './components/Section';
import { Card } from './components/Card';
import { TokenAlloc, RoadmapItem, PresaleRound } from './types';
import { AuthAPI, DashboardAPI, TransactionAPI, StakingAPI, UserAPI, AdminAPI } from './services/api';

// Extend Window interface to include solana
declare global {
  interface Window {
    solana?: any;
  }
}

// --- Data Constants ---

const TOKENOMICS_DATA: TokenAlloc[] = [
  { name: 'Ecosystem Dev', value: 40, color: '#10B981' },
  { name: 'Staking Rewards', value: 20, color: '#34D399' },
  { name: 'Team (Locked)', value: 15, color: '#065f46' },
  { name: 'Liquidity', value: 10, color: '#047857' },
  { name: 'Partners', value: 9, color: '#064e3b' },
  { name: 'Marketing', value: 5, color: '#022c22' },
  { name: 'Presale', value: 1, color: '#6ee7b7' },
];

const USER_GROWTH_DATA = [
  { name: 'Start', users: 0, label: '0' },
  { name: 'Q1', users: 15000, label: '15k' },
  { name: 'Q2', users: 40000, label: '40k (Now)' },
  { name: 'Q3 Est', users: 65000, label: '65k' },
  { name: 'Q4 Est', users: 100000, label: '100k' },
];

const PRESALE_ROUNDS: PresaleRound[] = [
  { name: "Round 1 - Early Access", allocation: "300,000 WRC", price: "0.005 SOL", raise: "1,500 SOL", color: "from-emerald-400 to-emerald-600" },
  { name: "Round 2 - Private Sale", allocation: "500,000 WRC", price: "0.015 SOL", raise: "7,500 SOL", color: "from-emerald-600 to-teal-600" },
  { name: "Round 3 - Public Sale", allocation: "200,000 WRC", price: "0.020 SOL", raise: "4,000 SOL", color: "from-teal-600 to-cyan-600" },
];

const ROADMAP_DATA: RoadmapItem[] = [
  { month: "Phase 1", title: "Foundation & Identity", items: ["Smart Contract Audit", "Whitepaper V2 Release", "Presale Platform Launch", "Initial Marketing Push"] },
  { month: "Phase 2", title: "Expansion & Sales", items: ["Private Round Closure", "Public Sale Event", "Strategic Partnership Announcements", "Community Airdrops"] },
  { month: "Phase 3", title: "Launch & Utility", items: ["TGE (Token Generation Event)", "Tier-1 DEX/CEX Listings", "Staking Dashboard Live", "First Revenue Buyback"] },
  { month: "Phase 4", title: "Ecosystem Growth", items: ["Cross-chain Bridge", "Mobile Wallet Beta", "Gaming SDK Release", "Governance DAO Activation"] },
];

const ECOSYSTEM_FEATURES = [
  { icon: HeartPulse, title: "MedTech Pulse", desc: "Blockchain-verified health records and telehealth payment gateway." },
  { icon: Gamepad2, title: "Nexus Gaming", desc: "Unified currency for in-game assets across multiple Gacha titles." },
  { icon: ShoppingBag, title: "Global Market", desc: "Decentralized marketplace for digital and physical goods with low fees." },
  { icon: CreditCard, title: "WRC Pay", desc: "Fiat on-ramp/off-ramp solution for merchant payment processing." },
  { icon: Award, title: "Loyalty Layer", desc: "White-label rewards engine for existing Web2 businesses." },
  { icon: LayoutGrid, title: "Developer SDK", desc: "Plug-and-play API for developers to integrate WRC rewards." },
];

// --- Mock Data for Offline/Demo Mode ---
const MOCK_STATS = { total_wrc: 5000, staked_wrc: 2000, referral_usd: 150, balance_usdt: 4.5, total_sol_contributed: 2.5 };
const MOCK_HISTORY = [
  { type: 'Buy', asset: 'WRC', amount: 1000, value: '0.5 SOL', status: 'Completed', hash: 'demo_hash_1', createdAt: new Date().toISOString() },
  { type: 'Stake', asset: 'WRC', amount: 500, value: 'Locked', status: 'Completed', hash: 'demo_hash_2', createdAt: new Date(Date.now() - 86400000).toISOString() }
];
const MOCK_NOTIFICATIONS = [
  { id: 1, title: 'Welcome to WRC', message: 'Thanks for joining the presale! This is a demo notification.', read: false, createdAt: new Date().toISOString() }
];
const MOCK_REFERRALS = {
  totalReferred: 5,
  totalEarned: 125,
  referralCode: 'DEMO-USER',
  tier: 'SILVER',
  history: [
    { id: '1', user: 'Abc...789', date: '2024-03-01', amount: '100 WRC', earn: '5 WRC' },
    { id: '2', user: 'Xyz...123', date: '2024-03-05', amount: '500 WRC', earn: '25 WRC' }
  ]
};

// ============================================
// PRESALE LAUNCH CONFIGURATION
// ============================================
// Presale opens at midnight December 3, 2025 (Thailand time UTC+7)
const PRESALE_LAUNCH_DATE = new Date('2025-12-03T00:00:00+07:00');

// ============================================
// WEB3 COMPONENTS - Advanced Features
// ============================================

// Presale Countdown Timer Component
const CountdownTimer = ({ targetDate, onComplete }: { targetDate: Date; onComplete?: () => void }) => {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isLaunched: false
  });

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date().getTime();
      const target = targetDate.getTime();
      const difference = target - now;

      if (difference <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, isLaunched: true });
        if (onComplete) onComplete();
        return;
      }

      setTimeLeft({
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((difference % (1000 * 60)) / 1000),
        isLaunched: false
      });
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(timer);
  }, [targetDate, onComplete]);

  if (timeLeft.isLaunched) {
    return (
      <div className="flex items-center gap-2 text-emerald-400 font-bold animate-pulse">
        <span className="relative flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
        </span>
        <span>🚀 PRESALE IS LIVE!</span>
      </div>
    );
  }

  const timeUnits = [
    { label: 'Days', value: timeLeft.days },
    { label: 'Hours', value: timeLeft.hours },
    { label: 'Mins', value: timeLeft.minutes },
    { label: 'Secs', value: timeLeft.seconds }
  ];

  return (
    <div className="flex flex-col items-center">
      <div className="text-xs text-slate-400 uppercase tracking-widest mb-3">Presale Opens In</div>
      <div className="flex gap-2 sm:gap-4">
        {timeUnits.map((unit, idx) => (
          <div key={idx} className="flex flex-col items-center">
            <div className="bg-gradient-to-b from-emerald-500/20 to-emerald-600/10 border border-emerald-500/30 rounded-xl p-2 sm:p-4 min-w-[50px] sm:min-w-[70px] backdrop-blur-sm">
              <span className="text-2xl sm:text-4xl font-bold text-white font-mono block text-center">
                {unit.value.toString().padStart(2, '0')}
              </span>
            </div>
            <span className="text-[10px] sm:text-xs text-slate-500 mt-1 uppercase">{unit.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// Large Countdown Display for Hero
const HeroCountdown = ({ targetDate }: { targetDate: Date }) => {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isLaunched: false
  });

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date().getTime();
      const target = targetDate.getTime();
      const difference = target - now;

      if (difference <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, isLaunched: true });
        return;
      }

      setTimeLeft({
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((difference % (1000 * 60)) / 1000),
        isLaunched: false
      });
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  const timeUnits = [
    { label: 'Days', value: timeLeft.days },
    { label: 'Hours', value: timeLeft.hours },
    { label: 'Minutes', value: timeLeft.minutes },
    { label: 'Seconds', value: timeLeft.seconds }
  ];

  if (timeLeft.isLaunched) {
    return null; // Will show normal presale widget instead
  }

  return (
    <div className="max-w-3xl mx-auto w-full bg-gradient-to-br from-emerald-950/50 to-teal-950/30 backdrop-blur-xl border border-emerald-500/30 rounded-3xl p-6 md:p-8 mb-10 md:mb-12 shadow-2xl relative overflow-hidden">
      {/* Animated glow effects */}
      <div className="absolute -top-20 -right-20 w-40 h-40 bg-emerald-500/20 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-teal-500/20 rounded-full blur-3xl animate-pulse animation-delay-2000"></div>
      
      <div className="relative z-10">
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold mb-4">
            <Timer size={14} className="animate-pulse" />
            <span>PRESALE OPENING SOON</span>
          </div>
          <h2 className="text-xl md:text-2xl font-bold text-white mb-2">🚀 Get Ready!</h2>
          <p className="text-slate-400 text-sm">Presale Round 1 opens at</p>
          <p className="text-emerald-400 font-bold text-lg mt-1">🗓️ December 3, 2025 at 00:00 UTC+7</p>
        </div>

        <div className="flex justify-center gap-3 sm:gap-6">
          {timeUnits.map((unit, idx) => (
            <div key={idx} className="flex flex-col items-center">
              <div className="relative">
                <div className="absolute inset-0 bg-emerald-500/20 rounded-xl blur-md"></div>
                <div className="relative bg-black/50 border border-emerald-500/40 rounded-xl p-3 sm:p-5 min-w-[60px] sm:min-w-[90px] backdrop-blur-sm">
                  <span className="text-3xl sm:text-5xl font-bold text-white font-mono block text-center">
                    {unit.value.toString().padStart(2, '0')}
                  </span>
                </div>
              </div>
              <span className="text-xs sm:text-sm text-emerald-400/70 mt-2 font-medium">{unit.label}</span>
            </div>
          ))}
        </div>

        <div className="mt-8 text-center">
          <p className="text-slate-400 text-sm mb-4">💡 Prepare SOL in your Phantom Wallet</p>
          <div className="inline-flex items-center gap-4 px-6 py-3 bg-white/5 rounded-xl border border-white/10">
            <div className="text-left">
              <p className="text-xs text-slate-500">Presale Price</p>
              <p className="text-white font-bold">1 SOL = 2,000 WRC</p>
            </div>
            <div className="h-8 w-px bg-white/10"></div>
            <div className="text-left">
              <p className="text-xs text-slate-500">Bonus</p>
              <p className="text-emerald-400 font-bold">+5% Every Purchase</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Live Network Status Component
const NetworkStatus = ({ network }: { network: string }) => {
  const [blockHeight, setBlockHeight] = useState<number>(0);
  const [tps, setTps] = useState<number>(0);
  const [isLive, setIsLive] = useState(true);

  useEffect(() => {
    const fetchNetworkStats = async () => {
      try {
        const connection = new solanaWeb3.Connection(
          solanaWeb3.clusterApiUrl(network as any),
          'confirmed'
        );
        const slot = await connection.getSlot();
        setBlockHeight(slot);
        
        // Simulate TPS (real implementation would use getRecentPerformanceSamples)
        setTps(Math.floor(2000 + Math.random() * 1500));
        setIsLive(true);
      } catch (e) {
        setIsLive(false);
      }
    };

    fetchNetworkStats();
    const interval = setInterval(fetchNetworkStats, 10000);
    return () => clearInterval(interval);
  }, [network]);

  return (
    <div className="flex items-center gap-3 px-4 py-2 bg-black/40 rounded-xl border border-white/10">
      <div className={`w-2 h-2 rounded-full ${isLive ? 'bg-emerald-400 animate-pulse' : 'bg-red-400'}`} />
      <div className="text-xs">
        <span className="text-slate-400">Block:</span>
        <span className="text-white font-mono ml-1">{blockHeight.toLocaleString()}</span>
      </div>
      <div className="text-xs border-l border-white/10 pl-3">
        <span className="text-slate-400">TPS:</span>
        <span className="text-emerald-400 font-mono ml-1">{tps.toLocaleString()}</span>
      </div>
    </div>
  );
};

// Live SOL Price Ticker
const SolPriceTicker = () => {
  const [price, setPrice] = useState<number>(0);
  const [change24h, setChange24h] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPrice = async () => {
      try {
        // Using CoinGecko API for SOL price
        const res = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd&include_24hr_change=true');
        const data = await res.json();
        setPrice(data.solana?.usd || 0);
        setChange24h(data.solana?.usd_24h_change || 0);
        setLoading(false);
      } catch (e) {
        // Fallback price
        setPrice(175 + Math.random() * 10);
        setChange24h(2.5 + Math.random() * 3);
        setLoading(false);
      }
    };

    fetchPrice();
    const interval = setInterval(fetchPrice, 60000); // Update every minute
    return () => clearInterval(interval);
  }, []);

  if (loading) return <div className="animate-pulse bg-white/10 h-10 w-32 rounded-xl" />;

  return (
    <div className="flex items-center gap-3 px-4 py-2 bg-gradient-to-r from-purple-500/10 to-indigo-500/10 rounded-xl border border-purple-500/20">
      <div className="w-6 h-6 rounded-full bg-purple-500 flex items-center justify-center text-[10px] font-bold text-white">◎</div>
      <div>
        <div className="text-white font-bold text-sm">${price.toFixed(2)}</div>
        <div className={`text-[10px] flex items-center gap-1 ${change24h >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
          {change24h >= 0 ? <TrendingUp size={10} /> : <TrendingUp size={10} className="rotate-180" />}
          {Math.abs(change24h).toFixed(2)}%
        </div>
      </div>
    </div>
  );
};

// Live Gas Tracker
const GasTracker = ({ network }: { network: string }) => {
  const [fees, setFees] = useState({ low: 0.000005, medium: 0.00001, high: 0.00002 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFees = async () => {
      try {
        const connection = new solanaWeb3.Connection(
          solanaWeb3.clusterApiUrl(network as any),
          'confirmed'
        );
        const { feeCalculator } = await connection.getRecentBlockhash();
        const baseFee = (feeCalculator?.lamportsPerSignature || 5000) / solanaWeb3.LAMPORTS_PER_SOL;
        setFees({
          low: baseFee,
          medium: baseFee * 1.5,
          high: baseFee * 2
        });
        setLoading(false);
      } catch (e) {
        setLoading(false);
      }
    };

    fetchFees();
    const interval = setInterval(fetchFees, 30000);
    return () => clearInterval(interval);
  }, [network]);

  if (loading) return null;

  return (
    <div className="bg-black/40 rounded-xl border border-white/10 p-4">
      <div className="flex items-center gap-2 mb-3">
        <Zap size={16} className="text-yellow-400" />
        <span className="text-sm font-bold text-white">Gas Tracker</span>
        <span className="text-[10px] text-emerald-400 bg-emerald-500/20 px-2 py-0.5 rounded-full">LIVE</span>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <div className="text-center p-2 bg-emerald-500/10 rounded-lg border border-emerald-500/20">
          <p className="text-[10px] text-slate-400 uppercase">Low</p>
          <p className="text-emerald-400 font-mono text-sm">{fees.low.toFixed(6)}</p>
        </div>
        <div className="text-center p-2 bg-yellow-500/10 rounded-lg border border-yellow-500/20">
          <p className="text-[10px] text-slate-400 uppercase">Medium</p>
          <p className="text-yellow-400 font-mono text-sm">{fees.medium.toFixed(6)}</p>
        </div>
        <div className="text-center p-2 bg-red-500/10 rounded-lg border border-red-500/20">
          <p className="text-[10px] text-slate-400 uppercase">High</p>
          <p className="text-red-400 font-mono text-sm">{fees.high.toFixed(6)}</p>
        </div>
      </div>
    </div>
  );
};

// NFT Badge Component
const NFTBadge = ({ tier, size = 'md' }: { tier: string; size?: 'sm' | 'md' | 'lg' }) => {
  const badges: Record<string, { gradient: string; icon: string; glow: string }> = {
    BRONZE: { gradient: 'from-amber-700 to-amber-900', icon: '🥉', glow: 'shadow-amber-500/30' },
    SILVER: { gradient: 'from-slate-300 to-slate-500', icon: '🥈', glow: 'shadow-slate-400/30' },
    GOLD: { gradient: 'from-yellow-400 to-amber-500', icon: '🥇', glow: 'shadow-yellow-500/40' },
    DIAMOND: { gradient: 'from-cyan-300 to-blue-500', icon: '💎', glow: 'shadow-cyan-400/50' },
    WHALE: { gradient: 'from-purple-500 to-pink-500', icon: '🐳', glow: 'shadow-purple-500/50' },
  };

  const badge = badges[tier] || badges.BRONZE;
  const sizeClasses = {
    sm: 'w-8 h-8 text-sm',
    md: 'w-12 h-12 text-xl',
    lg: 'w-16 h-16 text-2xl'
  };

  return (
    <div className={`relative group ${sizeClasses[size]} rounded-xl bg-gradient-to-br ${badge.gradient} flex items-center justify-center shadow-lg ${badge.glow} cursor-pointer transform hover:scale-110 transition-all duration-300`}>
      <span>{badge.icon}</span>
      <div className="absolute -inset-0.5 bg-gradient-to-r from-white/20 to-transparent rounded-xl opacity-0 group-hover:opacity-100 transition-opacity" />
      {/* Tooltip */}
      <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 bg-black/90 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
        {tier} Tier
      </div>
    </div>
  );
};

// Wallet Address Display with SNS Domain Support
const WalletDisplay = ({ address, showFull = false }: { address: string; showFull?: boolean }) => {
  const [snsDomain, setSnsDomain] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // Simulate SNS domain lookup (real implementation would use @bonfida/spl-name-service)
    // For demo, generate a mock .sol domain for some addresses
    if (address && address.length > 20) {
      const mockDomains: Record<string, string> = {
        'BgseaSYd6R79YRhRi5MgF3YfKYtFvWMxXVAy9vpFD8xW': 'wrc-admin.sol',
      };
      setSnsDomain(mockDomains[address] || null);
    }
  }, [address]);

  const copyAddress = () => {
    navigator.clipboard.writeText(address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const displayText = snsDomain || (showFull ? address : `${address?.slice(0, 6)}...${address?.slice(-4)}`);

  return (
    <div className="flex items-center gap-2 group">
      {snsDomain && (
        <div className="w-5 h-5 rounded-full bg-gradient-to-r from-purple-500 to-indigo-500 flex items-center justify-center text-[8px] font-bold text-white">
          .sol
        </div>
      )}
      <span className="font-mono text-sm text-slate-300 group-hover:text-white transition">
        {displayText}
      </span>
      <button onClick={copyAddress} className="opacity-0 group-hover:opacity-100 transition text-slate-400 hover:text-white">
        {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
      </button>
    </div>
  );
};

// On-Chain Verification Badge
const VerifiedBadge = ({ isVerified, type = 'wallet' }: { isVerified: boolean; type?: 'wallet' | 'contract' | 'transaction' }) => {
  if (!isVerified) return null;

  const colors = {
    wallet: 'from-blue-500 to-cyan-500',
    contract: 'from-emerald-500 to-teal-500',
    transaction: 'from-purple-500 to-pink-500'
  };

  return (
    <div className={`inline-flex items-center gap-1 px-2 py-0.5 bg-gradient-to-r ${colors[type]} rounded-full text-[10px] font-bold text-white`}>
      <Shield size={10} />
      <span>VERIFIED</span>
    </div>
  );
};

// Live Activity Feed (Recent Transactions Across Network)
const LiveActivityFeed = ({ network }: { network: string }) => {
  const [activities, setActivities] = useState<Array<{
    type: string;
    amount: string;
    wallet: string;
    time: string;
  }>>([]);

  useEffect(() => {
    // Simulate live activity feed
    const mockActivities = [
      { type: 'buy', amount: '2,500 WRC', wallet: 'Fg2...x9k', time: '2s ago' },
      { type: 'stake', amount: '10,000 WRC', wallet: 'Bh7...p3m', time: '15s ago' },
      { type: 'buy', amount: '500 WRC', wallet: 'Kj9...w2n', time: '32s ago' },
      { type: 'claim', amount: '125 WRC', wallet: 'Lm4...y8q', time: '1m ago' },
      { type: 'buy', amount: '7,500 WRC', wallet: 'Np2...z6r', time: '2m ago' },
    ];

    setActivities(mockActivities);

    // Simulate new activity every 10 seconds
    const interval = setInterval(() => {
      const types = ['buy', 'stake', 'claim'];
      const newActivity = {
        type: types[Math.floor(Math.random() * types.length)],
        amount: `${(Math.floor(Math.random() * 10) + 1) * 500} WRC`,
        wallet: `${String.fromCharCode(65 + Math.floor(Math.random() * 26))}${Math.random().toString(36).substring(2, 4)}...${Math.random().toString(36).substring(2, 5)}`,
        time: 'Just now'
      };
      setActivities(prev => [newActivity, ...prev.slice(0, 4)]);
    }, 10000);

    return () => clearInterval(interval);
  }, [network]);

  const getIcon = (type: string) => {
    switch (type) {
      case 'buy': return <ArrowDownLeft size={14} className="text-emerald-400" />;
      case 'stake': return <Lock size={14} className="text-purple-400" />;
      case 'claim': return <Gift size={14} className="text-yellow-400" />;
      default: return <Zap size={14} className="text-blue-400" />;
    }
  };

  return (
    <div className="bg-black/40 rounded-xl border border-white/10 overflow-hidden">
      <div className="flex items-center justify-between p-4 border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-sm font-bold text-white">Live Activity</span>
        </div>
        <span className="text-[10px] text-slate-400">Across Network</span>
      </div>
      <div className="divide-y divide-white/5">
        {activities.map((activity, idx) => (
          <div key={idx} className="flex items-center gap-3 p-3 hover:bg-white/5 transition animate-fade-in-up" style={{ animationDelay: `${idx * 100}ms` }}>
            <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center">
              {getIcon(activity.type)}
            </div>
            <div className="flex-1">
              <p className="text-sm text-white font-medium">{activity.amount}</p>
              <p className="text-[10px] text-slate-400 font-mono">{activity.wallet}</p>
            </div>
            <span className="text-[10px] text-slate-500">{activity.time}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// Token Stats Card with Animated Numbers
const TokenStatsCard = ({ label, value, prefix = '', suffix = '', trend }: { 
  label: string; 
  value: number; 
  prefix?: string; 
  suffix?: string;
  trend?: number;
}) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    // Animate number counting
    const duration = 1000;
    const steps = 30;
    const increment = value / steps;
    let current = 0;
    
    const timer = setInterval(() => {
      current += increment;
      if (current >= value) {
        setDisplayValue(value);
        clearInterval(timer);
      } else {
        setDisplayValue(Math.floor(current));
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, [value]);

  return (
    <div className="bg-white/5 rounded-xl p-4 border border-white/5 hover:border-emerald-500/30 transition group">
      <p className="text-slate-400 text-xs uppercase font-bold mb-1">{label}</p>
      <div className="flex items-end gap-2">
        <span className="text-2xl font-bold text-white font-display">
          {prefix}{displayValue.toLocaleString()}{suffix}
        </span>
        {trend !== undefined && (
          <span className={`text-xs flex items-center gap-1 ${trend >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
            {trend >= 0 ? <TrendingUp size={12} /> : <TrendingUp size={12} className="rotate-180" />}
            {Math.abs(trend)}%
          </span>
        )}
      </div>
    </div>
  );
};

// Chain Selector (Multi-chain ready)
const ChainSelector = ({ currentChain, onSelect }: { currentChain: string; onSelect?: (chain: string) => void }) => {
  const [isOpen, setIsOpen] = useState(false);
  
  const chains = [
    { id: 'solana', name: 'Solana', icon: '◎', color: 'from-purple-500 to-indigo-500' },
    { id: 'ethereum', name: 'Ethereum', icon: 'Ξ', color: 'from-blue-500 to-indigo-600', disabled: true },
    { id: 'bsc', name: 'BNB Chain', icon: '⬡', color: 'from-yellow-500 to-amber-500', disabled: true },
    { id: 'polygon', name: 'Polygon', icon: '⬡', color: 'from-purple-600 to-violet-600', disabled: true },
  ];

  const current = chains.find(c => c.id === currentChain) || chains[0];

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 px-4 py-2 bg-gradient-to-r ${current.color} rounded-xl text-white font-bold text-sm hover:opacity-90 transition`}
      >
        <span className="text-lg">{current.icon}</span>
        <span>{current.name}</span>
        <ChevronRight size={16} className={`transition-transform ${isOpen ? 'rotate-90' : ''}`} />
      </button>
      
      {isOpen && (
        <div className="absolute top-full mt-2 left-0 bg-[#0a1512] border border-white/10 rounded-xl overflow-hidden shadow-xl z-50 min-w-[180px] animate-fade-in-up">
          {chains.map(chain => (
            <button
              key={chain.id}
              onClick={() => { 
                if (!chain.disabled && onSelect) onSelect(chain.id);
                setIsOpen(false);
              }}
              disabled={chain.disabled}
              className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-white/5 transition ${chain.disabled ? 'opacity-40 cursor-not-allowed' : ''} ${chain.id === currentChain ? 'bg-white/10' : ''}`}
            >
              <span className={`w-8 h-8 rounded-full bg-gradient-to-r ${chain.color} flex items-center justify-center text-white text-sm`}>
                {chain.icon}
              </span>
              <span className="text-white font-medium">{chain.name}</span>
              {chain.disabled && <span className="text-[10px] text-slate-400 ml-auto">Soon</span>}
              {chain.id === currentChain && <Check size={14} className="text-emerald-400 ml-auto" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

// Wallet Connection Animation
const ConnectingAnimation = () => (
  <div className="flex flex-col items-center justify-center py-12">
    <div className="relative w-24 h-24 mb-6">
      <div className="absolute inset-0 rounded-full border-4 border-emerald-500/20 animate-ping" />
      <div className="absolute inset-2 rounded-full border-4 border-emerald-500/40 animate-pulse" />
      <div className="absolute inset-4 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 flex items-center justify-center">
        <Wallet size={32} className="text-white" />
      </div>
    </div>
    <p className="text-white font-bold text-lg mb-2">Connecting Wallet...</p>
    <p className="text-slate-400 text-sm">Please approve the connection in your wallet</p>
    <div className="flex items-center gap-2 mt-4">
      <div className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: '0ms' }} />
      <div className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: '150ms' }} />
      <div className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: '300ms' }} />
    </div>
  </div>
);

// Transaction Pending Animation
const TransactionPending = ({ txHash, network }: { txHash?: string; network: string }) => (
  <div className="flex flex-col items-center justify-center py-8">
    <div className="relative w-20 h-20 mb-4">
      <svg className="animate-spin" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="45" fill="none" stroke="#10B98120" strokeWidth="8" />
        <circle cx="50" cy="50" r="45" fill="none" stroke="#10B981" strokeWidth="8" strokeDasharray="70 200" strokeLinecap="round" />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <RefreshCw size={24} className="text-emerald-400" />
      </div>
    </div>
    <p className="text-white font-bold mb-1">Transaction Pending</p>
    <p className="text-slate-400 text-sm mb-4">Waiting for confirmation...</p>
    {txHash && (
      <a 
        href={`https://solscan.io/tx/${txHash}${network === 'mainnet-beta' ? '' : '?cluster=devnet'}`}
        target="_blank"
        rel="noreferrer"
        className="flex items-center gap-2 text-emerald-400 text-sm hover:underline"
      >
        <span className="font-mono">{txHash.slice(0, 8)}...{txHash.slice(-8)}</span>
        <ExternalLink size={14} />
      </a>
    )}
  </div>
);

// ============================================
// HOW TO BUY VIEW COMPONENT
// ============================================
const HowToBuyView = ({ onNavigateToBuy }: { onNavigateToBuy: () => void }) => {
  const [activeStep, setActiveStep] = useState(1);

  const steps = [
    {
      id: 1,
      title: "Install Phantom Wallet",
      subtitle: "Your digital wallet (like a bank account for crypto)",
      icon: Wallet,
      color: "from-purple-500 to-indigo-600",
      content: (
        <div className="space-y-6">
          {/* What is Phantom? */}
          <div className="bg-blue-500/10 border border-blue-500/20 rounded-2xl p-6">
            <div className="flex items-start gap-3 mb-4">
              <Info size={20} className="text-blue-400 mt-0.5 shrink-0" />
              <div>
                <h4 className="text-lg font-bold text-white mb-2">💡 What is a Crypto Wallet?</h4>
                <p className="text-slate-300 text-sm leading-relaxed">
                  Think of it like a digital bank account, but <strong>YOU control it</strong> (not a bank). 
                  It stores your cryptocurrency and lets you send/receive payments. Phantom is the most popular wallet for Solana.
                </p>
              </div>
            </div>
          </div>

          {/* Installation Steps */}
          <div className="bg-purple-500/10 border border-purple-500/20 rounded-2xl p-6">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 bg-purple-500/20 rounded-2xl flex items-center justify-center text-3xl">👻</div>
              <div>
                <h4 className="text-xl font-bold text-white">Phantom Wallet</h4>
                <p className="text-purple-300 text-sm">Free • Easy • Secure</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="bg-black/30 border border-white/10 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-purple-500 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0">1</div>
                  <div className="flex-1">
                    <h5 className="text-white font-bold text-sm">Choose Your Device</h5>
                    <p className="text-slate-400 text-xs mt-1">Pick where you want to use it (computer or phone)</p>
                  </div>
                </div>
              </div>

              <div className="bg-black/30 border border-white/10 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-purple-500 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0">2</div>
                  <div className="flex-1">
                    <h5 className="text-white font-bold text-sm">Click Download Button Below</h5>
                    <p className="text-slate-400 text-xs mt-1">It's 100% free and takes 2 minutes</p>
                  </div>
                </div>
              </div>

              <div className="bg-black/30 border border-white/10 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-purple-500 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0">3</div>
                  <div className="flex-1">
                    <h5 className="text-white font-bold text-sm">Follow Setup Wizard</h5>
                    <p className="text-slate-400 text-xs mt-1">The app will guide you step-by-step</p>
                  </div>
                </div>
              </div>
            </div>

            <a 
              href="https://phantom.app/download" 
              target="_blank" 
              rel="noreferrer"
              className="mt-6 w-full inline-flex items-center justify-center gap-2 bg-purple-500 hover:bg-purple-400 text-white font-bold px-6 py-4 rounded-xl transition shadow-lg"
            >
              <Download size={20} />
              Download Phantom (Free)
              <ExternalLink size={16} />
            </a>
          </div>

          {/* Platform Options */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white/5 border border-white/10 rounded-xl p-6 text-center hover:bg-white/10 transition">
              <div className="text-4xl mb-3">🌐</div>
              <h5 className="font-bold text-white mb-1">Computer</h5>
              <p className="text-slate-400 text-xs mb-3">Chrome/Brave Browser</p>
              <span className="inline-block bg-purple-500/20 text-purple-300 text-xs px-3 py-1 rounded-full">Recommended</span>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-xl p-6 text-center hover:bg-white/10 transition">
              <div className="text-4xl mb-3">📱</div>
              <h5 className="font-bold text-white mb-1">iPhone/iPad</h5>
              <p className="text-slate-400 text-xs mb-3">App Store</p>
              <span className="inline-block bg-slate-700 text-slate-300 text-xs px-3 py-1 rounded-full">iOS 14+</span>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-xl p-6 text-center hover:bg-white/10 transition">
              <div className="text-4xl mb-3">🤖</div>
              <h5 className="font-bold text-white mb-1">Android</h5>
              <p className="text-slate-400 text-xs mb-3">Play Store</p>
              <span className="inline-block bg-slate-700 text-slate-300 text-xs px-3 py-1 rounded-full">Android 8+</span>
            </div>
          </div>

          {/* Security Warning - VERY IMPORTANT */}
          <div className="bg-red-500/10 border-2 border-red-500/30 rounded-2xl p-6">
            <div className="flex items-start gap-3">
              <AlertCircle size={24} className="text-red-400 mt-0.5 shrink-0" />
              <div>
                <h5 className="font-bold text-red-300 text-lg mb-2">⚠️ CRITICAL: Save Your Recovery Phrase!</h5>
                <p className="text-red-200/80 text-sm mb-3 leading-relaxed">
                  During setup, Phantom will show you <strong>12 random words</strong>. This is called a "Recovery Phrase" or "Seed Phrase".
                </p>
                <div className="bg-black/30 rounded-lg p-4 mb-3">
                  <p className="text-white font-mono text-xs">
                    Example: <span className="text-emerald-400">apple banana cherry dance eagle...</span>
                  </p>
                </div>
                <ul className="space-y-2 text-red-200/70 text-sm">
                  <li className="flex items-start gap-2">
                    <CheckCircle size={16} className="text-emerald-400 mt-0.5 shrink-0" />
                    <span><strong>DO:</strong> Write it on paper and store in a safe place</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <XCircle size={16} className="text-red-400 mt-0.5 shrink-0" />
                    <span><strong>DON'T:</strong> Take a screenshot or save digitally</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <XCircle size={16} className="text-red-400 mt-0.5 shrink-0" />
                    <span><strong>DON'T:</strong> Share with ANYONE (even support staff)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <AlertCircle size={16} className="text-amber-400 mt-0.5 shrink-0" />
                    <span><strong>IMPORTANT:</strong> If you lose this, you lose ALL your money forever!</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Setup Walkthrough */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <h4 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <CheckCircle size={20} className="text-emerald-400" />
              What Happens After Download?
            </h4>
            <div className="space-y-3">
              <div className="flex items-start gap-3 text-sm">
                <span className="text-purple-400 font-bold">1.</span>
                <span className="text-slate-300">Phantom opens and asks "Create new wallet" or "Import existing" → Choose <strong className="text-white">Create New</strong></span>
              </div>
              <div className="flex items-start gap-3 text-sm">
                <span className="text-purple-400 font-bold">2.</span>
                <span className="text-slate-300">Set a password (like any app password - easy to remember)</span>
              </div>
              <div className="flex items-start gap-3 text-sm">
                <span className="text-purple-400 font-bold">3.</span>
                <span className="text-slate-300">Phantom shows your <strong className="text-amber-400">12 recovery words</strong> → Write them down!</span>
              </div>
              <div className="flex items-start gap-3 text-sm">
                <span className="text-purple-400 font-bold">4.</span>
                <span className="text-slate-300">Confirm you wrote them by selecting words in order</span>
              </div>
              <div className="flex items-start gap-3 text-sm">
                <span className="text-purple-400 font-bold">5.</span>
                <span className="text-slate-300">Done! ✅ You now have a Solana wallet</span>
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 2,
      title: "Get SOL Tokens",
      subtitle: "Buy cryptocurrency (like buying foreign currency)",
      icon: Coins,
      color: "from-emerald-500 to-teal-600",
      content: (
        <div className="space-y-6">
          {/* What is SOL */}
          <div className="bg-blue-500/10 border border-blue-500/20 rounded-2xl p-6">
            <div className="flex items-start gap-3">
              <Info size={20} className="text-blue-400 mt-0.5 shrink-0" />
              <div>
                <h4 className="text-lg font-bold text-white mb-2">💡 What is SOL?</h4>
                <p className="text-slate-300 text-sm mb-3 leading-relaxed">
                  SOL is the currency of the Solana blockchain (like USD is currency of America). You need SOL to buy WRC tokens.
                </p>
                <div className="bg-black/30 rounded-lg p-3 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Current SOL Price:</span>
                    <span className="text-white font-bold">~$180 USD</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Minimum to buy WRC:</span>
                    <span className="text-emerald-400 font-bold">0.1 SOL (~$18)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* How to Buy SOL */}
          <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-6">
            <h4 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Coins size={20} className="text-emerald-400" />
              Step-by-Step: Buy SOL with Cash/Card
            </h4>
            
            <div className="space-y-4 mb-6">
              <div className="bg-black/30 border border-white/10 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center text-black font-bold text-sm shrink-0">1</div>
                  <div className="flex-1">
                    <h5 className="text-white font-bold text-sm mb-1">Create Account on Exchange</h5>
                    <p className="text-slate-400 text-xs mb-2">Pick one exchange below (they're like crypto banks)</p>
                    <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-2">
                      <p className="text-blue-300 text-xs">💡 <strong>Binance</strong> is most popular for beginners (easy to use)</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-black/30 border border-white/10 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center text-black font-bold text-sm shrink-0">2</div>
                  <div className="flex-1">
                    <h5 className="text-white font-bold text-sm mb-1">Verify Your Identity (KYC)</h5>
                    <p className="text-slate-400 text-xs mb-2">Upload ID card/passport (required by law - takes 10 minutes)</p>
                  </div>
                </div>
              </div>

              <div className="bg-black/30 border border-white/10 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center text-black font-bold text-sm shrink-0">3</div>
                  <div className="flex-1">
                    <h5 className="text-white font-bold text-sm mb-1">Deposit Money</h5>
                    <p className="text-slate-400 text-xs mb-2">Bank transfer or credit card</p>
                    <div className="flex gap-2 mt-2">
                      <span className="bg-white/5 text-xs px-2 py-1 rounded text-slate-300">💳 Visa/Mastercard</span>
                      <span className="bg-white/5 text-xs px-2 py-1 rounded text-slate-300">🏦 Bank Transfer</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-black/30 border border-white/10 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center text-black font-bold text-sm shrink-0">4</div>
                  <div className="flex-1">
                    <h5 className="text-white font-bold text-sm mb-1">Buy SOL</h5>
                    <p className="text-slate-400 text-xs mb-2">Search for "SOL" → Click "Buy" → Enter amount</p>
                    <div className="bg-black/30 rounded p-2 mt-2">
                      <p className="text-xs text-slate-400 mb-1">Example:</p>
                      <p className="text-white text-sm font-mono">Buy 1 SOL = ~$180 USD</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <h5 className="text-white font-bold mb-3">Popular Exchanges:</h5>
            <div className="grid grid-cols-2 gap-3">
              {[
                { name: 'Binance', logo: '🟡', url: 'https://binance.com', note: 'Most Popular' },
                { name: 'Coinbase', logo: '🔵', url: 'https://coinbase.com', note: 'Easiest UI' },
                { name: 'Kraken', logo: '🟣', url: 'https://kraken.com', note: 'Low Fees' },
                { name: 'OKX', logo: '⚫', url: 'https://okx.com', note: 'Fast KYC' }
              ].map((exchange) => (
                <a 
                  key={exchange.name}
                  href={exchange.url}
                  target="_blank"
                  rel="noreferrer"
                  className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl p-4 transition group"
                >
                  <div className="flex items-center gap-3 mb-2">
                    <div className="text-2xl">{exchange.logo}</div>
                    <div>
                      <p className="text-white font-bold text-sm">{exchange.name}</p>
                      <p className="text-slate-400 text-xs">{exchange.note}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-emerald-400 text-xs">
                    <span>Visit Site</span>
                    <ExternalLink size={10} />
                  </div>
                </a>
              ))}
            </div>
          </div>

          {/* Transfer to Phantom */}
          <div className="bg-purple-500/10 border border-purple-500/20 rounded-2xl p-6">
            <h4 className="text-lg font-bold text-white mb-4">📤 Send SOL to Your Phantom Wallet</h4>
            
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-4 mb-4">
              <div className="flex items-start gap-2">
                <AlertCircle size={18} className="text-amber-400 mt-0.5 shrink-0" />
                <p className="text-amber-200/80 text-sm">
                  <strong>Important:</strong> After buying SOL on exchange, it stays THERE. You must withdraw it to Phantom!
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="bg-black/30 border border-white/10 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 bg-purple-500 rounded-full flex items-center justify-center text-white font-bold text-xs shrink-0">A</div>
                  <div className="flex-1">
                    <h5 className="text-white font-bold text-sm mb-1">Get Your Phantom Address</h5>
                    <ol className="text-slate-400 text-xs space-y-1 ml-4 list-decimal">
                      <li>Open Phantom app/extension</li>
                      <li>Click on your wallet name at top</li>
                      <li>You'll see something like: <span className="text-white font-mono">7xKX...8yWq</span></li>
                      <li>Click <strong className="text-emerald-400">"Copy Address"</strong> button</li>
                    </ol>
                    <div className="mt-3 bg-black/40 rounded p-2 border border-purple-500/20">
                      <p className="text-xs text-slate-400 mb-1">Your address looks like:</p>
                      <p className="text-purple-300 font-mono text-xs break-all">7xKXtg2CW9QqVnk28utVb5KTgxceV2mWe8yWqaVKKx9R</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-black/30 border border-white/10 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 bg-purple-500 rounded-full flex items-center justify-center text-white font-bold text-xs shrink-0">B</div>
                  <div className="flex-1">
                    <h5 className="text-white font-bold text-sm mb-1">Withdraw from Exchange</h5>
                    <ol className="text-slate-400 text-xs space-y-1 ml-4 list-decimal">
                      <li>Go to exchange website → <strong className="text-white">Wallet</strong> section</li>
                      <li>Find SOL → Click <strong className="text-emerald-400">"Withdraw"</strong></li>
                      <li>Paste your Phantom address</li>
                      <li>Select network: <strong className="text-amber-400">Solana</strong> (NOT SPL, NOT other chains!)</li>
                      <li>Enter amount (leave 0.01 SOL for network fees)</li>
                      <li>Confirm withdrawal</li>
                    </ol>
                  </div>
                </div>
              </div>

              <div className="bg-black/30 border border-white/10 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 bg-emerald-500 rounded-full flex items-center justify-center text-white font-bold text-xs shrink-0">✓</div>
                  <div className="flex-1">
                    <h5 className="text-white font-bold text-sm mb-1">Wait 1-5 Minutes</h5>
                    <p className="text-slate-400 text-xs">Check Phantom - your SOL will appear! 🎉</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Flow Diagram */}
          <div className="bg-black/30 border border-white/10 rounded-2xl p-6">
            <h4 className="text-white font-bold mb-6 text-center">📊 The Complete Flow</h4>
            <div className="flex flex-col md:flex-row items-center justify-center gap-3">
              <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center w-full md:w-32">
                <div className="text-3xl mb-2">💵</div>
                <p className="text-white font-bold text-xs">Your Money</p>
                <p className="text-slate-400 text-[10px]">Cash/Card</p>
              </div>
              <ArrowRight size={20} className="text-emerald-400 rotate-90 md:rotate-0" />
              <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center w-full md:w-32">
                <div className="text-3xl mb-2">🏦</div>
                <p className="text-white font-bold text-xs">Exchange</p>
                <p className="text-slate-400 text-[10px]">Buy SOL</p>
              </div>
              <ArrowRight size={20} className="text-emerald-400 rotate-90 md:rotate-0" />
              <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center w-full md:w-32">
                <div className="text-3xl mb-2">📤</div>
                <p className="text-white font-bold text-xs">Withdraw</p>
                <p className="text-slate-400 text-[10px]">To Phantom</p>
              </div>
              <ArrowRight size={20} className="text-emerald-400 rotate-90 md:rotate-0" />
              <div className="bg-emerald-500/20 border border-emerald-500/30 rounded-xl p-4 text-center w-full md:w-32">
                <div className="text-3xl mb-2">👻</div>
                <p className="text-white font-bold text-xs">Your Wallet</p>
                <p className="text-emerald-400 text-[10px]">SOL Ready!</p>
              </div>
            </div>
          </div>

          {/* Common Mistakes */}
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4">
            <h5 className="text-red-300 font-bold text-sm mb-3 flex items-center gap-2">
              <XCircle size={18} />
              ⚠️ Common Mistakes to Avoid
            </h5>
            <ul className="space-y-2 text-sm">
              <li className="flex items-start gap-2">
                <XCircle size={14} className="text-red-400 mt-0.5 shrink-0" />
                <span className="text-red-200/70">Selecting wrong network (BSC, ETH) - <strong className="text-red-300">You'll lose your money!</strong></span>
              </li>
              <li className="flex items-start gap-2">
                <XCircle size={14} className="text-red-400 mt-0.5 shrink-0" />
                <span className="text-red-200/70">Typo in wallet address - Always copy/paste, never type manually</span>
              </li>
              <li className="flex items-start gap-2">
                <XCircle size={14} className="text-red-400 mt-0.5 shrink-0" />
                <span className="text-red-200/70">Withdrawing all SOL - Keep 0.01 SOL for transaction fees</span>
              </li>
            </ul>
          </div>
        </div>
      )
    },
    {
      id: 3,
      title: "Connect Wallet",
      subtitle: "Like logging in with Facebook, but for crypto",
      icon: Fingerprint,
      color: "from-blue-500 to-cyan-600",
      content: (
        <div className="space-y-6">
          {/* What is Connecting */}
          <div className="bg-blue-500/10 border border-blue-500/20 rounded-2xl p-6">
            <div className="flex items-start gap-3">
              <Info size={20} className="text-blue-400 mt-0.5 shrink-0" />
              <div>
                <h4 className="text-lg font-bold text-white mb-2">💡 What Does "Connect Wallet" Mean?</h4>
                <p className="text-slate-300 text-sm mb-3 leading-relaxed">
                  Think of it like <strong className="text-white">"Login with Google"</strong> - you're just proving this wallet belongs to you. The website can see your wallet address and balances, but <strong className="text-emerald-400">CANNOT touch your money</strong>.
                </p>
                <div className="bg-black/30 rounded-lg p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <Check size={16} className="text-emerald-400" />
                    <span className="text-emerald-300 text-xs font-bold">What we CAN see:</span>
                  </div>
                  <ul className="text-slate-400 text-xs space-y-1 ml-6">
                    <li>• Your wallet address (like your account number)</li>
                    <li>• Your SOL and WRC balance</li>
                    <li>• Your transaction history</li>
                  </ul>
                  <div className="flex items-center gap-2 mt-3 mb-2">
                    <XCircle size={16} className="text-red-400" />
                    <span className="text-red-300 text-xs font-bold">What we CANNOT do:</span>
                  </div>
                  <ul className="text-slate-400 text-xs space-y-1 ml-6">
                    <li>• Take your money without asking</li>
                    <li>• See your recovery phrase</li>
                    <li>• Make transactions for you</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Step by Step */}
          <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-2xl p-6">
            <h4 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Fingerprint size={20} className="text-cyan-400" />
              Step-by-Step Connection Guide
            </h4>
            <div className="space-y-4">
              <div className="bg-black/30 border border-white/10 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-cyan-500 rounded-full flex items-center justify-center text-black font-bold text-sm shrink-0">1</div>
                  <div className="flex-1">
                    <h5 className="text-white font-bold text-sm mb-1">Open WRC Dashboard</h5>
                    <p className="text-slate-400 text-xs mb-2">Go to our presale website (this site!)</p>
                    <div className="bg-blue-500/10 border border-blue-500/20 rounded p-2 mt-2">
                      <p className="text-blue-300 text-xs">💡 Look for the <strong>"Connect Wallet"</strong> button at the top right</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-black/30 border border-white/10 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-cyan-500 rounded-full flex items-center justify-center text-black font-bold text-sm shrink-0">2</div>
                  <div className="flex-1">
                    <h5 className="text-white font-bold text-sm mb-1">Click "Connect Wallet" Button</h5>
                    <p className="text-slate-400 text-xs mb-2">It's usually at the top of the page</p>
                    <div className="bg-black/40 rounded p-3 mt-2 border border-cyan-500/20">
                      <div className="text-center">
                        <div className="inline-block bg-gradient-to-r from-purple-500 to-pink-600 px-4 py-2 rounded-lg text-white font-bold text-sm">
                          👻 Connect Wallet
                        </div>
                        <p className="text-slate-400 text-xs mt-2">← Click this button</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-black/30 border border-white/10 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-cyan-500 rounded-full flex items-center justify-center text-black font-bold text-sm shrink-0">3</div>
                  <div className="flex-1">
                    <h5 className="text-white font-bold text-sm mb-1">Phantom Will Pop Up</h5>
                    <p className="text-slate-400 text-xs mb-3">A window will appear asking permission</p>
                    <div className="bg-purple-500/10 border border-purple-500/20 rounded-lg p-3">
                      <div className="text-center mb-2">
                        <div className="text-2xl">👻</div>
                        <p className="text-white font-bold text-sm mt-1">Phantom</p>
                      </div>
                      <div className="bg-black/40 rounded p-2 text-xs text-slate-300 space-y-1">
                        <p>"WRC wants to connect to your wallet"</p>
                        <div className="flex gap-2 mt-2">
                          <button className="flex-1 bg-white/5 py-1 rounded text-slate-400">Cancel</button>
                          <button className="flex-1 bg-purple-500 py-1 rounded text-white font-bold">Connect ✓</button>
                        </div>
                      </div>
                      <p className="text-purple-300 text-xs mt-2 text-center">Click <strong>"Connect"</strong> button</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-black/30 border border-white/10 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0">✓</div>
                  <div className="flex-1">
                    <h5 className="text-white font-bold text-sm mb-1">Connected! 🎉</h5>
                    <p className="text-slate-400 text-xs mb-2">You'll see your wallet address on screen</p>
                    <div className="bg-emerald-500/10 border border-emerald-500/20 rounded p-2">
                      <p className="text-emerald-300 text-xs text-center">
                        <span className="font-mono">7xKX...8yWq</span> • <span className="text-white font-bold">1.5 SOL</span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Security Explanation */}
          <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <Shield size={20} className="text-green-400 mt-0.5 shrink-0" />
              <div>
                <h5 className="font-bold text-green-300 text-sm mb-2">🔒 Is This Safe?</h5>
                <p className="text-green-200/70 text-xs mb-3 leading-relaxed">
                  <strong>YES!</strong> Connecting your wallet is like showing your ID at a store - they can see who you are, but they can't take money from your bank account.
                </p>
                <div className="bg-black/30 rounded-lg p-3 space-y-2">
                  <div className="flex items-start gap-2">
                    <Check size={14} className="text-green-400 mt-0.5 shrink-0" />
                    <p className="text-slate-300 text-xs">Connection = Read-only access (like viewing bank statement)</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <Check size={14} className="text-green-400 mt-0.5 shrink-0" />
                    <p className="text-slate-300 text-xs">Every transaction needs YOUR approval in Phantom</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <Check size={14} className="text-green-400 mt-0.5 shrink-0" />
                    <p className="text-slate-300 text-xs">You can disconnect anytime (Settings → Connected Sites)</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Troubleshooting */}
          <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4">
            <h5 className="text-amber-300 font-bold text-sm mb-3 flex items-center gap-2">
              <AlertCircle size={18} />
              Popup Not Appearing? Try This:
            </h5>
            <ul className="space-y-2 text-xs">
              <li className="flex items-start gap-2">
                <span className="text-amber-400 font-bold shrink-0">1.</span>
                <span className="text-amber-200/80">Make sure Phantom is installed and unlocked</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-amber-400 font-bold shrink-0">2.</span>
                <span className="text-amber-200/80">Check for popup blocker - allow popups from this site</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-amber-400 font-bold shrink-0">3.</span>
                <span className="text-amber-200/80">Try refreshing the page and clicking "Connect" again</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-amber-400 font-bold shrink-0">4.</span>
                <span className="text-amber-200/80">On mobile: Open site INSIDE Phantom browser (tap 🌐 icon in Phantom)</span>
              </li>
            </ul>
          </div>
        </div>
      )
    },
    {
      id: 4,
      title: "Buy WRC Tokens",
      subtitle: "Like online shopping, but with crypto",
      icon: Zap,
      color: "from-amber-500 to-orange-600",
      content: (
        <div className="space-y-6">
          {/* What Are You Buying */}
          <div className="bg-blue-500/10 border border-blue-500/20 rounded-2xl p-6">
            <div className="flex items-start gap-3">
              <Info size={20} className="text-blue-400 mt-0.5 shrink-0" />
              <div>
                <h4 className="text-lg font-bold text-white mb-2">💡 Understanding the Purchase</h4>
                <p className="text-slate-300 text-sm mb-3 leading-relaxed">
                  You're <strong className="text-white">exchanging SOL for WRC tokens</strong>. Think of it like buying foreign currency - you trade your dollars for euros.
                </p>
                <div className="bg-black/30 rounded-lg p-3 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400 text-sm">Exchange Rate:</span>
                    <span className="text-white font-bold">1 SOL = 2,000 WRC</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400 text-sm">Presale Bonus:</span>
                    <span className="text-emerald-400 font-bold">+5% Free!</span>
                  </div>
                  <div className="border-t border-white/10 pt-2 mt-2">
                    <p className="text-xs text-slate-400 mb-1">Example calculation:</p>
                    <p className="text-white text-sm">1 SOL = 2,000 WRC + 100 bonus = <strong className="text-emerald-400">2,100 WRC</strong></p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Step by Step Purchase */}
          <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-6">
            <h4 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Zap size={20} className="text-amber-400" />
              Step-by-Step: Making Your First Purchase
            </h4>
            
            <div className="space-y-4">
              <div className="bg-black/30 border border-white/10 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-amber-500 rounded-full flex items-center justify-center text-black font-bold text-sm shrink-0">1</div>
                  <div className="flex-1">
                    <h5 className="text-white font-bold text-sm mb-1">Enter Amount of SOL</h5>
                    <p className="text-slate-400 text-xs mb-3">Type how much SOL you want to spend (minimum 0.1 SOL = ~$18)</p>
                    <div className="bg-black/40 rounded-lg p-3 border border-amber-500/20">
                      <div className="flex items-center gap-2 mb-2">
                        <input type="text" value="1.0" readOnly className="bg-transparent text-white font-mono text-lg w-20" />
                        <span className="text-slate-400">SOL</span>
                      </div>
                      <div className="text-emerald-400 text-sm">
                        = <strong>2,100 WRC</strong> <span className="text-xs text-slate-400">(including 5% bonus)</span>
                      </div>
                    </div>
                    <div className="mt-3 bg-blue-500/10 border border-blue-500/20 rounded p-2">
                      <p className="text-blue-300 text-xs">💡 The calculator updates in real-time as you type!</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-black/30 border border-white/10 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-amber-500 rounded-full flex items-center justify-center text-black font-bold text-sm shrink-0">2</div>
                  <div className="flex-1">
                    <h5 className="text-white font-bold text-sm mb-1">Add Referral Code (Optional)</h5>
                    <p className="text-slate-400 text-xs mb-2">If a friend invited you, enter their code here</p>
                    <div className="bg-black/40 rounded-lg p-2 border border-white/10">
                      <input type="text" placeholder="Enter code (e.g. ABC123)" readOnly className="bg-transparent text-slate-400 text-sm w-full" />
                    </div>
                    <p className="text-slate-500 text-xs mt-2">No code? Skip this step!</p>
                  </div>
                </div>
              </div>

              <div className="bg-black/30 border border-white/10 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-amber-500 rounded-full flex items-center justify-center text-black font-bold text-sm shrink-0">3</div>
                  <div className="flex-1">
                    <h5 className="text-white font-bold text-sm mb-1">Review Your Order</h5>
                    <p className="text-slate-400 text-xs mb-3">Check the details before buying</p>
                    <div className="bg-black/40 rounded-lg p-3 space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-400">You pay:</span>
                        <span className="text-white font-bold">1.0 SOL</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">You receive:</span>
                        <span className="text-emerald-400 font-bold">2,100 WRC</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-500">Network fee:</span>
                        <span className="text-slate-400">~0.00001 SOL ($0.002)</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-black/30 border border-white/10 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-amber-500 rounded-full flex items-center justify-center text-black font-bold text-sm shrink-0">4</div>
                  <div className="flex-1">
                    <h5 className="text-white font-bold text-sm mb-1">Click "Buy WRC" Button</h5>
                    <p className="text-slate-400 text-xs mb-3">The big green button at the bottom</p>
                    <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-3 text-center">
                      <div className="inline-block bg-gradient-to-r from-emerald-500 to-teal-500 px-6 py-2 rounded-lg text-black font-bold text-sm">
                        ⚡ Buy WRC Now
                      </div>
                      <p className="text-slate-400 text-xs mt-2">← Click this</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-black/30 border border-white/10 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0">5</div>
                  <div className="flex-1">
                    <h5 className="text-white font-bold text-sm mb-1">Approve in Phantom Wallet</h5>
                    <p className="text-slate-400 text-xs mb-3">Phantom will pop up asking to confirm the transaction</p>
                    <div className="bg-purple-500/10 border border-purple-500/20 rounded-lg p-3">
                      <div className="text-center mb-2">
                        <div className="text-2xl mb-1">👻</div>
                        <p className="text-white font-bold text-sm">Transaction Preview</p>
                      </div>
                      <div className="bg-black/40 rounded p-3 text-xs space-y-2">
                        <div className="flex justify-between">
                          <span className="text-slate-400">To:</span>
                          <span className="text-white font-mono">WRC Project</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Amount:</span>
                          <span className="text-white font-bold">1.0 SOL</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Fee:</span>
                          <span className="text-slate-400">0.00001 SOL</span>
                        </div>
                        <div className="flex gap-2 mt-3">
                          <button className="flex-1 bg-white/5 py-1.5 rounded text-slate-400 text-xs">Reject</button>
                          <button className="flex-1 bg-purple-500 py-1.5 rounded text-white font-bold text-xs">Approve ✓</button>
                        </div>
                      </div>
                      <p className="text-purple-300 text-xs mt-2 text-center">Click <strong>"Approve"</strong> to complete purchase</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0">✓</div>
                  <div className="flex-1">
                    <h5 className="text-white font-bold text-sm mb-1">Success! 🎉</h5>
                    <p className="text-emerald-300 text-xs mb-3">Transaction confirmed on blockchain - WRC tokens added to your account</p>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-black/30 rounded-lg p-3 text-center">
                        <p className="text-slate-400 text-xs mb-1">You Spent</p>
                        <p className="text-white font-bold">1.0 SOL</p>
                        <p className="text-slate-500 text-xs">~$180</p>
                      </div>
                      <div className="bg-black/30 rounded-lg p-3 text-center">
                        <p className="text-slate-400 text-xs mb-1">You Got</p>
                        <p className="text-emerald-400 font-bold">2,100 WRC</p>
                        <p className="text-emerald-500 text-xs">+5% bonus!</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* What is Gas Fee */}
          <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4">
            <h5 className="text-amber-300 font-bold text-sm mb-2">🤔 What is "Network Fee" (Gas)?</h5>
            <p className="text-amber-200/80 text-xs leading-relaxed">
              It's a tiny fee (like $0.002) paid to Solana network validators for processing your transaction. This is NOT paid to us - it goes to the blockchain itself. Solana has one of the <strong className="text-white">lowest fees</strong> in crypto!
            </p>
          </div>

          {/* What If Transaction Fails */}
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4">
            <h5 className="text-red-300 font-bold text-sm mb-3 flex items-center gap-2">
              <XCircle size={18} />
              What If Transaction Fails?
            </h5>
            <div className="space-y-2 text-xs">
              <div className="flex items-start gap-2">
                <Check size={14} className="text-green-400 mt-0.5 shrink-0" />
                <p className="text-slate-300"><strong className="text-white">Your SOL is safe</strong> - it never leaves your wallet if transaction fails</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-amber-400 shrink-0">•</span>
                <p className="text-slate-300">Common reasons: insufficient balance, network congestion, rejected in Phantom</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-amber-400 shrink-0">•</span>
                <p className="text-slate-300">Solution: Check you have enough SOL (amount + 0.01 for fees), refresh page, try again</p>
              </div>
            </div>
          </div>

          {/* CTA */}
          <button
            onClick={onNavigateToBuy}
            className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-black font-bold py-4 rounded-xl transition flex items-center justify-center gap-2 text-lg shadow-[0_0_30px_rgba(16,185,129,0.3)]"
          >
            <Zap size={20} />
            Go to Buy WRC
            <ArrowRight size={20} />
          </button>
        </div>
      )
    },
    {
      id: 5,
      title: "Verify on Blockchain",
      subtitle: "Like checking your bank statement, but for crypto",
      icon: FileText,
      color: "from-cyan-500 to-blue-600",
      content: (
        <div className="space-y-6">
          {/* What is Blockchain */}
          <div className="bg-blue-500/10 border border-blue-500/20 rounded-2xl p-6">
            <div className="flex items-start gap-3">
              <Info size={20} className="text-blue-400 mt-0.5 shrink-0" />
              <div>
                <h4 className="text-lg font-bold text-white mb-2">💡 What is Blockchain Verification?</h4>
                <p className="text-slate-300 text-sm mb-3 leading-relaxed">
                  Every crypto transaction is recorded on a <strong className="text-white">public ledger</strong> (like a digital notebook everyone can read but nobody can erase). You can check your transaction to verify it really happened!
                </p>
                <div className="bg-black/30 rounded-lg p-3 space-y-2">
                  <div className="flex items-start gap-2">
                    <Check size={14} className="text-emerald-400 mt-0.5 shrink-0" />
                    <p className="text-slate-300 text-xs">Permanent record (can't be deleted or changed)</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <Check size={14} className="text-emerald-400 mt-0.5 shrink-0" />
                    <p className="text-slate-300 text-xs">Public (anyone can verify your transaction exists)</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <Check size={14} className="text-emerald-400 mt-0.5 shrink-0" />
                    <p className="text-slate-300 text-xs">Transparent (shows exact amounts, timestamps, addresses)</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* What is Solscan */}
          <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-2xl p-6">
            <h4 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
              <FileText size={20} className="text-cyan-400" />
              What is Solscan?
            </h4>
            <p className="text-slate-300 text-sm mb-4 leading-relaxed">
              <strong className="text-white">Solscan</strong> is like Google for Solana blockchain - it lets you search and view any transaction. Think of it as your <span className="text-cyan-400">"digital receipt viewer"</span>.
            </p>

            <div className="bg-black/30 border border-white/10 rounded-xl p-4 mb-4">
              <h5 className="text-white font-bold text-sm mb-3">Your Transaction Hash (Receipt Number)</h5>
              <p className="text-slate-400 text-xs mb-2">Every transaction gets a unique ID - like a tracking number for packages:</p>
              <div className="bg-black/50 rounded-lg p-3 border border-cyan-500/20">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-slate-400 text-xs">Transaction Hash:</span>
                  <span className="text-emerald-400 text-xs font-bold">✓ Confirmed</span>
                </div>
                <div className="font-mono text-xs text-cyan-300 bg-black/50 rounded p-2 break-all">
                  5Uj2kZhG7vWq3xY7vWq3xY7vWq3xY7vWq3xY7vWq3xY7vWq
                </div>
                <p className="text-slate-500 text-xs mt-2">↑ This is your proof of purchase</p>
              </div>
            </div>

            <a 
              href="https://solscan.io" 
              target="_blank" 
              rel="noreferrer"
              className="inline-flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-black font-bold px-6 py-3 rounded-xl transition shadow-[0_0_20px_rgba(6,182,212,0.3)]"
            >
              <Globe size={18} />
              Open Solscan Explorer
              <ExternalLink size={14} />
            </a>
          </div>

          {/* How to Check */}
          <div className="bg-purple-500/10 border border-purple-500/20 rounded-2xl p-6">
            <h4 className="text-lg font-bold text-white mb-4">🔍 How to Check Your Transaction</h4>
            <div className="space-y-3">
              <div className="bg-black/30 border border-white/10 rounded-xl p-3">
                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 bg-purple-500 rounded-full flex items-center justify-center text-white font-bold text-xs shrink-0">1</div>
                  <div className="flex-1">
                    <h5 className="text-white font-bold text-sm mb-1">Copy Transaction Hash</h5>
                    <p className="text-slate-400 text-xs">After buying WRC, you'll see a "View on Solscan" button - click it</p>
                  </div>
                </div>
              </div>

              <div className="bg-black/30 border border-white/10 rounded-xl p-3">
                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 bg-purple-500 rounded-full flex items-center justify-center text-white font-bold text-xs shrink-0">2</div>
                  <div className="flex-1">
                    <h5 className="text-white font-bold text-sm mb-1">Opens Solscan Website</h5>
                    <p className="text-slate-400 text-xs">Solscan.io will open and show your transaction details automatically</p>
                  </div>
                </div>
              </div>

              <div className="bg-black/30 border border-white/10 rounded-xl p-3">
                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 bg-emerald-500 rounded-full flex items-center justify-center text-white font-bold text-xs shrink-0">✓</div>
                  <div className="flex-1">
                    <h5 className="text-white font-bold text-sm mb-1">Read Transaction Details</h5>
                    <p className="text-slate-400 text-xs">See all the information about your purchase</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* What You'll See on Solscan */}
          <div className="bg-black/30 border border-white/10 rounded-2xl p-6">
            <h4 className="text-white font-bold mb-4 text-center">📋 What Information You'll See</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white/5 border border-white/10 rounded-xl p-4">
                <h5 className="font-bold text-white text-sm mb-3 flex items-center gap-2">
                  <Check size={16} className="text-emerald-400" />
                  Transaction Details
                </h5>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Status:</span>
                    <span className="text-emerald-400 font-bold">✓ Success</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Amount:</span>
                    <span className="text-white">1.0 SOL</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Fee:</span>
                    <span className="text-slate-300">0.00001 SOL</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Time:</span>
                    <span className="text-slate-300">2 mins ago</span>
                  </div>
                </div>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-xl p-4">
                <h5 className="font-bold text-white text-sm mb-3 flex items-center gap-2">
                  <Globe size={16} className="text-cyan-400" />
                  Addresses
                </h5>
                <div className="space-y-2 text-xs">
                  <div>
                    <p className="text-slate-400 mb-1">From (You):</p>
                    <p className="text-cyan-300 font-mono bg-black/30 p-1 rounded text-[10px] break-all">7xKX...8yWq</p>
                  </div>
                  <div>
                    <p className="text-slate-400 mb-1">To (WRC Project):</p>
                    <p className="text-purple-300 font-mono bg-black/30 p-1 rounded text-[10px] break-all">9bYt...3mLk</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-3">
              <p className="text-emerald-300 text-xs text-center">
                <strong>Green checkmark ✓</strong> means your transaction is confirmed and permanent!
              </p>
            </div>
          </div>

          {/* Solana Speed */}
          <div className="bg-gradient-to-r from-purple-500/10 to-cyan-500/10 border border-purple-500/20 rounded-xl p-4">
            <h5 className="text-white font-bold text-sm mb-3">⚡ Why is Solana So Fast?</h5>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-center">
              <div className="bg-black/30 rounded-lg p-3">
                <p className="text-purple-400 font-bold text-lg">~400ms</p>
                <p className="text-slate-400 text-xs">Transaction Time</p>
              </div>
              <div className="bg-black/30 rounded-lg p-3">
                <p className="text-cyan-400 font-bold text-lg">12 sec</p>
                <p className="text-slate-400 text-xs">Full Finality</p>
              </div>
              <div className="bg-black/30 rounded-lg p-3">
                <p className="text-emerald-400 font-bold text-lg">$0.0001</p>
                <p className="text-slate-400 text-xs">Network Fee</p>
              </div>
              <div className="bg-black/30 rounded-lg p-3">
                <p className="text-amber-400 font-bold text-lg">Instant</p>
                <p className="text-slate-400 text-xs">WRC Credited</p>
              </div>
            </div>
            <p className="text-slate-400 text-xs mt-3 text-center">
              Compare: Bitcoin takes ~10 minutes, Ethereum ~1-2 minutes. Solana is like instant messaging!
            </p>
          </div>

          {/* Why Verify */}
          <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4">
            <h5 className="text-blue-300 font-bold text-sm mb-2">❓ Why Should I Verify?</h5>
            <ul className="space-y-2 text-xs">
              <li className="flex items-start gap-2">
                <Check size={14} className="text-emerald-400 mt-0.5 shrink-0" />
                <span className="text-slate-300"><strong className="text-white">Proof of purchase:</strong> Permanent record that can't be disputed</span>
              </li>
              <li className="flex items-start gap-2">
                <Check size={14} className="text-emerald-400 mt-0.5 shrink-0" />
                <span className="text-slate-300"><strong className="text-white">Transparency:</strong> See exactly where your money went</span>
              </li>
              <li className="flex items-start gap-2">
                <Check size={14} className="text-emerald-400 mt-0.5 shrink-0" />
                <span className="text-slate-300"><strong className="text-white">Trust:</strong> Independent verification (not just trusting us)</span>
              </li>
              <li className="flex items-start gap-2">
                <Check size={14} className="text-emerald-400 mt-0.5 shrink-0" />
                <span className="text-slate-300"><strong className="text-white">Tax records:</strong> Keep transaction hash for accounting</span>
              </li>
            </ul>
          </div>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border border-emerald-500/20 rounded-2xl p-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-emerald-500/20 rounded-2xl flex items-center justify-center">
            <HelpCircle size={28} className="text-emerald-400" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">How to Buy WRC</h2>
            <p className="text-slate-400 text-sm">Complete step-by-step guide for first-time buyers</p>
          </div>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="flex overflow-x-auto gap-2 pb-2 scrollbar-hide">
        {steps.map((step) => (
          <button
            key={step.id}
            onClick={() => setActiveStep(step.id)}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl border whitespace-nowrap transition-all ${
              activeStep === step.id 
                ? `bg-gradient-to-r ${step.color} border-transparent text-white shadow-lg` 
                : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10 hover:text-white'
            }`}
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
              activeStep === step.id ? 'bg-white/20' : 'bg-white/5'
            }`}>
              {activeStep > step.id ? (
                <CheckCircle size={16} className="text-emerald-400" />
              ) : (
                <span className="font-bold text-sm">{step.id}</span>
              )}
            </div>
            <span className="font-medium text-sm">{step.title}</span>
          </button>
        ))}
      </div>

      {/* Active Step Content */}
      <div className="bg-[#0a1512] border border-white/10 rounded-2xl overflow-hidden">
        {steps.map((step) => (
          step.id === activeStep && (
            <div key={step.id}>
              {/* Step Header */}
              <div className={`bg-gradient-to-r ${step.color} p-6`}>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                    <step.icon size={24} className="text-white" />
                  </div>
                  <div>
                    <p className="text-white/70 text-sm">Step {step.id} of {steps.length}</p>
                    <h3 className="text-xl font-bold text-white">{step.title}</h3>
                    <p className="text-white/70 text-sm">{step.subtitle}</p>
                  </div>
                </div>
              </div>
              
              {/* Step Content */}
              <div className="p-6">
                {step.content}
              </div>
              
              {/* Navigation */}
              <div className="flex justify-between items-center p-6 border-t border-white/5">
                <button
                  onClick={() => setActiveStep(Math.max(1, activeStep - 1))}
                  disabled={activeStep === 1}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition ${
                    activeStep === 1 
                      ? 'text-slate-600 cursor-not-allowed' 
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <ArrowRight size={16} className="rotate-180" />
                  Previous
                </button>
                
                <div className="flex gap-1">
                  {steps.map((s) => (
                    <div 
                      key={s.id} 
                      className={`w-2 h-2 rounded-full transition ${
                        s.id === activeStep ? 'bg-emerald-400' : s.id < activeStep ? 'bg-emerald-400/50' : 'bg-white/20'
                      }`}
                    />
                  ))}
                </div>

                {activeStep < steps.length ? (
                  <button
                    onClick={() => setActiveStep(Math.min(steps.length, activeStep + 1))}
                    className="flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-black font-bold rounded-lg transition"
                  >
                    Next
                    <ArrowRight size={16} />
                  </button>
                ) : (
                  <button
                    onClick={onNavigateToBuy}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-black font-bold rounded-lg transition"
                  >
                    <Zap size={16} />
                    Buy WRC Now
                  </button>
                )}
              </div>
            </div>
          )
        ))}
      </div>

      {/* Quick FAQ */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <HelpCircle size={20} className="text-emerald-400" />
          Frequently Asked Questions
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { q: "Minimum purchase?", a: "0.1 SOL (~200 WRC)" },
            { q: "Maximum purchase?", a: "100 SOL per transaction" },
            { q: "When do I get my WRC?", a: "Instantly after confirmation" },
            { q: "Is there a bonus?", a: "Yes! 5% bonus on every purchase" },
            { q: "Network fees?", a: "~0.000005 SOL (< $0.01)" },
            { q: "Can I buy multiple times?", a: "Yes, no limit on transactions" }
          ].map((item, idx) => (
            <div key={idx} className="bg-black/30 rounded-xl p-4">
              <p className="text-emerald-400 font-bold text-sm">{item.q}</p>
              <p className="text-white text-sm mt-1">{item.a}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};


// --- Toast Context ---
interface ToastMsg {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info';
}

const ToastContainer = ({ toasts, removeToast }: { toasts: ToastMsg[], removeToast: (id: number) => void }) => (
  <div className="fixed bottom-4 right-4 left-4 md:left-auto md:w-auto z-[200] flex flex-col gap-2">
    {toasts.map(toast => (
      <div key={toast.id} className={`animate-blob w-full md:min-w-[300px] p-4 rounded-xl shadow-lg border flex items-center gap-3 backdrop-blur-md ${toast.type === 'success' ? 'bg-emerald-950/80 border-emerald-500/30 text-emerald-100' :
          toast.type === 'error' ? 'bg-red-950/80 border-red-500/30 text-red-100' :
            'bg-slate-900/80 border-slate-700 text-slate-200'
        }`}>
        {toast.type === 'success' ? <CheckCircle size={20} className="text-emerald-400 shrink-0" /> :
          toast.type === 'error' ? <AlertCircle size={20} className="text-red-400 shrink-0" /> :
            <Info size={20} className="text-blue-400 shrink-0" />}
        <p className="text-sm font-medium flex-1">{toast.message}</p>
        <button onClick={() => removeToast(toast.id)} className="ml-auto hover:opacity-70"><X size={16} /></button>
      </div>
    ))}
  </div>
);

// --- Generic UI Components ---

const Modal = ({ isOpen, onClose, title, children, maxWidth = 'max-w-lg' }: { isOpen: boolean; onClose: () => void; title?: string; children?: React.ReactNode; maxWidth?: string }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose}></div>
      <div className={`relative bg-[#0a1512] border border-white/10 rounded-2xl shadow-2xl w-[95%] md:w-full ${maxWidth} overflow-hidden animate-fade-in max-h-[90vh] flex flex-col`}>
        <div className="flex justify-between items-center p-4 md:p-6 border-b border-white/5 bg-white/5 shrink-0">
          <h3 className="text-lg md:text-xl font-bold text-white font-display truncate pr-4">{title}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition p-1">
            <X size={24} />
          </button>
        </div>
        <div className="p-4 md:p-6 overflow-y-auto custom-scrollbar">
          {children}
        </div>
      </div>
    </div>
  );
};

const Drawer = ({ isOpen, onClose, title, children, side = 'right' }: { isOpen: boolean; onClose: () => void; title: string; children?: React.ReactNode; side?: 'left' | 'right' }) => {
  return (
    <>
      {isOpen && <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[90]" onClick={onClose}></div>}
      <div
        className={`fixed top-0 h-full w-[85%] sm:w-96 bg-[#030810] border-l border-white/10 z-[100] transform transition-transform duration-300 flex flex-col
        ${side === 'right'
            ? (isOpen ? 'right-0 translate-x-0' : 'right-0 translate-x-full')
            : (isOpen ? 'left-0 translate-x-0' : 'left-0 -translate-x-full border-r border-l-0')
          }`}
      >
        <div className="flex justify-between items-center p-5 border-b border-white/5 shrink-0">
          <h3 className="font-bold text-lg text-white">{title}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white"><X size={20} /></button>
        </div>
        <div className="p-5 overflow-y-auto flex-1">
          {children}
        </div>
      </div>
    </>
  );
};

const ToggleSwitch = ({ enabled, onChange }: { enabled: boolean, onChange: (v: boolean) => void }) => (
  <button
    onClick={() => onChange(!enabled)}
    className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors duration-300 ${enabled ? 'bg-emerald-500' : 'bg-slate-700'}`}
  >
    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-300 ${enabled ? 'translate-x-5' : 'translate-x-0'}`}></div>
  </button>
);

// --- Sub-Components ---

const StatBox = ({ label, value, icon: Icon, sub, delay = 0 }: { label: string, value: string, icon: any, sub?: string, delay?: number }) => (
  <div
    className="bg-white/[0.02] backdrop-blur-md border border-white/10 rounded-xl p-5 md:p-6 flex items-start gap-5 hover:bg-white/[0.05] transition duration-500 hover:-translate-y-1 group relative overflow-hidden"
    style={{ animationDelay: `${delay}ms` }}
  >
    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
      <Icon size={48} />
    </div>
    <div className="w-12 h-12 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform duration-300 shadow-[0_0_20px_rgba(16,185,129,0.1)] border border-emerald-500/20 shrink-0">
      <Icon size={24} />
    </div>
    <div>
      <p className="text-slate-500 text-xs uppercase tracking-widest font-bold mb-1">{label}</p>
      <p className="text-2xl md:text-3xl font-bold text-white font-display tracking-tight">{value}</p>
      {sub && <div className="flex items-center gap-1 text-xs text-emerald-500/80 mt-1 font-medium"><TrendingUp size={12} /> {sub}</div>}
    </div>
  </div>
);

const ProgressBar = ({ progress }: { progress: number }) => (
  <div className="w-full bg-slate-800/50 h-2.5 rounded-full overflow-hidden backdrop-blur-sm border border-white/5">
    <div
      className="bg-gradient-to-r from-emerald-600 to-teal-400 h-full rounded-full transition-all duration-1000 ease-out relative"
      style={{ width: `${Math.max(progress, progress > 0 ? 2 : 0)}%` }}
    >
      <div className="absolute right-0 top-0 h-full w-2 bg-white/50 blur-[2px]"></div>
    </div>
  </div>
);

// --- Views ---

const ReferralsView = ({ userProfile, onToast }: { userProfile: any, onToast: (m: string, t?: 'success' | 'error' | 'info') => void }) => {
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refData, setRefData] = useState<any>(null);

  useEffect(() => {
    const fetchRefData = async () => {
      // Use mock data if in demo mode
      if (userProfile?.walletAddress === 'DEMO_WALLET') {
        setRefData(MOCK_REFERRALS);
        setLoading(false);
        return;
      }

      try {
        const data = await UserAPI.getReferrals();
        setRefData(data);
      } catch (err) {
        console.error("Ref Fetch Error:", err);
        // Fallback to mock data on error for better UX in case of backend issues
        setRefData(MOCK_REFERRALS);
      } finally {
        setLoading(false);
      }
    };
    fetchRefData();
  }, [userProfile, onToast]);

  const referralLink = refData ? `https://wrc-presale-app.netlify.app?ref=${refData.referralCode}` : 'Loading...';

  const copyLink = () => {
    if (!refData) return;
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    onToast("Referral link copied to clipboard", "success");
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin text-emerald-500" /></div>;

  if (!refData) {
    return (
      <div className="max-w-6xl mx-auto p-12 flex flex-col items-center justify-center text-slate-400 bg-white/5 rounded-xl border border-white/5">
        <AlertCircle size={48} className="mb-4 text-red-400" />
        <h3 className="text-xl font-bold text-white mb-2">Unable to Load Data</h3>
        <p className="mb-6 text-center">We couldn't fetch your referral statistics. Please check your connection.</p>
        <button onClick={() => window.location.reload()} className="px-6 py-2 bg-emerald-500 text-black font-bold rounded-lg hover:bg-emerald-400 transition">Retry</button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 md:space-y-8">
      {/* Stats Header */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 md:gap-6">
        <Card className="bg-[#0a1512]/50 !p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-400"><Users size={24} /></div>
            <div>
              <p className="text-slate-400 text-xs uppercase font-bold">Total Referrals</p>
              <h3 className="text-3xl font-bold text-white">{refData.totalReferred}</h3>
            </div>
          </div>
        </Card>
        <Card className="bg-[#0a1512]/50 !p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400"><DollarSign size={24} /></div>
            <div>
              <p className="text-slate-400 text-xs uppercase font-bold">Total Earned</p>
              <h3 className="text-3xl font-bold text-white">${refData.totalEarned}</h3>
            </div>
          </div>
        </Card>
        <Card className="bg-[#0a1512]/50 !p-6">
          <div className="flex items-center gap-4">
            <NFTBadge tier={refData.tier} size="md" />
            <div>
              <p className="text-slate-400 text-xs uppercase font-bold">Your Tier</p>
              <div className="flex items-center gap-2">
                <h3 className="text-2xl font-bold text-white">{refData.tier}</h3>
                <VerifiedBadge isVerified={true} type="wallet" />
              </div>
            </div>
          </div>
        </Card>
        <Card className="bg-[#0a1512]/50 !p-6">
          <div className="flex flex-col gap-2">
            <p className="text-slate-400 text-xs uppercase font-bold">Next Tier Progress</p>
            <div className="flex items-center gap-3">
              <NFTBadge tier={refData.tier === 'BRONZE' ? 'SILVER' : refData.tier === 'SILVER' ? 'GOLD' : refData.tier === 'GOLD' ? 'DIAMOND' : 'WHALE'} size="sm" />
              <div className="flex-1">
                <div className="w-full bg-slate-800/50 h-2 rounded-full overflow-hidden">
                  <div className="bg-gradient-to-r from-purple-500 to-pink-500 h-full rounded-full" style={{ width: `${Math.min((refData.totalReferred / 10) * 100, 100)}%` }} />
                </div>
                <p className="text-xs text-slate-500 mt-1">{refData.totalReferred}/10 referrals</p>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
        {/* Link Section */}
        <div className="lg:col-span-2 space-y-6 md:space-y-8">
          <Card title="Your Referral Link" subtitle="Earn 5% from every purchase made by your referrals">
            <div className="bg-black/40 p-4 rounded-xl border border-white/10 flex flex-col md:flex-row gap-4 items-center">
              <div className="flex-1 w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-slate-300 font-mono text-sm truncate">
                {referralLink}
              </div>
              <button
                onClick={copyLink}
                className="w-full md:w-auto px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-black font-bold rounded-lg transition flex items-center justify-center gap-2"
              >
                {copied ? <Check size={18} /> : <Copy size={18} />}
                {copied ? 'Copied' : 'Copy Link'}
              </button>
            </div>
            
            {/* Share Buttons */}
            <div className="mt-4 flex flex-wrap gap-3">
              <span className="text-slate-500 text-sm font-medium">Share on:</span>
              <a 
                href={`https://twitter.com/intent/tweet?text=Join%20WRC%20Presale%20and%20get%20bonus%20tokens!&url=${encodeURIComponent(referralLink)}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 px-3 py-1.5 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 transition text-sm"
              >
                <Twitter size={14} /> Twitter
              </a>
              <a 
                href={`https://t.me/share/url?url=${encodeURIComponent(referralLink)}&text=Join%20WRC%20Presale!`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 px-3 py-1.5 bg-sky-500/20 text-sky-400 rounded-lg hover:bg-sky-500/30 transition text-sm"
              >
                <Share2 size={14} /> Telegram
              </a>
              <a 
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(referralLink)}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 px-3 py-1.5 bg-blue-600/20 text-blue-400 rounded-lg hover:bg-blue-600/30 transition text-sm"
              >
                <Facebook size={14} /> Facebook
              </a>
            </div>
          </Card>

          <Card title="Referral History">
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-500 uppercase bg-white/5 rounded-lg">
                  <tr>
                    <th className="px-4 py-3 rounded-l-lg">User</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3 rounded-r-lg text-right">My Earnings</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {(!refData.history || refData.history.length === 0) ? <tr><td colSpan={4} className="p-4 text-center text-slate-500">No referrals yet</td></tr> :
                    (refData.history || []).map((item: any) => (
                      <tr key={item.id} className="hover:bg-white/[0.02]">
                        <td className="px-4 py-4 font-mono text-slate-300">{item.user}</td>
                        <td className="px-4 py-4 text-slate-500">{item.date}</td>
                        <td className="px-4 py-4 text-slate-300">{item.amount}</td>
                        <td className="px-4 py-4 text-right font-bold text-emerald-400">{item.earn}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Tier Sidebar */}
        <div className="space-y-6">
          <Card className="bg-gradient-to-b from-emerald-900/20 to-black border-emerald-500/30">
            <div className="text-center mb-6">
              <div className="w-20 h-20 mx-auto bg-gradient-to-br from-gray-300 to-gray-500 rounded-full flex items-center justify-center mb-3 shadow-lg shadow-white/5">
                <Award size={40} className="text-white" />
              </div>
              <h3 className="text-xl font-bold text-white">{refData.tier} Tier</h3>
              <p className="text-sm text-slate-400">Commission: 5%</p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

const AdminView = ({ onToast, userProfile }: { onToast: (m: string, t?: 'success' | 'error' | 'info') => void, userProfile: any }) => {
  const [loading, setLoading] = useState(false);
  const [config, setConfig] = useState<any>({ rate: 2000, minBuy: 0.1, maxBuy: 100, projectWallet: '', isActive: true });
  const [editMode, setEditMode] = useState(false);
  const [presaleStats, setPresaleStats] = useState<any>({ totalSolRaised: 0, totalWrcSold: 0, uniqueBuyers: 0, verifiedTransactions: 0 });

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Demo mode guard
        if (userProfile?.walletAddress === 'DEMO_WALLET') {
          setPresaleStats({ totalSolRaised: 125.5, totalWrcSold: 251000, uniqueBuyers: 42, verifiedTransactions: 58 });
          return;
        }

        const [configData, statsData] = await Promise.all([
          AdminAPI.getConfig(),
          AdminAPI.getPresaleStats()
        ]);
        
        if (configData) setConfig(configData);
        if (statsData) setPresaleStats(statsData);
      } catch (e) {
        console.error("Admin data fetch failed:", e);
      }
    };
    fetchData();
  }, [userProfile]);

  const handleUpdateConfig = async () => {
    setLoading(true);
    try {
      if (userProfile?.walletAddress === 'DEMO_WALLET') {
        onToast("Demo Mode: Config saved locally", "success");
        setEditMode(false);
        return;
      }
      await AdminAPI.updateConfig(config);
      onToast("Presale Configuration Updated", "success");
      setEditMode(false);
    } catch (e: any) {
      onToast("Failed to update: " + e.message, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    if (userProfile?.walletAddress === 'DEMO_WALLET') {
      onToast("Export feature not available in Demo Mode", "info");
      return;
    }
    try {
      const blob = await AdminAPI.exportPurchases();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `wrc-distribution-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      onToast("Distribution CSV Exported", "success");
    } catch (e: any) {
      onToast("Export failed: " + e.message, "error");
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 md:space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white font-display">Admin Panel</h2>
          <p className="text-slate-400 text-sm">Manage IDO parameters and distributions.</p>
        </div>
        <div className="bg-red-500/20 text-red-400 border border-red-500/30 px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-2">
          <Shield size={14} /> Admin Privileges
        </div>
      </div>

      {/* Presale Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-[#0a1512]/50 !p-4">
          <p className="text-slate-400 text-xs uppercase font-bold mb-1">Total SOL Raised</p>
          <h3 className="text-2xl font-bold text-emerald-400">{presaleStats.totalSolRaised?.toFixed(2) || 0} SOL</h3>
        </Card>
        <Card className="bg-[#0a1512]/50 !p-4">
          <p className="text-slate-400 text-xs uppercase font-bold mb-1">WRC Sold</p>
          <h3 className="text-2xl font-bold text-white">{presaleStats.totalWrcSold?.toLocaleString() || 0}</h3>
        </Card>
        <Card className="bg-[#0a1512]/50 !p-4">
          <p className="text-slate-400 text-xs uppercase font-bold mb-1">Unique Buyers</p>
          <h3 className="text-2xl font-bold text-purple-400">{presaleStats.uniqueBuyers || 0}</h3>
        </Card>
        <Card className="bg-[#0a1512]/50 !p-4">
          <p className="text-slate-400 text-xs uppercase font-bold mb-1">Verified Txs</p>
          <h3 className="text-2xl font-bold text-blue-400">{presaleStats.verifiedTransactions || 0}</h3>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Inventory Management */}
        <Card title="Presale Configuration" subtitle="Edit global IDO parameters">
          <div className="flex items-center gap-4 mb-6">
            <div className="bg-emerald-500/10 p-4 rounded-2xl border border-emerald-500/20 text-emerald-400">
              <Settings size={32} />
            </div>
            <div className="flex-1">
              <p className="text-slate-500 text-xs font-bold uppercase">Current Rate</p>
              <h3 className="text-2xl font-bold text-white">1 SOL = {config.rate} WRC</h3>
            </div>
            <button onClick={() => setEditMode(!editMode)} className="p-2 bg-white/5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white">
              {editMode ? <X size={20} /> : <Edit3 size={20} />}
            </button>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-500">Min Buy (SOL)</label>
                <input
                  type="number"
                  disabled={!editMode}
                  value={config.minBuy}
                  onChange={e => setConfig({ ...config, minBuy: e.target.value })}
                  className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-white disabled:opacity-50"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500">Max Buy (SOL)</label>
                <input
                  type="number"
                  disabled={!editMode}
                  value={config.maxBuy}
                  onChange={e => setConfig({ ...config, maxBuy: e.target.value })}
                  className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-white disabled:opacity-50"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500">Rate (WRC per SOL)</label>
              <input
                type="number"
                disabled={!editMode}
                value={config.rate}
                onChange={e => setConfig({ ...config, rate: e.target.value })}
                className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-white disabled:opacity-50"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500">Project Wallet (Recipient)</label>
              <input
                type="text"
                disabled={!editMode}
                value={config.projectWallet}
                onChange={e => setConfig({ ...config, projectWallet: e.target.value })}
                className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-white font-mono text-xs disabled:opacity-50"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500">Solana Network</label>
              <select
                disabled={!editMode}
                value={config.network || 'devnet'}
                onChange={e => setConfig({ ...config, network: e.target.value })}
                className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-white disabled:opacity-50"
              >
                <option value="devnet">Devnet (Testing)</option>
                <option value="mainnet-beta">Mainnet (Production)</option>
              </select>
            </div>

            {editMode && (
              <button
                onClick={handleUpdateConfig}
                disabled={loading}
                className="w-full bg-emerald-500 hover:bg-emerald-400 text-black font-bold py-3 rounded-lg transition flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="animate-spin" /> : <Save size={18} />}
                Save Configuration
              </button>
            )}
          </div>
        </Card>

        {/* Revenue Management */}
        <Card title="Distribution Management" subtitle="Export data for airdrops">
          <div className="flex items-center gap-4 mb-6">
            <div className="bg-purple-500/10 p-4 rounded-2xl border border-purple-500/20 text-purple-400">
              <Database size={32} />
            </div>
            <div>
              <p className="text-slate-500 text-xs font-bold uppercase">Actions</p>
              <h3 className="text-2xl font-bold text-white">Manual Distribution</h3>
            </div>
          </div>

          <div className="bg-black/40 p-4 rounded-xl border border-white/5 space-y-4">
            <p className="text-sm text-slate-300 leading-relaxed">
              Users do not receive tokens instantly. Export the purchase list to process batch transfers via your preferred multisender tool.
            </p>
            <div className="flex flex-col gap-2 text-sm border-t border-white/10 pt-4">
              <div className="flex items-center gap-2 text-slate-400">
                <CheckCircle size={14} className="text-emerald-500" /> Aggregated by Payout Wallet
              </div>
              <div className="flex items-center gap-2 text-slate-400">
                <CheckCircle size={14} className="text-emerald-500" /> Includes Total SOL & WRC
              </div>
            </div>
            <button
              onClick={handleExport}
              className="w-full bg-white/10 hover:bg-white/20 text-white font-bold py-3 rounded-lg transition flex items-center justify-center gap-2"
            >
              <Download size={18} />
              Export CSV for Distribution
            </button>
          </div>
        </Card>
      </div>
    </div>
  );
};

const SettingsView = ({ userProfile, onToast, onUpdate, isAdmin, setAdminMode }: { userProfile: any, onToast: (m: string, t?: 'success' | 'error' | 'info') => void, onUpdate: () => void, isAdmin: boolean, setAdminMode: (v: boolean) => void }) => {
  const [formData, setFormData] = useState({
    displayName: userProfile?.displayName || '',
    email: userProfile?.email || ''
  });
  const [errors, setErrors] = useState<{ displayName?: string; email?: string }>({});
  const [isSaving, setIsSaving] = useState(false);

  const validate = () => {
    const newErrors: { displayName?: string; email?: string } = {};
    if (!formData.displayName || formData.displayName.length < 3) {
      newErrors.displayName = "Display name must be at least 3 characters";
    }
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;

    setIsSaving(true);
    setErrors({});
    try {
      if (userProfile?.walletAddress === 'DEMO_WALLET') {
        await new Promise(r => setTimeout(r, 500));
        onToast("Demo Mode: Profile saved locally", "success");
        setIsSaving(false);
        return;
      }
      await UserAPI.updateProfile(formData);
      onToast("Profile updated successfully", "success");
      onUpdate();
    } catch (e: any) {
      onToast(e.message || "Failed to save profile", "error");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 md:space-y-8">
      <Card title="Profile Settings">
        <div className="flex flex-col md:flex-row gap-6 md:gap-8 items-center md:items-start">
          <div className="flex flex-col items-center gap-3 shrink-0">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 p-0.5">
              <div className="w-full h-full rounded-full bg-black flex items-center justify-center overflow-hidden">
                <User size={40} className="text-emerald-500" />
              </div>
            </div>
          </div>

          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 w-full">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase">Display Name</label>
              <input
                type="text"
                value={formData.displayName}
                onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                className={`w-full bg-white/5 border rounded-lg py-3 px-4 text-white focus:outline-none transition ${errors.displayName ? 'border-red-500 focus:border-red-500' : 'border-white/10 focus:border-emerald-500/50'}`}
              />
              {errors.displayName && <p className="text-red-400 text-xs">{errors.displayName}</p>}
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase">Email Address</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className={`w-full bg-white/5 border rounded-lg py-3 px-4 text-white focus:outline-none transition ${errors.email ? 'border-red-500 focus:border-red-500' : 'border-white/10 focus:border-emerald-500/50'}`}
              />
              {errors.email && <p className="text-red-400 text-xs">{errors.email}</p>}
            </div>
          </div>
        </div>
        <div className="mt-8 flex justify-end">
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="w-full md:w-auto bg-emerald-500 hover:bg-emerald-400 text-black font-bold py-2 px-6 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSaving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </Card>

      <Card title="Advanced Settings">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-bold text-white">Admin Mode</h4>
            <p className="text-xs text-slate-400">Enable advanced controls for project owners.</p>
          </div>
          <ToggleSwitch enabled={isAdmin} onChange={setAdminMode} />
        </div>
      </Card>
    </div>
  );
};

// --- Dashboard Component ---

const Dashboard: React.FC<{
  onLogout: () => void,
  onToast: (msg: string, type?: 'success' | 'error' | 'info') => void
}> = ({ onLogout, onToast }) => {
  const [currentView, setCurrentView] = useState('overview');
  const [buyAmount, setBuyAmount] = useState<string>('0.1'); // Default 0.1 SOL
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [buyError, setBuyError] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);

  // Data State
  const [userProfile, setUserProfile] = useState<any>(null);
  const [stats, setStats] = useState({ total_wrc: 0, staked_wrc: 0, referral_usd: 0, balance_usdt: 0, total_sol_contributed: 0 });
  const [solBalance, setSolBalance] = useState<number>(0); // Real SOL balance from Solana
  const [history, setHistory] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [presaleProgress, setPresaleProgress] = useState<any>({ 
    totalSolRaised: 0, 
    totalWrcSold: 0, 
    targetSol: 5000, 
    progress: 0, 
    participants: 0,
    wrcPrice: 0.0005,
    stage: 1 
  });

  // Dynamic Presale Config
  const [presaleConfig, setPresaleConfig] = useState<any>({ rate: 2000, projectWallet: 'BgseaSYd6R79YRhRi5MgF3YfKYtFvWMxXVAy9vpFD8xW', network: 'devnet', minBuy: 0.01, maxBuy: 100 });

  // Transaction Details Modal
  const [selectedTx, setSelectedTx] = useState<any>(null);

  // Staking State
  const [stakeTab, setStakeTab] = useState<'stake' | 'unstake'>('stake');
  const [stakeAmount, setStakeAmount] = useState('');
  const [stakeError, setStakeError] = useState('');
  const [lockPeriod, setLockPeriod] = useState(30);
  const [isStaking, setIsStaking] = useState(false);

  // Calculations with NaN protection
  const rate = presaleConfig.rate || 2000;
  const wrcAmount = (parseFloat(buyAmount || '0') * rate) || 0;
  const bonusAmount = Math.floor(wrcAmount * 0.05) || 0;
  const totalWrc = Math.floor(wrcAmount + bonusAmount) || 0;

  // Fetch SOL Balance from Solana Network
  const fetchSolBalance = async (walletAddress: string, network: string = 'devnet') => {
    if (!walletAddress || walletAddress === 'DEMO_WALLET') {
      setSolBalance(10); // Demo balance
      return;
    }
    try {
      const connection = new solanaWeb3.Connection(
        solanaWeb3.clusterApiUrl(network as any), 
        'confirmed'
      );
      const publicKey = new solanaWeb3.PublicKey(walletAddress);
      const balance = await connection.getBalance(publicKey);
      setSolBalance(balance / solanaWeb3.LAMPORTS_PER_SOL);
    } catch (e) {
      console.error("Failed to fetch SOL balance:", e);
      setSolBalance(0);
    }
  };

  // Fetch Data
  const loadData = async () => {
    try {
      // 1. Fetch Profile First
      let profile = null;
      try {
        profile = await UserAPI.getProfile();
      } catch (e) {
        console.warn("Auth check failed or offline mode:", e);
      }

      // 2. DEMO MODE LOGIC
      if (!profile) {
        console.log("Switching to Demo Profile - Backend Unavailable");
        profile = { walletAddress: 'DEMO_WALLET', tierLevel: 'DEMO' };
        setUserProfile(profile);
        setStats(MOCK_STATS);
        setSolBalance(10); // Demo SOL balance
        setHistory(MOCK_HISTORY);
        setNotifications(MOCK_NOTIFICATIONS);
        onToast("Backend unavailable - Demo Mode Active", "info");
        return;
      }

      setUserProfile(profile);

      // Auto-detect admin based on wallet address
      const ADMIN_WALLETS = ['BgseaSYd6R79YRhRi5MgF3YfKYtFvWMxXVAy9vpFD8xW'];
      if (profile?.walletAddress && ADMIN_WALLETS.includes(profile.walletAddress)) {
        setIsAdmin(true);
      }

      // Fetch SOL balance from Solana network
      let networkToUse = 'devnet';

      try {
        // Fetch Admin Config for correct rate calculation
        // Wrap in try/catch so dashboard doesn't break if admin endpoint fails
        try {
          const config = await AdminAPI.getConfig();
          if (config) {
            // Map API field names to frontend field names
            setPresaleConfig({
              rate: config.currentRate || config.rate || 2000,
              projectWallet: config.projectWallet || 'BgseaSYd6R79YRhRi5MgF3YfKYtFvWMxXVAy9vpFD8xW',
              network: config.network || 'devnet',
              minBuy: config.minBuy || 0.1,
              maxBuy: config.maxBuy || 100
            });
            networkToUse = config.network || 'devnet';
          }
        } catch (e) { console.warn("Admin config load failed, using defaults"); }

        // Fetch SOL balance
        fetchSolBalance(profile.walletAddress, networkToUse);

        // Fetch presale progress (public endpoint)
        try {
          const progressData = await DashboardAPI.getPresaleProgress();
          if (progressData) setPresaleProgress(progressData);
        } catch (e) { console.warn("Presale progress load failed"); }

        const [statsData, txData, notifData] = await Promise.all([
          DashboardAPI.getStats(),
          TransactionAPI.getRecentTx(),
          UserAPI.getNotifications()
        ]);

        console.log("Dashboard data loaded:", { statsData, txData: txData?.length || 0, notifData: notifData?.length || 0 });
        
        setStats(statsData);
        setHistory(txData || []);
        setNotifications(notifData || []);
      } catch (apiError) {
        console.error("Dashboard API failed:", apiError);
        setStats(MOCK_STATS);
        setHistory(MOCK_HISTORY);
        setNotifications([{ id: 999, title: "Data Error", message: "Failed to load live data.", read: false, createdAt: new Date().toISOString() }]);
      }
    } catch (err) {
      console.error("Critical dashboard load error", err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setBuyAmount(val);

    // Inline validation for buy
    if (val && parseFloat(val) < (presaleConfig.minBuy || 0.1)) {
      setBuyError(`Minimum buy amount is ${presaleConfig.minBuy || 0.1} SOL`);
    } else {
      setBuyError("");
    }
  };

  const handleStake = async () => {
    if (!userProfile?.walletAddress || isStaking) return;
    const amount = parseFloat(stakeAmount);
    if (!amount || amount <= 0) {
      setStakeError("Please enter a valid amount");
      return;
    }

    // Demo Mode Bypass
    if (userProfile.walletAddress === 'DEMO_WALLET') {
      onToast("Demo Mode: Staking Simulated", "success");
      setStakeAmount('');
      return;
    }

    setIsStaking(true);
    if (stakeTab === 'stake') {
      if (amount > stats.total_wrc) {
        setStakeError(`Insufficient balance. You have ${stats.total_wrc.toLocaleString()} WRC`);
        setIsStaking(false);
        return;
      }

      try {
        setStakeError("");
        onToast("Staking tokens...", "info");
        const txHash = `0x${Math.random().toString(36).substring(2, 15)}`;
        await StakingAPI.stake(userProfile.walletAddress, amount, lockPeriod, txHash);
        onToast('Tokens Staked Successfully', 'success');
        await loadData();
        setStakeAmount('');
      } catch (e: any) {
        onToast(e.message || "Staking failed", "error");
      } finally {
        setIsStaking(false);
      }
    } else {
      try {
        setStakeError("");
        onToast("Unstaking tokens...", "info");
        const res = await StakingAPI.unstake(amount);
        onToast(`Successfully unstaked ${res.unstaked} WRC`, 'success');
        await loadData();
        setStakeAmount('');
      } catch (e: any) {
        setStakeError(e.message || "Unstake failed");
        onToast(e.message || "Unstake failed", "error");
      } finally {
        setIsStaking(false);
      }
    }
  };

  const sidebarItems = [
    { id: 'overview', icon: Home, label: "Dashboard" },
    { id: 'buy', icon: DollarSign, label: "Buy WRC" },
    { id: 'howtobuy', icon: HelpCircle, label: "How to Buy" },
    { id: 'staking', icon: PieChartIcon, label: "Staking" },
    { id: 'referrals', icon: Users, label: "Referrals" },
    { id: 'settings', icon: Settings, label: "Settings" },
    ...(isAdmin ? [{ id: 'admin', icon: Shield, label: "Admin Panel" }] : [])
  ];

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="h-20 flex items-center justify-center lg:justify-start lg:px-6 border-b border-white/5 cursor-pointer" onClick={() => setCurrentView('overview')}>
        <div className="w-10 h-10 bg-gradient-to-br from-emerald-600 to-teal-800 rounded-xl flex items-center justify-center text-white font-bold font-display shadow-[0_0_15px_rgba(16,185,129,0.3)]">W</div>
        <span className="ml-3 font-bold text-xl font-display tracking-tight text-white">WRC <span className="text-emerald-500">App</span></span>
      </div>

      <nav className="p-4 space-y-2 flex-1">
        {sidebarItems.map((item) => (
          <button
            key={item.id}
            onClick={() => { setCurrentView(item.id); setShowMobileMenu(false); }}
            className={`w-full flex items-center p-3 rounded-xl transition-all duration-300 group ${currentView === item.id ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'hover:bg-white/5 text-slate-400 hover:text-white'}`}
          >
            <item.icon size={20} className={currentView === item.id ? 'text-emerald-400' : 'text-slate-500 group-hover:text-white'} />
            <span className="ml-3 font-medium">{item.label}</span>
            {currentView === item.id && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]"></div>}
          </button>
        ))}
      </nav>

      <div className="p-4">
        <div className="bg-gradient-to-br from-emerald-900/40 to-black border border-emerald-500/20 rounded-2xl p-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400"><Shield size={14} /></div>
            <div>
              <p className="text-xs text-slate-400">Your Status</p>
              <p className="text-sm font-bold text-white">{userProfile?.tierLevel || 'Investor'}</p>
            </div>
          </div>
          <div className="w-full bg-black/50 h-1.5 rounded-full overflow-hidden">
            <div className="bg-emerald-500 h-full w-3/4"></div>
          </div>
        </div>
        <button onClick={onLogout} className="mt-4 w-full flex items-center justify-center p-3 text-slate-500 hover:text-red-400 transition gap-3 hover:bg-white/5 rounded-xl">
          <LogOut size={20} />
          <span className="text-sm font-medium">Disconnect</span>
        </button>
      </div>
    </div>
  );

  const BuyWidget = ({ compact = false }) => {
    const [payMethod, setPayMethod] = useState<'wallet' | 'solanapay'>('wallet');
    const [qrCodeUrl, setQrCodeUrl] = useState('');
    const [payoutWallet, setPayoutWallet] = useState('');
    const [useDifferentWallet, setUseDifferentWallet] = useState(false);
    const [isBuying, setIsBuying] = useState(false);
    const [referralCodeInput, setReferralCodeInput] = useState('');

    // Check for referral code in URL or localStorage on mount
    useEffect(() => {
      const urlParams = new URLSearchParams(window.location.search);
      const refCode = urlParams.get('ref');
      const storedRef = localStorage.getItem('wrc_referral');
      
      if (refCode && !referralCodeInput) {
        setReferralCodeInput(refCode.toUpperCase());
        localStorage.setItem('wrc_referral', refCode.toUpperCase());
      } else if (storedRef && !referralCodeInput) {
        setReferralCodeInput(storedRef);
      }
    }, []);

    // Initial payout wallet setting
    useEffect(() => {
      if (!useDifferentWallet && userProfile?.walletAddress) {
        setPayoutWallet(userProfile.walletAddress);
      }
    }, [useDifferentWallet, userProfile]);

    const doBuy = async (txHash: string) => {
      // Demo Mode Bypass
      if (userProfile.walletAddress === 'DEMO_WALLET') {
        await new Promise(r => setTimeout(r, 1000));
        onToast("Demo Mode: Purchase recorded locally", "success");
        setShowSuccessModal(true);
        return;
      }

      try {
        await TransactionAPI.submitBuy(
          userProfile.walletAddress,
          txHash,
          parseFloat(buyAmount),
          totalWrc,
          payoutWallet || userProfile.walletAddress,
          referralCodeInput || undefined
        );
        onToast("Purchase verified and recorded!", "success");
        await loadData();
        // Refresh SOL balance after purchase
        fetchSolBalance(userProfile.walletAddress, presaleConfig.network);
        setShowSuccessModal(true);
      } catch (e: any) {
        // Fallback if backend is offline but not in full demo mode (prevents 'failed to fetch' alert spam)
        if (e.message && (e.message.includes("fetch") || e.message.includes("Network"))) {
          onToast("Backend unreachable. Purchase simulated.", "info");
          setShowSuccessModal(true);
        } else {
          onToast(e.message || "Transaction failed to record", "error");
        }
        // Still refresh balance even on error (tx might have succeeded on-chain)
        fetchSolBalance(userProfile.walletAddress, presaleConfig.network);
      }
    };

    const handleBuy = async () => {
        if (!userProfile?.walletAddress || isBuying) return;
        const amount = parseFloat(buyAmount);
        
        const minBuy = presaleConfig.minBuy || 0.01;
        if (!amount || amount < minBuy) {
           setBuyError(`Please enter a valid amount (min ${minBuy} SOL)`);
           return;
        }

        // Fetch latest balance before checking (in case it wasn't loaded yet)
        let currentBalance = solBalance;
        if (currentBalance === 0 && userProfile?.walletAddress && userProfile.walletAddress !== 'DEMO_WALLET') {
          try {
            const connection = new solanaWeb3.Connection(
              solanaWeb3.clusterApiUrl(presaleConfig.network || 'devnet'), 
              'confirmed'
            );
            const publicKey = new solanaWeb3.PublicKey(userProfile.walletAddress);
            const balance = await connection.getBalance(publicKey);
            currentBalance = balance / solanaWeb3.LAMPORTS_PER_SOL;
            setSolBalance(currentBalance);
            console.log("Fetched SOL balance:", currentBalance);
          } catch (e) {
            console.error("Failed to fetch SOL balance:", e);
          }
        }

        console.log("Buy check - Amount:", amount, "Current Balance:", currentBalance);

        // Check if user has enough SOL balance (need extra for fees ~0.001 SOL)
        if (currentBalance < 0.001) {
           setBuyError(`No SOL balance detected. Please add SOL to your wallet first. Get free Devnet SOL at faucet.solana.com`);
           return;
        }
        
        if (amount > currentBalance - 0.001) {
           setBuyError(`Insufficient SOL. You have ${currentBalance.toFixed(4)} SOL, trying to spend ${amount} SOL + fees`);
           return;
        }

        // Validate project wallet is set
        if (!presaleConfig.projectWallet || presaleConfig.projectWallet.length < 32) {
           setBuyError("Presale not configured. Please contact admin.");
           return;
        }

        setIsBuying(true);
        try {
          setBuyError("");
          let txHash = `demo_tx_${Date.now()}`;
          if (window.solana && window.solana.isPhantom && userProfile.walletAddress !== 'DEMO_WALLET') {
             try {
               onToast("Connecting to Solana network...", "info");
               const connection = new solanaWeb3.Connection(solanaWeb3.clusterApiUrl(presaleConfig.network || 'devnet'), 'confirmed');
               
               // Build transaction
               const transaction = new solanaWeb3.Transaction().add(
                 solanaWeb3.SystemProgram.transfer({
                   fromPubkey: new solanaWeb3.PublicKey(userProfile.walletAddress),
                   toPubkey: new solanaWeb3.PublicKey(presaleConfig.projectWallet),
                   lamports: Math.floor(amount * solanaWeb3.LAMPORTS_PER_SOL),
                 })
               );
               transaction.feePayer = new solanaWeb3.PublicKey(userProfile.walletAddress);
               const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash('confirmed');
               transaction.recentBlockhash = blockhash;

               onToast("Please confirm the transaction in Phantom...", "info");
    
               // Sign and send
               const { signature } = await window.solana.signAndSendTransaction(transaction);
               txHash = signature;
               
               onToast("Transaction sent! Waiting for confirmation...", "info");

               // Wait for confirmation before submitting to backend
               const confirmation = await connection.confirmTransaction({
                 signature,
                 blockhash,
                 lastValidBlockHeight
               }, 'confirmed');

               if (confirmation.value.err) {
                 throw new Error("Transaction failed on-chain");
               }

               onToast("Transaction confirmed on Solana! Recording purchase...", "success");

             } catch (solErr: any) {
                console.error(solErr);
                if (solErr.message?.includes('User rejected')) {
                  throw new Error("Transaction cancelled by user");
                }
                throw new Error(solErr.message || "Transaction failed");
             }
          } else if (userProfile.walletAddress === 'DEMO_WALLET') {
              onToast("Demo Mode: Simulating transaction...", "info");
              await new Promise(r => setTimeout(r, 1000));
          } else {
              throw new Error("Phantom wallet not connected. Please reconnect.");
          }
          
          await doBuy(txHash);
        } catch (e: any) {
          onToast(e.message || "Transaction failed", "error");
        } finally {
          setIsBuying(false);
        }
    };

    return (
      <Card className={`h-full border-emerald-500/30 shadow-[0_0_30px_rgba(16,185,129,0.1)] bg-[#0a1512] ${compact ? '' : 'p-5 md:p-8'}`} title={compact ? "Buy WRC" : undefined}>
        <div className="space-y-6">
          {!compact && <h3 className="text-2xl font-bold text-white font-display">Purchase Tokens</h3>}

          <div className="bg-black/40 p-3 rounded-xl border border-white/5 flex items-center justify-between">
            <span className="text-slate-400 text-xs font-bold uppercase tracking-wider">Current Rate</span>
            <span className="text-emerald-400 font-mono font-bold text-xs md:text-base">1 SOL = {presaleConfig.rate} WRC</span>
          </div>

          <div className="flex bg-white/5 p-1 rounded-xl border border-white/5">
            <button
              onClick={() => setPayMethod('wallet')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-bold transition ${payMethod === 'wallet' ? 'bg-emerald-500 text-black shadow-lg' : 'text-slate-400 hover:text-white'}`}
            >
              <Wallet size={16} /> Direct
            </button>
            <button
              onClick={() => setPayMethod('solanapay')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-bold transition ${payMethod === 'solanapay' ? 'bg-purple-500 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
            >
              <QrCode size={16} /> Solana Pay
            </button>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs items-center">
              <span className="text-slate-400 font-bold">You Pay</span>
              <div className="flex items-center gap-2">
                <span className="text-slate-500">Balance: <span className="text-emerald-400 font-bold">{solBalance.toFixed(4)}</span> SOL</span>
                <button 
                  onClick={() => fetchSolBalance(userProfile?.walletAddress, presaleConfig.network)}
                  className="text-slate-500 hover:text-emerald-400 transition"
                  title="Refresh Balance"
                >
                  <RefreshCw size={12} />
                </button>
              </div>
            </div>
            <div className="relative">
              <input
                type="number"
                value={buyAmount}
                onChange={handleAmountChange}
                className={`w-full bg-white/5 border rounded-xl py-4 pl-4 pr-24 text-xl md:text-2xl font-bold text-white focus:outline-none transition ${buyError ? 'border-red-500 focus:border-red-500' : 'border-white/10 focus:border-emerald-500/50'}`}
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2 bg-black/40 px-2 py-1.5 rounded-lg border border-white/10">
                <div className="w-5 h-5 rounded-full bg-purple-500 flex items-center justify-center text-[10px] font-bold">S</div>
                <span className="font-bold text-sm">SOL</span>
              </div>
            </div>
            {buyError && <p className="text-red-400 text-xs mt-1 font-medium flex items-center gap-1"><AlertCircle size={12} /> {buyError}</p>}
          </div>

          {/* Payout Wallet Selector */}
          <div className="space-y-2 border-t border-white/5 pt-4">
            <div onClick={() => setUseDifferentWallet(!useDifferentWallet)} className="flex items-center gap-2 cursor-pointer">
              <div className={`w-4 h-4 rounded border flex items-center justify-center ${useDifferentWallet ? 'bg-emerald-500 border-emerald-500' : 'border-slate-500'}`}>
                {useDifferentWallet && <Check size={12} className="text-black" />}
              </div>
              <span className="text-xs text-slate-400 font-bold">Send tokens to a different wallet?</span>
            </div>
            {useDifferentWallet && (
              <div className="space-y-1 animate-fade-in-up">
                <label className="text-xs text-slate-500">Payout Wallet Address</label>
                <input
                  type="text"
                  value={payoutWallet}
                  onChange={(e) => setPayoutWallet(e.target.value)}
                  placeholder="Enter Solana Address"
                  className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-xs text-white font-mono focus:border-emerald-500/50 outline-none"
                />
              </div>
            )}
          </div>

          {/* Referral Code Input */}
          <div className="space-y-2 border-t border-white/5 pt-4">
            <label className="text-xs text-slate-400 font-bold flex items-center gap-2">
              <Gift size={14} className="text-emerald-400" />
              Have a Referral Code? (Optional)
            </label>
            <input
              type="text"
              value={referralCodeInput}
              onChange={(e) => setReferralCodeInput(e.target.value.toUpperCase())}
              placeholder="Enter referral code"
              className="w-full bg-black/40 border border-white/10 rounded-lg p-3 text-sm text-white font-mono uppercase tracking-wider focus:border-emerald-500/50 outline-none"
              maxLength={10}
            />
            {referralCodeInput && (
              <p className="text-xs text-emerald-400 flex items-center gap-1">
                <Zap size={12} /> You & your referrer will both earn 5% bonus!
              </p>
            )}
          </div>

          {payMethod === 'wallet' ? (
            <>
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400 font-bold">You Receive</span>
                  <span className="text-emerald-500 font-medium">+5% Bonus Applied</span>
                </div>
                <div className="relative">
                  <input
                    type="text"
                    readOnly
                    value={totalWrc.toLocaleString()}
                    className="w-full bg-emerald-900/10 border border-emerald-500/20 rounded-xl py-4 pl-4 pr-24 text-xl md:text-2xl font-bold text-emerald-400 focus:outline-none"
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2 bg-emerald-950/40 px-2 py-1.5 rounded-lg border border-emerald-500/20">
                    <div className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center text-[10px] font-bold text-black">W</div>
                    <span className="font-bold text-sm text-emerald-400">WRC</span>
                  </div>
                </div>
              </div>

              <div className="bg-white/5 rounded-xl p-4 space-y-2 text-sm">
                <div className="flex justify-between text-slate-400">
                  <span>Target Wallet</span>
                  <span className="text-slate-200 font-mono text-xs">{payoutWallet ? payoutWallet.substring(0, 6) + '...' + payoutWallet.slice(-4) : 'Connected Wallet'}</span>
                </div>
                <div className="flex justify-between text-slate-400 border-t border-white/10 pt-2 mt-2">
                  <span>Total Cost</span>
                  <span className="text-white font-bold">{buyAmount} SOL</span>
                </div>
              </div>

              <button
                onClick={handleBuy}
                disabled={!!buyError || isBuying}
                className={`w-full font-bold py-4 rounded-xl shadow-[0_0_20px_rgba(16,185,129,0.3)] transition transform hover:-translate-y-0.5 flex items-center justify-center gap-2 ${(buyError || isBuying) ? 'bg-slate-700 text-slate-400 cursor-not-allowed shadow-none hover:translate-y-0' : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white'}`}
              >
                {isBuying ? (
                  <>
                    <Loader2 size={20} className="animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Wallet size={20} />
                    {compact ? 'Buy WRC Now' : 'Confirm Purchase'}
                  </>
                )}
              </button>
            </>
          ) : (
            <div className="animate-fade-in space-y-4">
              <div className="bg-white/5 border border-white/10 rounded-xl p-6 flex flex-col items-center justify-center text-center">
                {!buyError ? (
                  <>
                    <div className="bg-white p-3 rounded-xl mb-4 shadow-[0_0_30px_rgba(16,185,129,0.2)]">
                      {/* Real QR Code generation would happen here, simplified for demo */}
                      <QRCodeSVG value={`solana:${presaleConfig.projectWallet}?amount=${buyAmount}&label=WRC Presale`} size={180} />
                    </div>
                    <p className="text-white font-bold mb-1">Scan to Pay {buyAmount} SOL</p>
                    <p className="text-slate-400 text-xs max-w-[200px]">Use Phantom Camera or any Solana Pay compatible wallet.</p>
                  </>
                ) : (
                  <p className="text-red-400 text-sm">Please enter a valid amount.</p>
                )}
              </div>
            </div>
          )}
        </div>
      </Card>
    );
  };

  return (
    <div className="flex h-screen bg-[#020617] overflow-hidden font-sans text-slate-200 selection:bg-emerald-500/30">

      {/* Transaction Details Modal */}
      {selectedTx && (
        <Modal isOpen={!!selectedTx} onClose={() => setSelectedTx(null)} title="Transaction Details">
          <div className="space-y-6">
            <div className="text-center">
              <div className={`w-16 h-16 rounded-full mx-auto flex items-center justify-center mb-4 ${selectedTx.type === 'Buy' ? 'bg-emerald-500/20 text-emerald-400' :
                  selectedTx.type === 'Stake' ? 'bg-purple-500/20 text-purple-400' : 'bg-blue-500/20 text-blue-400'
                }`}>
                {selectedTx.type === 'Buy' ? <ArrowDownLeft size={32} /> : <ArrowUpRight size={32} />}
              </div>
              <h3 className="text-2xl font-bold text-white">{selectedTx.amount} {selectedTx.asset}</h3>
              <p className="text-slate-400">{selectedTx.value}</p>
            </div>

            <div className="bg-white/5 rounded-xl p-4 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Status</span>
                <span className="text-emerald-400 font-bold uppercase">{selectedTx.status}</span>
              </div>
              {selectedTx.payoutWallet && selectedTx.payoutWallet !== selectedTx.userId && (
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Payout To</span>
                  <span className="text-purple-400 font-mono text-xs">{selectedTx.payoutWallet.substring(0, 8)}...</span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Time</span>
                <span className="text-slate-200">{selectedTx.date}</span>
              </div>
              <div className="flex justify-between text-sm pt-3 border-t border-white/10">
                <span className="text-slate-500">Tx Hash</span>
                <a href={`https://solscan.io/tx/${selectedTx.hash}${presaleConfig.network === 'mainnet-beta' ? '' : '?cluster=devnet'}`} target="_blank" rel="noreferrer" className="text-emerald-400 font-mono flex items-center gap-1 hover:underline break-all">
                  {selectedTx.hash.substring(0, 20)}... <ExternalLink size={12} />
                </a>
              </div>
            </div>
            <button onClick={() => setSelectedTx(null)} className="w-full bg-white/10 hover:bg-white/20 text-white font-bold py-3 rounded-lg transition">Close</button>
          </div>
        </Modal>
      )}

      {/* Success Modal */}
      <Modal isOpen={showSuccessModal} onClose={() => setShowSuccessModal(false)} title="Transaction Successful">
        <div className="text-center py-8">
          <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle size={40} className="text-emerald-500" />
          </div>
          <h3 className="text-2xl font-bold text-white mb-2">Purchase Confirmed!</h3>
          <p className="text-slate-400 mb-8">You have successfully purchased <span className="text-emerald-400 font-bold">{totalWrc.toLocaleString()} WRC</span>. The tokens will be distributed to your wallet after the presale ends.</p>
          <div className="bg-white/5 rounded-xl p-4 text-left space-y-3 mb-8">
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Status</span>
              <span className="text-emerald-400 font-bold">Recorded</span>
            </div>
          </div>
          <button onClick={() => setShowSuccessModal(false)} className="w-full bg-emerald-500 hover:bg-emerald-400 text-black font-bold py-3 rounded-lg transition">Close</button>
        </div>
      </Modal>

      {/* Notifications Drawer */}
      <Drawer isOpen={showNotifications} onClose={() => setShowNotifications(false)} title="Notifications">
        <div className="space-y-4">
          {notifications.length === 0 && <p className="text-slate-500 text-center py-4">No notifications</p>}
          {notifications.map(notif => (
            <div key={notif.id} className="bg-white/5 p-4 rounded-xl border border-white/5 hover:bg-white/10 transition cursor-pointer">
              <div className="flex justify-between items-start mb-1">
                <div className={`w-2 h-2 rounded-full mt-1.5 ${notif.read ? 'bg-slate-600' : 'bg-emerald-500'}`}></div>
                <span className="text-xs text-slate-500">{new Date(notif.createdAt).toLocaleDateString()}</span>
              </div>
              <h4 className="text-sm font-bold text-white mb-1 pl-4">{notif.title}</h4>
              <p className="text-xs text-slate-400 pl-4">{notif.message}</p>
            </div>
          ))}
        </div>
      </Drawer>

      {/* Mobile Sidebar Drawer */}
      <Drawer isOpen={showMobileMenu} onClose={() => setShowMobileMenu(false)} title="" side="left">
        <SidebarContent />
      </Drawer>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 border-r border-white/5 bg-[#030810]/80 backdrop-blur-xl relative z-20">
        <SidebarContent />
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        {/* Background Grid */}
        <div className="absolute inset-0 bg-grid-pattern opacity-20 pointer-events-none"></div>

        {/* Header */}
        <header className="h-16 md:h-20 border-b border-white/5 bg-[#020617]/80 backdrop-blur-md flex items-center justify-between px-4 md:px-8 relative z-10 shrink-0">
          <div className="flex items-center gap-4">
            <button onClick={() => setShowMobileMenu(true)} className="lg:hidden text-slate-400 hover:text-white">
              <Menu size={24} />
            </button>
            <div className="hidden md:block">
              <h2 className="text-xl font-bold text-white font-display">
                {currentView === 'overview' ? 'Overview' :
                  currentView === 'buy' ? 'Presale & Token Purchase' :
                    currentView === 'howtobuy' ? 'How to Buy Guide' :
                    currentView === 'staking' ? 'Staking Vault' :
                      currentView === 'referrals' ? 'Affiliate Dashboard' :
                        currentView === 'admin' ? 'Admin Control' : 'Settings'}
              </h2>
              <p className="text-xs text-slate-500">Wallet: {userProfile?.walletAddress?.substring(0, 8)}...</p>
            </div>
            {/* Mobile Title */}
            <div className="md:hidden">
              <h2 className="text-lg font-bold text-white font-display capitalize">{currentView}</h2>
            </div>
          </div>

          <div className="flex items-center gap-3 md:gap-4">
            {/* Network Badge */}
            <div className={`hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold ${presaleConfig.network === 'mainnet-beta' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'}`}>
              <div className={`w-2 h-2 rounded-full ${presaleConfig.network === 'mainnet-beta' ? 'bg-emerald-400' : 'bg-yellow-400'} animate-pulse`}></div>
              {presaleConfig.network === 'mainnet-beta' ? 'Mainnet' : 'Devnet'}
            </div>
            <div className="relative hidden md:block">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input type="text" placeholder="Search..." className="bg-white/5 border border-white/10 rounded-full py-2 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-emerald-500/50 w-64 transition-all" />
            </div>
            <button
              onClick={() => setShowNotifications(true)}
              className="w-9 h-9 md:w-10 md:h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 relative"
            >
              <Bell size={18} />
              {notifications.some(n => !n.read) && <div className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full"></div>}
            </button>
            <div className="flex items-center gap-3 pl-2 md:pl-4 border-l border-white/10">
              <div className="text-right hidden md:block">
                <p className="text-xs text-slate-400">Wallet Balance</p>
                <p className="text-sm font-bold text-emerald-400">{solBalance.toFixed(4)} SOL</p>
              </div>
              <div className="w-9 h-9 md:w-10 md:h-10 rounded-full bg-gradient-to-r from-purple-500 to-indigo-500 p-0.5">
                <div className="w-full h-full rounded-full bg-[#020617] flex items-center justify-center">
                  <Wallet size={16} className="text-purple-400" />
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Scrollable Content Area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 relative z-10 custom-scrollbar">
          <div className="max-w-7xl mx-auto space-y-6">

            {/* --- VIEW: OVERVIEW --- */}
            {currentView === 'overview' && (
              <>
                {/* Web3 Live Stats Bar */}
                <div className="flex flex-wrap items-center gap-3 mb-2">
                  <ChainSelector currentChain="solana" />
                  <SolPriceTicker />
                  <NetworkStatus network={presaleConfig.network || 'devnet'} />
                  <div className="ml-auto hidden md:flex items-center gap-2">
                    <WalletDisplay address={userProfile?.walletAddress || ''} />
                    <VerifiedBadge isVerified={true} type="wallet" />
                    <NFTBadge tier={userProfile?.tierLevel || 'BRONZE'} size="sm" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
                  <Card className="bg-[#0a1512]/50 !p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <p className="text-slate-400 text-xs uppercase font-bold mb-1">Total WRC Allocation</p>
                        <h3 className="text-3xl font-bold text-white">{stats.total_wrc.toLocaleString()} <span className="text-lg text-emerald-500">WRC</span></h3>
                      </div>
                      <div className="bg-emerald-500/10 p-2 rounded-lg text-emerald-400"><Coins size={24} /></div>
                    </div>
                  </Card>

                  <Card className="bg-[#0a1512]/50 !p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <p className="text-slate-400 text-xs uppercase font-bold mb-1">Staked Amount</p>
                        <h3 className="text-3xl font-bold text-white">{stats.staked_wrc.toLocaleString()} <span className="text-lg text-emerald-500">WRC</span></h3>
                      </div>
                      <div className="bg-purple-500/10 p-2 rounded-lg text-purple-400"><Layers size={24} /></div>
                    </div>
                  </Card>

                  <Card className="bg-[#0a1512]/50 !p-6 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 blur-[40px] rounded-full"></div>
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <p className="text-slate-400 text-xs uppercase font-bold mb-1">Referral Earnings</p>
                        <h3 className="text-3xl font-bold text-white">${stats.referral_usd}</h3>
                      </div>
                      <div className="bg-blue-500/10 p-2 rounded-lg text-blue-400"><Users size={24} /></div>
                    </div>
                  </Card>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2 space-y-6">
                    {/* Gas Tracker Widget */}
                    <GasTracker network={presaleConfig.network || 'devnet'} />

                    <Card title="Recent Activity">
                      {/* Desktop Table */}
                      <div className="hidden md:block overflow-x-auto">
                        <table className="w-full text-sm text-left">
                          <thead className="text-xs text-slate-500 uppercase bg-white/5 rounded-lg">
                            <tr>
                              <th className="px-4 py-3 rounded-l-lg">Transaction</th>
                              <th className="px-4 py-3">Amount</th>
                              <th className="px-4 py-3">Value</th>
                              <th className="px-4 py-3">Status</th>
                              <th className="px-4 py-3 rounded-r-lg text-right">Time</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/5">
                            {(!history || history.length === 0) ? (
                              <tr><td colSpan={5} className="text-center py-4 text-slate-500">No transactions yet</td></tr>
                            ) : (
                              (history || []).map((tx, i) => (
                                <tr key={i} onClick={() => setSelectedTx(tx)} className="hover:bg-white/[0.02] transition cursor-pointer">
                                  <td className="px-4 py-4">
                                    <div className="flex items-center gap-3">
                                      <div className={`p-2 rounded-full ${tx.type === 'Buy' ? 'bg-emerald-500/20 text-emerald-400' : tx.type === 'Stake' ? 'bg-purple-500/20 text-purple-400' : tx.type === 'Unstake' ? 'bg-orange-500/20 text-orange-400' : 'bg-blue-500/20 text-blue-400'}`}>
                                        {tx.type === 'Buy' ? <ArrowDownLeft size={14} /> : tx.type === 'Unstake' ? <ArrowUpRight size={14} className="rotate-45" /> : <ArrowUpRight size={14} />}
                                      </div>
                                      <div>
                                        <p className="text-white font-bold">{tx.type} {tx.asset}</p>
                                        {tx.type === 'Buy' && tx.payoutWallet && tx.payoutWallet !== tx.userId && <p className="text-xs text-purple-400">Payout: {tx.payoutWallet.substring(0, 4)}...</p>}
                                      </div>
                                    </div>
                                  </td>
                                  <td className="px-4 py-4 text-slate-300 font-medium">{tx.amount} {tx.asset}</td>
                                  <td className="px-4 py-4 text-slate-400">{tx.value}</td>
                                  <td className="px-4 py-4">
                                    <span className="bg-emerald-500/10 text-emerald-400 px-2 py-1 rounded text-xs font-bold">{tx.status}</span>
                                  </td>
                                  <td className="px-4 py-4 text-right text-slate-500">{new Date(tx.createdAt).toLocaleDateString()}</td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>

                      {/* Mobile Cards */}
                      <div className="md:hidden space-y-3">
                        {(!history || history.length === 0) && <p className="text-center text-slate-500 py-2">No transactions yet</p>}
                        {(history || []).map((tx, i) => (
                          <div key={i} onClick={() => setSelectedTx(tx)} className="bg-white/5 p-4 rounded-xl border border-white/5 flex flex-col gap-2 active:scale-[0.98] transition">
                            <div className="flex justify-between items-center border-b border-white/5 pb-2 mb-1">
                              <div className="flex items-center gap-2">
                                <div className={`p-1.5 rounded-full ${tx.type === 'Buy' ? 'bg-emerald-500/20 text-emerald-400' : tx.type === 'Stake' ? 'bg-purple-500/20 text-purple-400' : 'bg-blue-500/20 text-blue-400'}`}>
                                  {tx.type === 'Buy' ? <ArrowDownLeft size={12} /> : <ArrowUpRight size={12} />}
                                </div>
                                <span className="font-bold text-white text-sm">{tx.type} {tx.asset}</span>
                              </div>
                              <span className="text-xs text-slate-500">{new Date(tx.createdAt).toLocaleDateString()}</span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-slate-400 text-sm">Amount</span>
                              <span className="text-white font-medium">{tx.amount} {tx.asset}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </Card>
                  </div>
                  <div className="lg:col-span-1">
                    <BuyWidget compact={true} />
                  </div>
                </div>
              </>
            )}

            {/* --- VIEW: BUY SECTION --- */}
            {currentView === 'buy' && (
              <div className="max-w-6xl mx-auto">
                <div className="mb-6 md:mb-8">
                  <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">Presale Stage 1 <span className="text-emerald-500">Live</span></h2>
                  <p className="text-slate-400 max-w-2xl text-sm md:text-base">Secure your WRC allocation at the lowest entry price. Prices increase in Stage 2.</p>
                </div>

                <div className="flex flex-col lg:grid lg:grid-cols-12 gap-6 md:gap-8">
                  {/* Left Column: Stats & Details */}
                  <div className="lg:col-span-7 space-y-6">
                    {/* Stage Info Card */}
                    <Card className="relative overflow-hidden !p-6 md:!p-8">
                      <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none"></div>

                      <div className="flex justify-between items-end mb-6">
                        <div>
                          <p className="text-emerald-400 font-bold uppercase tracking-widest text-xs mb-2">Current Batch</p>
                          <h3 className="text-3xl md:text-4xl font-bold text-white font-display">Stage 1</h3>
                        </div>
                        <div className="text-right">
                          <p className="text-slate-500 text-xs uppercase font-bold mb-1">Next Price</p>
                          <p className="text-lg md:text-xl font-bold text-slate-400 line-through decoration-emerald-500/50">0.02 SOL</p>
                        </div>
                      </div>

                      <div className="space-y-6">
                        <div>
                          <div className="flex justify-between text-sm mb-2">
                            <span className="text-white font-bold">Progress</span>
                            <span className="text-emerald-400 font-bold">{(presaleProgress.progress || 0).toFixed(1)}% Filled</span>
                          </div>
                          <ProgressBar progress={presaleProgress.progress || 0} />
                          <div className="flex justify-between text-xs text-slate-500 mt-2 font-mono">
                            <span>{(presaleProgress.totalSolRaised || presaleProgress.totalRaised || 0).toFixed(2)} SOL Raised</span>
                            <span>Target: {(presaleProgress.targetSol || 5000).toLocaleString()} SOL</span>
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-4 pt-6 border-t border-white/5">
                          <div>
                            <p className="text-slate-500 text-xs uppercase font-bold mb-1">Current Price</p>
                            <p className="text-xl md:text-2xl font-bold text-white">{(1 / presaleConfig.rate).toFixed(5)} SOL</p>
                          </div>
                          <div>
                            <p className="text-slate-500 text-xs uppercase font-bold mb-1">Min Buy</p>
                            <p className="text-xl md:text-2xl font-bold text-white">{presaleConfig.minBuy} SOL</p>
                          </div>
                          <div>
                            <p className="text-slate-500 text-xs uppercase font-bold mb-1">Participants</p>
                            <p className="text-xl md:text-2xl font-bold text-white">{presaleProgress.participants.toLocaleString()}</p>
                          </div>
                        </div>
                      </div>
                    </Card>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="bg-white/5 rounded-xl p-4 border border-white/5 flex items-start gap-3">
                        <div className="bg-emerald-500/20 text-emerald-400 p-2 rounded-lg shrink-0"><Lock size={20} /></div>
                        <div>
                          <h4 className="font-bold text-white text-sm">Vesting Period</h4>
                          <p className="text-xs text-slate-400 mt-1">10% TGE unlock, then linear vesting over 12 months.</p>
                        </div>
                      </div>
                      <div className="bg-white/5 rounded-xl p-4 border border-white/5 flex items-start gap-3">
                        <div className="bg-purple-500/20 text-purple-400 p-2 rounded-lg shrink-0"><Award size={20} /></div>
                        <div>
                          <h4 className="font-bold text-white text-sm">Bonus Rewards</h4>
                          <p className="text-xs text-slate-400 mt-1">Buy over 5 SOL to receive an exclusive NFT badge.</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Buy Widget */}
                  <div className="lg:col-span-5 space-y-6">
                    <BuyWidget />
                    {/* Live Activity Feed */}
                    <LiveActivityFeed network={presaleConfig.network || 'devnet'} />
                  </div>
                </div>
              </div>
            )}

            {/* --- VIEW: STAKING --- */}
            {currentView === 'staking' && (
              <div className="max-w-6xl mx-auto space-y-6 md:space-y-8">
                {/* Stats Row */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
                  {/* Stat 1: Total Staked */}
                  <Card className="bg-[#0a1512]/50 !p-6 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none"></div>
                    <div className="flex justify-between items-start mb-4 relative z-10">
                      <div>
                        <p className="text-slate-400 text-xs uppercase font-bold mb-1">My Staked Balance</p>
                        <h3 className="text-3xl font-bold text-white">{stats.staked_wrc.toLocaleString()} <span className="text-sm text-slate-500 font-medium">WRC</span></h3>
                      </div>
                      <div className="bg-emerald-500/10 p-2 rounded-lg text-emerald-400"><Lock size={24} /></div>
                    </div>
                    <div className="w-full bg-slate-800/50 h-1.5 rounded-full overflow-hidden mb-2">
                      <div className="bg-emerald-500 h-full w-3/4"></div>
                    </div>
                    <p className="text-xs text-slate-500">75% of portfolio locked</p>
                  </Card>
                  {/* Stat 2: Rewards */}
                  <Card className="bg-[#0a1512]/50 !p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <p className="text-slate-400 text-xs uppercase font-bold mb-1">Unclaimed Rewards</p>
                        <h3 className="text-3xl font-bold text-emerald-400">450.20 <span className="text-sm text-emerald-600 font-medium">WRC</span></h3>
                      </div>
                      <div className="bg-yellow-500/10 p-2 rounded-lg text-yellow-400"><Coins size={24} /></div>
                    </div>
                  </Card>
                  {/* Stat 3: APY */}
                  <Card className="bg-[#0a1512]/50 !p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <p className="text-slate-400 text-xs uppercase font-bold mb-1">Current APY</p>
                        <h3 className="text-3xl font-bold text-purple-400">12.4%</h3>
                      </div>
                      <div className="bg-purple-500/10 p-2 rounded-lg text-purple-400"><TrendingUp size={24} /></div>
                    </div>
                    <p className="text-xs text-slate-500">Next payout in 04:12:33</p>
                  </Card>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8">
                  {/* Main Action Card */}
                  <div className="lg:col-span-7">
                    <Card className="h-full">
                      {/* Tabs */}
                      <div className="flex p-1 bg-black/20 rounded-xl mb-8 border border-white/5">
                        <button
                          onClick={() => setStakeTab('stake')}
                          className={`flex-1 py-3 rounded-lg text-sm font-bold transition-all ${stakeTab === 'stake' ? 'bg-emerald-500 text-black shadow-lg' : 'text-slate-400 hover:text-white'}`}
                        >
                          Stake WRC
                        </button>
                        <button
                          onClick={() => setStakeTab('unstake')}
                          className={`flex-1 py-3 rounded-lg text-sm font-bold transition-all ${stakeTab === 'unstake' ? 'bg-red-500 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
                        >
                          Unstake
                        </button>
                      </div>

                      {/* Input */}
                      <div className="space-y-6">
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-400 font-bold">{stakeTab === 'stake' ? 'Amount to Stake' : 'Amount to Unstake'}</span>
                          <span className="text-slate-500">Available: {stats.total_wrc.toLocaleString()} WRC</span>
                        </div>

                        <div className="relative">
                          <input
                            type="number"
                            value={stakeAmount}
                            onChange={(e) => { setStakeAmount(e.target.value); setStakeError(""); }}
                            placeholder="0.00"
                            className={`w-full bg-white/5 border rounded-xl py-4 pl-4 pr-32 text-2xl font-bold text-white focus:outline-none transition ${stakeError ? 'border-red-500 focus:border-red-500' : 'border-white/10 focus:border-emerald-500/50'}`}
                          />
                          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                            <button onClick={() => { setStakeAmount(stats.total_wrc.toString()); setStakeError(""); }} className="px-2 py-1 rounded bg-white/10 text-xs font-bold hover:bg-white/20 transition">MAX</button>
                            <div className="px-2 py-1.5 rounded-lg border border-emerald-500/20 bg-emerald-500/10 text-emerald-400 font-bold text-sm">WRC</div>
                          </div>
                        </div>
                        {stakeError && <p className="text-red-400 text-xs font-medium flex items-center gap-1"><AlertCircle size={12} /> {stakeError}</p>}

                        {/* Lock Duration Selection (Only for Stake) */}
                        {stakeTab === 'stake' && (
                          <div className="space-y-3">
                            <p className="text-xs font-bold text-slate-400 uppercase">Lock Duration</p>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                              {[
                                { days: 0, label: 'Flexible', apy: '4%' },
                                { days: 30, label: '30 Days', apy: '8%' },
                                { days: 90, label: '90 Days', apy: '12%' },
                                { days: 180, label: '180 Days', apy: '25%' },
                              ].map((opt) => (
                                <div
                                  key={opt.days}
                                  onClick={() => setLockPeriod(opt.days)}
                                  className={`cursor-pointer border rounded-xl p-3 text-center transition-all duration-300 ${lockPeriod === opt.days ? 'bg-emerald-500/20 border-emerald-500 text-white' : 'bg-white/5 border-white/10 text-slate-500 hover:bg-white/10'}`}
                                >
                                  <p className="font-bold text-sm">{opt.label}</p>
                                  <p className={`text-xs mt-1 ${lockPeriod === opt.days ? 'text-emerald-400' : 'text-slate-500'}`}>{opt.apy} APY</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        <button
                          onClick={handleStake}
                          disabled={isStaking}
                          className={`w-full py-4 rounded-xl font-bold shadow-lg transition transform hover:-translate-y-0.5 flex items-center justify-center gap-2 ${isStaking ? 'opacity-50 cursor-not-allowed hover:translate-y-0' : ''} ${stakeTab === 'stake' ? 'bg-emerald-500 hover:bg-emerald-400 text-black shadow-[0_0_20px_rgba(16,185,129,0.3)]' : 'bg-red-500 hover:bg-red-400 text-white shadow-[0_0_20px_rgba(239,68,68,0.3)]'}`}
                        >
                          {isStaking ? (
                            <>
                              <Loader2 size={20} className="animate-spin" />
                              Processing...
                            </>
                          ) : (
                            stakeTab === 'stake' ? 'Confirm Staking' : 'Unstake & Claim'
                          )}
                        </button>
                      </div>
                    </Card>
                  </div>

                  {/* Right Column: Tier Info & History */}
                  <div className="lg:col-span-5 space-y-6">
                    <Card className="bg-gradient-to-br from-emerald-900/20 to-black border-emerald-500/30">
                      <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 border border-emerald-500/30 shrink-0">
                          <Award size={24} />
                        </div>
                        <div>
                          <h3 className="font-bold text-white text-lg">Gold Tier</h3>
                          <p className="text-xs text-emerald-400">Top 15% of Stakers</p>
                        </div>
                      </div>
                      <p className="text-sm text-slate-400 mb-4">
                        You are eligible for a 1.5x multiplier on all ecosystem rewards and early access to GameFi drops.
                      </p>
                    </Card>
                  </div>
                </div>
              </div>
            )}

            {/* --- VIEW: HOW TO BUY --- */}
            {currentView === 'howtobuy' && <HowToBuyView onNavigateToBuy={() => setCurrentView('buy')} />}

            {/* --- VIEW: REFERRALS --- */}
            {currentView === 'referrals' && <ReferralsView userProfile={userProfile} onToast={onToast} />}

            {/* --- VIEW: ADMIN --- */}
            {currentView === 'admin' && isAdmin && <AdminView onToast={onToast} userProfile={userProfile} />}

            {/* --- VIEW: SETTINGS --- */}
            {currentView === 'settings' && <SettingsView userProfile={userProfile} onToast={onToast} onUpdate={loadData} isAdmin={isAdmin} setAdminMode={setIsAdmin} />}

          </div>
        </main>
      </div>
    </div>
  );
}

// --- Landing Page Component ---

const LandingPage: React.FC<{ onLaunchApp: () => void, onToast: (msg: string, type?: 'success' | 'error' | 'info') => void }> = ({ onLaunchApp, onToast }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showConnectModal, setShowConnectModal] = useState(false);
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [referralFromUrl, setReferralFromUrl] = useState('');
  const [isPresaleLaunched, setIsPresaleLaunched] = useState(() => new Date() >= PRESALE_LAUNCH_DATE);
  const [presaleData, setPresaleData] = useState<any>({
    totalSolRaised: 0,
    totalWrcSold: 0,
    targetSol: 5000,
    progress: 0,
    participants: 0,
    wrcPrice: 0.0005,
    stage: 1
  });
  const [presaleRate, setPresaleRate] = useState(2000);

  // Check for referral code in URL
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const refCode = urlParams.get('ref');
    if (refCode) {
      setReferralFromUrl(refCode.toUpperCase());
      // Store in localStorage so it persists after login
      localStorage.setItem('wrc_referral', refCode.toUpperCase());
    }
  }, []);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Fetch presale progress on mount
  useEffect(() => {
    const fetchPresaleData = async () => {
      try {
        const data = await DashboardAPI.getPresaleProgress();
        if (data) setPresaleData(data);
        
        const config = await AdminAPI.getConfig();
        if (config?.rate) setPresaleRate(config.rate);
      } catch (e) {
        console.warn("Failed to fetch presale data for landing page");
      }
    };
    fetchPresaleData();
  }, []);

  const toggleMenu = () => setMobileMenuOpen(!mobileMenuOpen);

  const handleDemoLogin = () => {
    localStorage.setItem('wrc_token', 'demo_token');
    onLaunchApp();
    onToast("Entered Demo Mode", "info");
  };

  const handleConnect = async () => {
    setIsConnecting(true);

    const solana = (window as any).solana;

    // Check if Phantom Wallet is available
    if (solana && solana.isPhantom) {
      try {
        // 1. Connect to Phantom
        onToast("Connecting to Phantom...", "info");
        const response = await solana.connect();
        const walletAddress = response.publicKey.toString();

        onToast("Step 1/2: Requesting security challenge...", "info");

        // 2. Get Nonce from Backend
        const { nonce } = await AuthAPI.getNonce(walletAddress);

        onToast("Step 2/2: Please sign the message...", "info");

        // 3. Sign the nonce
        const message = new TextEncoder().encode(nonce);
        const { signature } = await solana.signMessage(message, "utf8");
        // Convert raw Uint8Array signature to base58 string for backend
        const signatureB58 = bs58.encode(signature);

        // 4. Verify on Backend and Get Token
        const { token } = await AuthAPI.login(walletAddress, signatureB58);

        // 5. Save Token
        localStorage.setItem('wrc_token', token);

        setIsConnecting(false);
        setShowConnectModal(false);
        onLaunchApp();
        onToast("Login Successful!", "success");
      } catch (error: any) {
        console.error(error);
        setIsConnecting(false);

        if (error.message && error.message.includes("Network Error")) {
          onToast("Cannot connect to backend server. Trying Demo Mode...", "error");
        } else if (error.message && error.message.includes("Failed to fetch")) {
          onToast("Server unavailable. Trying Demo Mode...", "info");
          handleDemoLogin();
        } else {
          onToast("Connection failed: " + error.message, "error");
        }
      }
    } else {
      setIsConnecting(false);
      onToast("Phantom Wallet not found. Please install it.", "error");
      window.open("https://phantom.app/", "_blank");
    }
  };

  return (
    <>
      {/* --- Modals --- */}
      <Modal isOpen={showVideoModal} onClose={() => setShowVideoModal(false)} title="The WRC Vision" maxWidth="max-w-4xl">
        <div className="aspect-video bg-black w-full rounded-lg border border-white/10 flex items-center justify-center relative overflow-hidden group">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1639322537228-f710d846310a?auto=format&fit=crop&q=80&w=1600')] bg-cover bg-center opacity-40"></div>
          <div className="relative z-10 text-center">
            <div className="w-16 h-16 md:w-20 md:h-20 bg-emerald-500 rounded-full flex items-center justify-center mb-4 mx-auto cursor-pointer hover:scale-110 transition shadow-[0_0_30px_rgba(16,185,129,0.5)]">
              <PlayCircle size={32} className="text-black ml-1 md:w-10 md:h-10" />
            </div>
            <p className="text-white font-bold text-sm md:text-base">Play Trailer (Demo Only)</p>
          </div>
        </div>
      </Modal>

      <Modal isOpen={showConnectModal} onClose={() => !isConnecting && setShowConnectModal(false)} title="Connect Wallet">
        {isConnecting ? (
          <div className="flex flex-col items-center justify-center py-12">
            <Loader2 size={48} className="text-emerald-500 animate-spin mb-4" />
            <p className="text-white font-bold text-lg">Authenticating...</p>
            <p className="text-slate-400 text-sm">Check your Phantom wallet to sign in.</p>
          </div>
        ) : (
          <>
            <div className="grid gap-4">
              <button
                onClick={handleConnect}
                className="flex items-center justify-between p-4 rounded-xl border border-white/10 transition-all bg-purple-500/10 hover:bg-purple-500/20 group"
              >
                <div className="flex items-center gap-4">
                  <span className="text-2xl">👻</span>
                  <div>
                    <span className="font-bold text-white block">Phantom Wallet</span>
                    <span className="text-xs text-slate-400">Solana</span>
                  </div>
                </div>
                <div className="w-2 h-2 rounded-full bg-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity shadow-[0_0_10px_#10b981]"></div>
              </button>
            </div>

            <div className="mt-4 border-t border-white/10 pt-4 text-center">
              <button onClick={handleDemoLogin} className="text-xs text-slate-500 hover:text-white underline">Skip (Demo Mode)</button>
            </div>

            <p className="text-center text-xs text-slate-500 mt-4">
              By connecting your wallet, you agree to our <a href="#" className="text-emerald-400 hover:underline">Terms of Service</a>.
            </p>
          </>
        )}
      </Modal>

      {/* --- Navigation --- */}
      <nav className={`fixed top-0 w-full z-50 transition-all duration-500 ${scrolled ? 'bg-[#020617]/90 backdrop-blur-xl border-b border-white/5 py-3 shadow-2xl' : 'bg-transparent py-4 md:py-6'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            {/* Logo */}
            <div className="flex items-center gap-3 group cursor-pointer">
              <div className="relative w-8 h-8 md:w-10 md:h-10">
                <div className="absolute inset-0 bg-emerald-500 rounded-xl blur opacity-40 group-hover:opacity-60 transition-opacity"></div>
                <div className="relative w-full h-full bg-gradient-to-br from-[#0a1f18] to-[#04100c] rounded-xl flex items-center justify-center border border-emerald-500/30">
                  <span className="text-emerald-400 font-bold text-lg md:text-xl font-display">W</span>
                </div>
              </div>
              <div>
                <span className="font-bold text-lg md:text-xl text-white tracking-tight font-display block leading-none">WRC</span>
                <span className="text-emerald-500 text-[8px] md:text-[10px] uppercase tracking-widest font-medium">Solana Protocol</span>
              </div>
            </div>

            {/* Desktop Menu */}
            <div className="hidden md:flex space-x-1 items-center bg-white/[0.03] p-1.5 rounded-full border border-white/10 backdrop-blur-2xl">
              {['Overview', 'Model', 'Tokenomics', 'Roadmap', 'Presale'].map((item) => (
                <a
                  key={item}
                  href={`#${item.toLowerCase()}`}
                  className="px-4 lg:px-6 py-2 text-sm font-medium text-slate-400 hover:text-white hover:bg-white/10 rounded-full transition-all duration-300"
                >
                  {item}
                </a>
              ))}
            </div>

            {/* CTA Buttons */}
            <div className="hidden md:flex items-center gap-4">
              <a href="#" className="text-sm font-medium text-slate-400 hover:text-white transition flex items-center gap-2 hidden lg:flex">
                Whitepaper <ExternalLink size={14} />
              </a>
              <button
                onClick={() => setShowConnectModal(true)}
                className="bg-emerald-500 hover:bg-emerald-400 hover:shadow-[0_0_20px_rgba(52,211,153,0.4)] text-black font-bold px-4 lg:px-6 py-2.5 rounded-lg transition-all transform hover:-translate-y-0.5 relative overflow-hidden group text-sm"
              >
                <span className="relative z-10 flex items-center gap-2">
                  <Wallet size={16} /> Connect Wallet
                </span>
                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
              </button>
            </div>

            {/* Mobile Menu Toggle */}
            <div className="md:hidden flex items-center">
              <button onClick={toggleMenu} className="text-white hover:text-emerald-400 transition p-2">
                {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#030810] border-b border-white/10 p-4 space-y-4 absolute w-full backdrop-blur-2xl animate-fade-in h-screen z-50 top-[60px]">
            {['Overview', 'Model', 'Tokenomics', 'Roadmap', 'Presale'].map((item) => (
              <a key={item} href={`#${item.toLowerCase()}`} onClick={toggleMenu} className="block text-slate-300 hover:text-emerald-400 py-3 border-b border-white/5 font-medium text-lg">
                {item}
              </a>
            ))}
            <button onClick={() => { toggleMenu(); setShowConnectModal(true); }} className="w-full bg-emerald-500 text-black py-4 rounded-lg font-bold mt-4 flex items-center justify-center gap-2">
              <Wallet size={20} /> Launch App
            </button>
          </div>
        )}
      </nav>

      {/* --- Hero Section --- */}
      <header className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden flex flex-col items-center justify-center text-center px-4">

        {/* Animated Background Blobs */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none -z-10">
          <div className="absolute top-0 left-1/4 w-[300px] md:w-[500px] h-[300px] md:h-[500px] bg-emerald-600/10 rounded-full blur-[80px] md:blur-[128px] animate-blob"></div>
          <div className="absolute top-1/2 right-1/4 w-[300px] md:w-[500px] h-[300px] md:h-[500px] bg-teal-600/10 rounded-full blur-[80px] md:blur-[128px] animate-blob animation-delay-2000"></div>
          <div className="absolute -bottom-32 left-1/2 w-[500px] md:w-[800px] h-[300px] md:h-[400px] bg-emerald-900/20 rounded-full blur-[80px] md:blur-[100px] -translate-x-1/2"></div>
          <div className="absolute inset-0 bg-grid-pattern opacity-30"></div>
        </div>

        <div className="relative z-10 max-w-5xl mx-auto w-full">
          {/* Status Chip */}
          {isPresaleLaunched ? (
            <div className="inline-flex flex-wrap justify-center items-center gap-2 md:gap-3 px-4 py-1.5 rounded-full border border-emerald-500/30 bg-emerald-950/40 text-emerald-300 text-xs md:text-sm font-medium mb-8 md:mb-10 backdrop-blur-md animate-fade-in-up">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
              <span className="tracking-wide">🚀 Presale Stage 1 is LIVE</span>
              <span className="hidden sm:inline h-4 w-px bg-emerald-500/30"></span>
              <span className="text-white font-bold">Price: 0.0005 SOL</span>
            </div>
          ) : (
            <div className="inline-flex flex-wrap justify-center items-center gap-2 md:gap-3 px-4 py-1.5 rounded-full border border-amber-500/30 bg-amber-950/40 text-amber-300 text-xs md:text-sm font-medium mb-8 md:mb-10 backdrop-blur-md animate-fade-in-up">
              <Timer size={14} className="animate-pulse" />
              <span className="tracking-wide">⏰ Presale Opening Soon!</span>
              <span className="hidden sm:inline h-4 w-px bg-amber-500/30"></span>
              <span className="text-white font-bold">Dec 3, 2025 Midnight</span>
            </div>
          )}

          <h1 className="text-4xl md:text-6xl lg:text-8xl font-bold text-white mb-6 md:mb-8 tracking-tighter leading-[1.1]">
            The <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-200">Revenue Engine</span> <br /> on Solana
          </h1>

          <p className="text-base md:text-xl text-slate-400 mb-10 md:mb-12 max-w-2xl mx-auto leading-relaxed px-4">
            WRC transforms passive holding into active ecosystem participation.
            Backed by <strong className="text-emerald-100">real revenue</strong> and <strong className="text-emerald-100">40,000+ active users</strong>.
          </p>

          {/* Referral Banner */}
          {referralFromUrl && (
            <div className="max-w-2xl mx-auto mb-6 bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4 flex items-center justify-center gap-3">
              <Gift size={20} className="text-emerald-400" />
              <span className="text-emerald-300 font-medium">
                You were referred! Code <span className="font-mono font-bold text-emerald-400">{referralFromUrl}</span> will be applied automatically.
              </span>
            </div>
          )}

          {/* Hero Countdown or Presale Widget */}
          {!isPresaleLaunched ? (
            <HeroCountdown targetDate={PRESALE_LAUNCH_DATE} />
          ) : (
            <div className="max-w-2xl mx-auto w-full bg-white/[0.03] backdrop-blur-xl border border-white/10 rounded-2xl p-4 md:p-6 mb-10 md:mb-12 shadow-2xl relative overflow-hidden group">
              {/* Widget Glow */}
              <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500/20 to-transparent opacity-0 group-hover:opacity-100 transition duration-700 blur-xl"></div>

              <div className="relative z-10">
                <div className="flex justify-between items-end mb-2">
                  <span className="text-slate-400 text-xs md:text-sm font-medium uppercase tracking-widest">Total Raised</span>
                  <span className="text-white font-bold text-lg md:text-xl"><span className="text-emerald-400">{(presaleData.totalSolRaised || presaleData.totalRaised || 0).toFixed(2)} SOL</span> <span className="text-slate-500 text-xs md:text-sm">/ {(presaleData.targetSol || 5000).toLocaleString()} SOL</span></span>
                </div>
                <ProgressBar progress={presaleData.progress || 0} />
                <div className="flex justify-between mt-2 text-[10px] md:text-xs text-slate-500 font-mono">
                  <span>{(presaleData.progress || 0).toFixed(1)}% Filled</span>
                  <span>1 SOL = {presaleRate.toLocaleString()} WRC</span>
                </div>
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-4 md:gap-5 justify-center items-center px-4 w-full sm:w-auto">
            {isPresaleLaunched ? (
              <button
                onClick={() => setShowConnectModal(true)}
                className="w-full sm:w-auto bg-white text-black hover:bg-emerald-50 px-8 py-4 rounded-xl font-bold text-lg shadow-[0_0_20px_rgba(255,255,255,0.3)] transition transform hover:-translate-y-1 flex items-center justify-center gap-2"
              >
                <Zap size={20} className="fill-black" /> Buy WRC Now
              </button>
            ) : (
              <button
                onClick={() => setShowConnectModal(true)}
                className="w-full sm:w-auto bg-gradient-to-r from-amber-500 to-orange-500 text-black hover:from-amber-400 hover:to-orange-400 px-8 py-4 rounded-xl font-bold text-lg shadow-[0_0_20px_rgba(245,158,11,0.3)] transition transform hover:-translate-y-1 flex items-center justify-center gap-2"
              >
                <Bell size={20} /> Get Notified When Live
              </button>
            )}
            <button
              onClick={() => setShowVideoModal(true)}
              className="w-full sm:w-auto glass-panel hover:bg-white/10 text-white border border-white/10 px-8 py-4 rounded-xl font-bold text-lg transition flex items-center justify-center gap-2"
            >
              <PlayCircle size={20} /> Watch Video
            </button>
          </div>
        </div>
      </header>

      {/* --- Stats Strip --- */}
      <div className="border-y border-white/5 bg-[#030810]/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 py-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-8">
            {[
              { label: "Active Users", value: "40,000+", icon: Users },
              { label: "Staking APY", value: "Up to 12%", icon: TrendingUp },
              { label: "Eco Partners", value: "15+", icon: Globe },
              { label: "Total Supply", value: "1 Billion", icon: Coins }
            ].map((stat, idx) => (
              <div key={idx} className="flex flex-col items-center text-center">
                <stat.icon size={24} className="text-emerald-500 mb-3" />
                <p className="text-2xl md:text-3xl font-bold text-white font-display mb-1">{stat.value}</p>
                <p className="text-[10px] md:text-xs text-slate-500 uppercase tracking-widest font-bold">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* --- Overview Section --- */}
      <Section id="overview" title="The Problem & Solution" subtitle="Why the old model of crowdfunding is broken">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          <Card className="border-red-500/10">
            <div className="flex items-center gap-4 mb-6">
              <div className="bg-red-500/10 p-3 rounded-lg text-red-500"><XCircle size={24} /></div>
              <h3 className="text-2xl font-bold text-white">The Legacy Model</h3>
            </div>
            <ul className="space-y-6">
              {[
                { title: "Single Point of Failure", desc: "If the one product fails, the token goes to zero." },
                { title: "Ghost Towns", desc: "Launching with zero users and hoping they come later." },
                { title: "No Real Utility", desc: "Token is only useful within a closed, small loop." }
              ].map((item, i) => (
                <li key={i} className="pl-4 border-l-2 border-red-500/20">
                  <strong className="text-red-200 block text-lg mb-1">{item.title}</strong>
                  <span className="text-slate-400 text-sm leading-relaxed">{item.desc}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card active>
            <div className="flex items-center gap-4 mb-6">
              <div className="bg-emerald-500/10 p-3 rounded-lg text-emerald-400"><CheckCircle size={24} /></div>
              <h3 className="text-2xl font-bold text-white">The WRC Standard</h3>
            </div>
            <ul className="space-y-6">
              {[
                { title: "Diversified Portfolio", desc: "One token backed by revenue from Health, Gaming, and SaaS." },
                { title: "Instant User Base", desc: "Plugged into 40,000+ existing users on Day 1." },
                { title: "Universal Currency", desc: "Spend, Stake, and Earn across multiple industries." }
              ].map((item, i) => (
                <li key={i} className="pl-4 border-l-2 border-emerald-500">
                  <strong className="text-white block text-lg mb-1">{item.title}</strong>
                  <span className="text-slate-400 text-sm leading-relaxed">{item.desc}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </Section>

      {/* --- Model Section --- */}
      <Section id="model" light title="The Crown Engine" subtitle="How capital flows through the ecosystem">
        <div className="relative mb-12 md:mb-20">
          {/* Connecting Line (Desktop) */}
          <div className="hidden lg:block absolute top-1/2 left-0 w-full h-0.5 bg-gradient-to-r from-transparent via-emerald-500/30 to-transparent -translate-y-1/2 z-0"></div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 relative z-10">
            {[
              { title: "Input Capital", subtitle: "Presale & Liquidity", icon: Wallet, color: "text-emerald-400", desc: "Initial raise funds development of high-yield platforms." },
              { title: "The Engine", subtitle: "Platform Development", icon: Layers, color: "text-white", desc: "Capital is deployed to scale MedTech & Gaming apps.", active: true },
              { title: "Value Output", subtitle: "Buybacks & Rewards", icon: TrendingUp, color: "text-teal-400", desc: "Profits are used to buy WRC and distribute to stakers." },
            ].map((step, idx) => (
              <div key={idx} className={`relative p-6 md:p-8 rounded-2xl border transition-all duration-300 ${step.active ? 'bg-[#0a1f18] border-emerald-500/50 shadow-[0_0_30px_rgba(16,185,129,0.15)] transform md:-translate-y-4' : 'bg-[#050c0f] border-white/5'}`}>
                {step.active && <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-emerald-600 text-white text-[10px] font-bold uppercase px-3 py-1 rounded-full tracking-widest">Core Mechanism</div>}
                <div className={`w-14 h-14 rounded-xl bg-white/5 flex items-center justify-center mb-6 mx-auto ${step.color}`}>
                  <step.icon size={28} />
                </div>
                <h3 className="text-xl font-bold text-center text-white mb-2">{step.title}</h3>
                <p className="text-center text-xs text-emerald-500 uppercase font-bold tracking-widest mb-4">{step.subtitle}</p>
                <p className="text-center text-slate-400 text-sm leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 max-w-5xl mx-auto">
          <StatBox label="Rev Share" value="30%" icon={Coins} sub="Of Platform Profits" delay={0} />
          <StatBox label="User Base" value="40K+" icon={Users} sub="Active Monthly" delay={100} />
          <StatBox label="Burn Rate" value="2.5%" icon={Zap} sub="Deflationary Supply" delay={200} />
        </div>
      </Section>

      {/* --- Ecosystem Detail Section --- */}
      <Section id="ecosystem" title="One Token. Limitless Utility." subtitle="The first cross-industry token connecting real-world applications">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ECOSYSTEM_FEATURES.map((feature, idx) => (
            <div key={idx} className="glass-panel p-6 md:p-8 rounded-2xl group hover:bg-white/[0.04] transition-all duration-300 hover:border-emerald-500/30">
              <div className="w-12 h-12 bg-gradient-to-br from-emerald-500/20 to-teal-500/10 rounded-lg flex items-center justify-center text-emerald-400 mb-6 group-hover:scale-110 transition-transform duration-300 border border-emerald-500/20">
                <feature.icon size={24} />
              </div>
              <h3 className="text-xl font-bold text-white mb-3 group-hover:text-emerald-300 transition-colors">{feature.title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{feature.desc}</p>
              <div className="mt-6 flex items-center text-emerald-500 text-sm font-bold opacity-0 group-hover:opacity-100 transition-opacity transform translate-x-[-10px] group-hover:translate-x-0">
                Learn more <ArrowRight size={14} className="ml-1" />
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* --- Growth Chart --- */}
      <Section id="growth" light title="Projected Growth" subtitle="Conservative estimates based on current partner pipeline">
        <div className="bg-[#020617] rounded-3xl p-6 md:p-12 border border-white/10 shadow-2xl relative overflow-hidden">
          {/* Chart Background Grid */}
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 md:gap-12 relative z-10">
            <div className="lg:col-span-1 flex flex-col justify-center">
              <h3 className="text-2xl font-bold text-white mb-4">The Network Effect</h3>
              <p className="text-slate-400 text-sm leading-relaxed mb-8">
                Unlike competitors starting from zero, WRC launches into an operational vacuum of need.
                Every new partner platform adds thousands of users instantly.
              </p>
              <div className="space-y-4">
                <div className="bg-emerald-950/30 p-4 rounded-xl border border-emerald-500/20">
                  <p className="text-xs text-emerald-400 uppercase font-bold mb-1">Current Status</p>
                  <p className="text-2xl font-bold text-white">40,000+ <span className="text-sm font-normal text-slate-400">Users</span></p>
                </div>
                <div className="bg-emerald-950/30 p-4 rounded-xl border border-emerald-500/20">
                  <p className="text-xs text-emerald-400 uppercase font-bold mb-1">12 Month Target</p>
                  <p className="text-2xl font-bold text-white">250,000+ <span className="text-sm font-normal text-slate-400">Users</span></p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-2 h-64 md:h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={USER_GROWTH_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff10" />
                  <XAxis dataKey="label" stroke="#64748b" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
                  <YAxis stroke="#64748b" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} tickFormatter={(value) => `${value / 1000}k`} />
                  <RechartsTooltip
                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px', color: '#fff' }}
                    itemStyle={{ color: '#34d399' }}
                    cursor={{ stroke: '#ffffff20', strokeWidth: 2 }}
                  />
                  <Area type="monotone" dataKey="users" stroke="#10B981" strokeWidth={3} fillOpacity={1} fill="url(#colorUsers)" activeDot={{ r: 6, strokeWidth: 0, fill: '#fff' }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </Section>

      {/* --- Tokenomics --- */}
      <Section id="tokenomics" title="Tokenomics" subtitle="Designed for sustainability and long-term value accrual">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12 items-center">
          <div className="relative">
            <div className="glass-panel p-2 rounded-full aspect-square relative max-w-xs md:max-w-md mx-auto shadow-[0_0_50px_rgba(16,185,129,0.1)]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={TOKENOMICS_DATA}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={2}
                    dataKey="value"
                    stroke="none"
                  >
                    {TOKENOMICS_DATA.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <RechartsTooltip contentStyle={{ backgroundColor: '#020617', borderColor: '#333', borderRadius: '8px', color: '#fff' }} />
                </PieChart>
              </ResponsiveContainer>
              {/* Center Label */}
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
                <div className="font-bold text-white text-3xl md:text-4xl font-display">1B</div>
                <div className="text-[10px] md:text-xs text-emerald-400 uppercase tracking-widest font-bold">Total Supply</div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            {/* Added Vision Paragraph */}
            <div className="bg-white/5 p-6 rounded-xl border border-white/5 mb-2">
              <h4 className="text-emerald-400 font-bold mb-2 flex items-center gap-2">
                <TrendingUp size={16} /> Vision & Sustainability
              </h4>
              <p className="text-slate-300 text-sm leading-relaxed">
                The WRC tokenomics model is engineered for longevity, prioritizing
                <strong className="text-emerald-400"> sustainable growth</strong> over short-term speculation.
                By channeling revenue from our ecosystem platforms into strategic
                <strong className="text-emerald-400"> buyback and burn</strong> initiatives, we create
                perpetual deflationary pressure. This mechanism, combined with high-yield staking rewards,
                ensures that value accrues directly to holders as the network expands.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {[
                { label: "Token Name", val: "WRC Token" },
                { label: "Ticker", val: "WRC" },
                { label: "Network", val: "Solana" },
                { label: "Contract", val: "Verified" },
              ].map((item, i) => (
                <div key={i} className="bg-white/5 p-4 rounded-xl border border-white/5">
                  <p className="text-slate-500 text-xs uppercase font-bold mb-1">{item.label}</p>
                  <p className="text-white font-bold text-sm md:text-base">{item.val}</p>
                </div>
              ))}
            </div>

            <Card className="bg-emerald-900/10">
              <h4 className="font-bold text-emerald-100 mb-4 flex items-center gap-2"><Shield size={18} className="text-emerald-400" /> Vested Allocation</h4>
              <div className="space-y-4">
                {TOKENOMICS_DATA.slice(0, 4).map((item, i) => (
                  <div key={i}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-slate-300">{item.name}</span>
                      <span className="text-white font-bold">{item.value}%</span>
                    </div>
                    <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${item.value}%`, backgroundColor: item.color }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </Section>

      {/* --- Presale Cards --- */}
      <Section id="presale" title="Presale Rounds" light subtitle="Secure your allocation at the lowest possible entry price">
        {/* Countdown Banner if not launched */}
        {!isPresaleLaunched && (
          <div className="max-w-2xl mx-auto mb-12 bg-gradient-to-br from-amber-950/50 to-orange-950/30 border border-amber-500/30 rounded-2xl p-6 md:p-8">
            <div className="text-center mb-6">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-400 text-xs font-bold mb-3">
                <Timer size={14} className="animate-pulse" />
                <span>COMING SOON</span>
              </div>
              <h3 className="text-xl md:text-2xl font-bold text-white mb-2">🔥 Round 1 Opens at Midnight!</h3>
              <p className="text-slate-400 text-sm">December 3, 2025 at 00:00 (UTC+7 Thailand Time)</p>
            </div>
            <CountdownTimer targetDate={PRESALE_LAUNCH_DATE} onComplete={() => setIsPresaleLaunched(true)} />
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {PRESALE_ROUNDS.map((round, idx) => {
            const isActive = idx === 0 && isPresaleLaunched;
            const isUpcoming = idx === 0 && !isPresaleLaunched;

            return (
              <div key={idx} className={`relative group transition-all duration-500 ${isActive ? 'scale-105 z-10' : isUpcoming ? 'scale-105 z-10' : 'opacity-80 hover:opacity-100 hover:-translate-y-2'}`}>

                {/* Active Card Pulsing Glow */}
                {isActive && (
                  <div className="absolute -inset-0.5 bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-400 rounded-2xl opacity-20 blur-lg group-hover:opacity-50 group-hover:blur-xl transition-all duration-700 animate-pulse"></div>
                )}

                {/* Upcoming Card Glow */}
                {isUpcoming && (
                  <div className="absolute -inset-0.5 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-400 rounded-2xl opacity-20 blur-lg group-hover:opacity-50 group-hover:blur-xl transition-all duration-700 animate-pulse"></div>
                )}

                {/* Inactive Card Hover Glow */}
                {!isActive && !isUpcoming && (
                  <div className="absolute -inset-0.5 bg-emerald-500/20 rounded-2xl opacity-0 blur-md group-hover:opacity-100 transition-all duration-500"></div>
                )}

                {isActive && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-emerald-500 to-teal-400 text-black text-xs font-bold px-4 py-1 rounded-full shadow-[0_0_20px_rgba(16,185,129,0.4)] z-30 flex items-center gap-1">
                    <span className="animate-pulse w-2 h-2 bg-black rounded-full"></span> 🚀 LIVE NOW
                  </div>
                )}

                {isUpcoming && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-amber-500 to-orange-400 text-black text-xs font-bold px-4 py-1 rounded-full shadow-[0_0_20px_rgba(245,158,11,0.4)] z-30 flex items-center gap-1">
                    <Timer size={12} className="animate-pulse" /> OPENING SOON
                  </div>
                )}

                <div className={`h-full bg-[#0a1210] rounded-2xl overflow-hidden border ${isActive ? 'border-emerald-500/50 shadow-[0_0_40px_rgba(16,185,129,0.15)]' : isUpcoming ? 'border-amber-500/50 shadow-[0_0_40px_rgba(245,158,11,0.15)]' : 'border-white/10 group-hover:border-emerald-500/30'} relative flex flex-col z-20`}>
                  <div className={`h-2 w-full bg-gradient-to-r ${isUpcoming ? 'from-amber-500 to-orange-500' : round.color}`}></div>

                  <div className="p-6 md:p-8 flex-1 flex flex-col">
                    <div className="flex justify-between items-start mb-6">
                      <h3 className="font-bold text-white text-xl">{round.name}</h3>
                      <div className={`bg-white/5 p-2 rounded-lg border border-white/5 group-hover:scale-110 transition-transform duration-300 ${isUpcoming ? 'text-amber-400' : 'text-emerald-400'}`}>
                        {isActive ? <Rocket size={20} /> : isUpcoming ? <Timer size={20} className="animate-pulse" /> : (idx < 0 ? <CheckCircle size={20} /> : <div className="w-5 h-5 rounded-full border-2 border-slate-600"></div>)}
                      </div>
                    </div>

                    <div className="space-y-5 flex-1">
                      <div>
                        <p className="text-slate-500 text-xs uppercase font-bold mb-1">Price</p>
                        <p className="font-display font-bold text-3xl text-white">{round.price}</p>
                      </div>

                      <div className="space-y-2">
                        <div className="flex justify-between text-xs text-slate-400">
                          <span>Progress</span>
                          <span>{isActive ? "0%" : "0%"}</span>
                        </div>
                        <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                          <div className={`h-full rounded-full bg-gradient-to-r ${round.color}`} style={{ width: '0%' }}></div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 border-t border-white/5 pt-5">
                        <div>
                          <p className="text-slate-500 text-xs mb-1">Allocation</p>
                          <p className="text-slate-200 font-medium text-sm">{round.allocation}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-slate-500 text-xs mb-1">Target Raise</p>
                          <p className="text-emerald-400 font-medium text-sm">{round.raise}</p>
                        </div>
                      </div>
                    </div>

                    {isActive ? (
                      <button
                        onClick={() => setShowConnectModal(true)}
                        className="w-full mt-8 py-4 rounded-xl font-bold transition duration-300 flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-black shadow-[0_0_20px_rgba(16,185,129,0.4)]"
                      >
                        <Zap size={18} /> Join Presale Now
                      </button>
                    ) : isUpcoming ? (
                      <button
                        onClick={() => setShowConnectModal(true)}
                        className="w-full mt-8 py-4 rounded-xl font-bold transition duration-300 flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-black shadow-[0_0_20px_rgba(245,158,11,0.4)]"
                      >
                        <Bell size={18} /> Get Notified
                      </button>
                    ) : (
                      <button
                        disabled
                        className="w-full mt-8 py-4 rounded-xl font-bold transition duration-300 flex items-center justify-center gap-2 bg-white/5 text-slate-500 cursor-not-allowed"
                      >
                        Coming Soon
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Section>

      {/* --- Footer --- */}
      <footer className="bg-[#020617] border-t border-white/5 py-12 md:py-20">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h2 className="text-2xl font-bold text-white mb-6">WRC Protocol</h2>
          <div className="flex justify-center gap-6 mb-8">
            {[Twitter, Facebook, Linkedin, Github].map((Icon, i) => (
              <a key={i} href="#" className="text-slate-500 hover:text-white transition"><Icon size={24} /></a>
            ))}
          </div>
          <p className="text-slate-500 text-sm">© 2024 WRC Protocol. All rights reserved.</p>
        </div>
      </footer>
    </>
  );
};

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [toasts, setToasts] = useState<ToastMsg[]>([]);

  useEffect(() => {
    // Check if user is already authenticated
    const checkAuth = async () => {
      const isAuth = AuthAPI.isAuthenticated();
      if (isAuth) {
        // Validate token validity by fetching profile
        try {
          const profile = await UserAPI.getProfile();
          if (profile) {
            setIsAuthenticated(true);
          } else {
            // Profile returned null (401/403) - token invalid
            AuthAPI.logout();
            setIsAuthenticated(false);
          }
        } catch (e: any) {
          // If backend is down but we have token, allow as authenticated
          // The dashboard will show demo/cached data
          console.warn('Backend check failed, allowing cached session:', e.message);
          setIsAuthenticated(true);
        }
      }
    };
    checkAuth();
  }, []);

  const addToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => removeToast(id), 5000);
  };

  const removeToast = (id: number) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const handleLogin = () => {
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    AuthAPI.logout();
    setIsAuthenticated(false);
    addToast("Logged out successfully", "info");
  };

  return (
    <div className="bg-[#020617] min-h-screen text-slate-200 font-sans selection:bg-emerald-500/30">
      {isAuthenticated ? (
        <Dashboard onLogout={handleLogout} onToast={addToast} />
      ) : (
        <LandingPage onLaunchApp={handleLogin} onToast={addToast} />
      )}
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </div>
  );
};

export default App;