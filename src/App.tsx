import React, { useState } from 'react';
import { 
  TrendingUp, 
  ShieldAlert, 
  Zap, 
  BarChart3, 
  ArrowRight, 
  AlertTriangle, 
  Coins, 
  Layers,
  Activity,
  Info,
  Percent,
  ChevronRight,
  ShieldCheck,
  Briefcase,
  Target,
  Globe,
  Gavel
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
  Line,
  Cell
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Utility for tailwind classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Mock data for the rate hike scenario
const rateData = [
  { month: 'Month 0', rate: 3.0, costOfFunds: 3.5, spread: 4.5 },
  { month: 'Month 1', rate: 4.0, costOfFunds: 4.6, spread: 4.2 },
  { month: 'Month 2', rate: 5.2, costOfFunds: 5.8, spread: 3.8 },
  { month: 'Month 3', rate: 6.5, costOfFunds: 7.2, spread: 3.2 },
  { month: 'Month 4', rate: 7.8, rate12: 10.0, costOfFunds: 8.5, spread: 2.8 },
  { month: 'Month 5', rate: 8.5, rate12: 11.0, costOfFunds: 9.3, spread: 2.5 },
  { month: 'Month 6', rate: 9.0, rate12: 12.0, costOfFunds: 10.0, spread: 2.0 },
  { month: 'STRESS', rate: 12.0, rate12: 15.0, costOfFunds: 18.0, spread: -8.0 },
];

const strategies = [
  {
    id: 'pivot',
    title: 'Jurisdictional Pivot (Non-EU)',
    icon: <Globe className="w-5 h-5" />,
    description: 'Immediate relocation of tokenization engine to UK, UAE, or Singapore jurisdictions.',
    actions: [
      'Incorporate offshore SPVs in ADGM (UAE) or Singapore.',
      'Transition EU clients to "Digital Receivables" (non-tokenized) via traditional SPVs.',
      'Halt all EU-based tokenized R&D and marketing spend.'
    ],
    impact: 'Critical',
    priority: 'Immediate'
  },
  {
    id: 'pricing',
    title: 'Dynamic Pricing Pivot',
    icon: <Percent className="w-5 h-5" />,
    description: 'Shift from fixed discount rates to floating-rate factoring models indexed to EURIBOR + Risk Premium.',
    actions: [
      'Implement real-time pricing engine linked to ECB benchmarks.',
      'Renegotiate existing long-term contracts with rate-adjustment clauses.',
      'Increase target spread to 500bps to buffer against volatility.'
    ],
    impact: 'High',
    priority: 'Critical'
  },
  {
    id: 'capital',
    title: 'Capital Structure Re-weighting',
    icon: <Layers className="w-5 h-5" />,
    description: 'De-leverage traditional bank debt and shift towards a tiered tokenized equity/debt hybrid model.',
    actions: [
      'Target 40% Equity buffer to absorb potential SME defaults.',
      'Limit traditional bank debt to <5% of total liabilities.',
      'Structure 45% as Senior Tokenized Debt (benchmark-linked).'
    ],
    impact: 'High',
    priority: 'Critical'
  },
  {
    id: 'ops',
    title: 'Efficiency-Led Expansion',
    icon: <Zap className="w-5 h-5" />,
    description: 'Reconciling 40% non-core cuts with doubled R&D to automate entry into 5 new markets.',
    actions: [
      'R&D: Double budget to build "Auto-Compliance" for EU market entry.',
      'Marketing: 90% cut to traditional ads; pivot to organic/viral growth.',
      'Expansion: Use "Expansion Tranche" tokens to fund new market liquidity.',
      'Personnel: Replace manual underwriters with AI (70% cost saving).'
    ],
    impact: 'Extreme',
    priority: 'Critical'
  }
];

const costReductionData = [
  { category: 'Personnel', current: 100, target: 50, color: '#34d399' },
  { category: 'Marketing', current: 100, target: 10, color: '#fbbf24' },
  { category: 'Cloud/Infra', current: 100, target: 40, color: '#22d3ee' },
  { category: 'R&D (Growth)', current: 100, target: 200, color: '#8b5cf6' },
];

const allocationData = [
  { name: 'Option A: Growth', value: 15, color: '#fbbf24', desc: 'Targeted Expansion' },
  { name: 'Option B: Technology', value: 15, color: '#22d3ee', desc: 'Efficiency Engine' },
  { name: 'Option C: Stability', value: 20, color: '#34d399', desc: 'Debt Reduction' },
];

const capStructureData = [
  { name: 'Traditional Bank Debt', pre: 35, post: 5, color: '#f43f5e' },
  { name: 'Senior Tokenized Debt', pre: 40, post: 45, color: '#34d399' },
  { name: 'Junior Tokenized Debt', pre: 10, post: 10, color: '#fbbf24' },
  { name: 'Equity / Reserves', pre: 15, post: 40, color: '#22d3ee' },
];

const MetricCard = ({ title, value, change, icon, trend }: { title: string, value: string, change: string, icon: React.ReactNode, trend: 'up' | 'down' }) => (
  <div className="glass-card p-6 flex flex-col gap-4">
    <div className="flex justify-between items-start">
      <div className="p-2 bg-zinc-800 rounded-lg text-emerald-400">
        {icon}
      </div>
      <div className={cn(
        "text-xs font-medium px-2 py-1 rounded-full",
        trend === 'up' ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"
      )}>
        {change}
      </div>
    </div>
    <div>
      <p className="text-zinc-400 text-sm font-medium">{title}</p>
      <h3 className="text-2xl font-bold mt-1">{value}</h3>
    </div>
  </div>
);

export default function App() {
  const [selectedStrategy, setSelectedStrategy] = useState(strategies[0].id);
  const [simRate, setSimRate] = useState(9);
  const [simSpread, setSimSpread] = useState(3);
  const [activeView, setActiveView] = useState<'rates' | 'capital' | 'costs' | 'allocation'>('rates');

  // WACC Calculator State
  const [waccInputs, setWaccInputs] = useState({
    rf: 3,
    mp: 5,
    beta: 1.2,
    rd: 6,
    tax: 25,
    debt: 40,
    equity: 60
  });

  const costOfEquity = waccInputs.rf + (waccInputs.beta * waccInputs.mp);
  const afterTaxDebt = waccInputs.rd * (1 - (waccInputs.tax / 100));
  const totalCap = waccInputs.debt + waccInputs.equity;
  const wacc = ((waccInputs.equity / totalCap) * costOfEquity) + ((waccInputs.debt / totalCap) * afterTaxDebt);

  const currentStrategy = strategies.find(s => s.id === selectedStrategy)!;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 p-4 md:p-8 lg:p-12">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-emerald-400 font-mono text-sm tracking-widest uppercase">
              <Activity className="w-4 h-4" />
              Crisis Management Protocol
            </div>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
              CFO Strategic <span className="gradient-text">Response Dashboard</span>
            </h1>
            <div className="flex items-center gap-2 p-2 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-emerald-400 text-xs font-bold">
              <Activity className="w-4 h-4" />
              STRATEGIC HYBRID ALLOCATION: BALANCED GROWTH
            </div>
            <p className="text-zinc-400 max-w-2xl">
              Scenario: +2% Rates / 8% Inflation. 
              Strategic focus: Balancing aggressive automation with targeted expansion and debt reduction.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex -space-x-2">
              {[1, 2, 3].map(i => (
                <div key={i} className="w-8 h-8 rounded-full border-2 border-zinc-950 bg-zinc-800 flex items-center justify-center text-[10px] font-bold">
                  {String.fromCharCode(64 + i)}
                </div>
              ))}
            </div>
            <span className="text-xs text-zinc-500 font-medium">Executive Board Active</span>
          </div>
        </header>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard 
            title="Cost of Funds (Projected)"
            value="10.0%"
            change="+233%"
            icon={<TrendingUp className="w-5 h-5" />}
            trend="up"
          />
          <MetricCard 
            title="Liquidity Coverage Ratio"
            value="1.2x"
            change="-45%"
            icon={<ShieldAlert className="w-5 h-5" />}
            trend="down"
          />
          <MetricCard 
            title="Net Interest Margin"
            value="2.0%"
            change="-55%"
            icon={<BarChart3 className="w-5 h-5" />}
            trend="down"
          />
          <MetricCard 
            title="Regulatory Risk Index"
            value="MAX"
            change="CRITICAL"
            icon={<Gavel className="w-5 h-5" />}
            trend="up"
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Chart Section */}
          <div className="lg:col-span-2 space-y-6">
            <div className="glass-card p-6 h-[450px]">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-lg font-semibold">
                    {activeView === 'rates' ? 'Interest Rate Trajectory' : 'Capital Structure Optimization'}
                  </h3>
                  <p className="text-xs text-zinc-500">
                    {activeView === 'rates' ? '6-Month Stress Test Projection' : 'Pre-Crisis vs. Recommended Post-Crisis'}
                  </p>
                </div>
                <div className="flex gap-2 p-1 bg-zinc-800 rounded-lg">
                  <button 
                    onClick={() => setActiveView('rates')}
                    className={cn(
                      "px-3 py-1 text-[10px] font-bold uppercase rounded-md transition-all",
                      activeView === 'rates' ? "bg-emerald-500 text-zinc-950" : "text-zinc-400 hover:text-zinc-200"
                    )}
                  >
                    Rates
                  </button>
                  <button 
                    onClick={() => setActiveView('capital')}
                    className={cn(
                      "px-3 py-1 text-[10px] font-bold uppercase rounded-md transition-all",
                      activeView === 'capital' ? "bg-emerald-500 text-zinc-950" : "text-zinc-400 hover:text-zinc-200"
                    )}
                  >
                    Capital
                  </button>
                  <button 
                    onClick={() => setActiveView('costs')}
                    className={cn(
                      "px-3 py-1 text-[10px] font-bold uppercase rounded-md transition-all",
                      activeView === 'costs' ? "bg-emerald-500 text-zinc-950" : "text-zinc-400 hover:text-zinc-200"
                    )}
                  >
                    Costs
                  </button>
                  <button 
                    onClick={() => setActiveView('allocation')}
                    className={cn(
                      "px-3 py-1 text-[10px] font-bold uppercase rounded-md transition-all",
                      activeView === 'allocation' ? "bg-emerald-500 text-zinc-950" : "text-zinc-400 hover:text-zinc-200"
                    )}
                  >
                    Allocation
                  </button>
                </div>
              </div>

              <div className="h-[80%]">
                <ResponsiveContainer width="100%" height="100%">
                  {activeView === 'rates' ? (
                    <AreaChart data={rateData}>
                      <defs>
                        <linearGradient id="colorRate" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#34d399" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#34d399" stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="colorFunds" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#22d3ee" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                      <XAxis 
                        dataKey="month" 
                        stroke="#52525b" 
                        fontSize={10} 
                        tickLine={false} 
                        axisLine={false} 
                      />
                      <YAxis 
                        stroke="#52525b" 
                        fontSize={10} 
                        tickLine={false} 
                        axisLine={false} 
                        tickFormatter={(v) => `${v}%`}
                      />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '8px', fontSize: '12px' }}
                        itemStyle={{ padding: '2px 0' }}
                      />
                      <Area type="monotone" dataKey="rate" stroke="#34d399" fillOpacity={1} fill="url(#colorRate)" strokeWidth={2} />
                      <Area type="monotone" dataKey="costOfFunds" stroke="#22d3ee" fillOpacity={1} fill="url(#colorFunds)" strokeWidth={2} />
                      <Area type="monotone" dataKey="spread" stroke="#fb7185" fillOpacity={0} strokeWidth={2} />
                    </AreaChart>
                  ) : activeView === 'capital' ? (
                    <BarChart data={capStructureData} layout="vertical" margin={{ left: 40 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#27272a" horizontal={false} />
                      <XAxis type="number" hide />
                      <YAxis 
                        dataKey="name" 
                        type="category" 
                        stroke="#52525b" 
                        fontSize={10} 
                        width={120}
                        tickLine={false} 
                        axisLine={false} 
                      />
                      <Tooltip 
                        cursor={{ fill: 'transparent' }}
                        contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '8px', fontSize: '12px' }}
                      />
                      <Legend verticalAlign="top" align="right" height={36} iconType="circle" />
                      <Bar dataKey="pre" name="Pre-Crisis (%)" fill="#3f3f46" radius={[0, 4, 4, 0]} barSize={20} />
                      <Bar dataKey="post" name="Post-Crisis (%)" fill="#34d399" radius={[0, 4, 4, 0]} barSize={20} />
                    </BarChart>
                  ) : activeView === 'costs' ? (
                    <BarChart data={costReductionData} layout="vertical" margin={{ left: 40 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#27272a" horizontal={false} />
                      <XAxis type="number" domain={[0, 100]} hide />
                      <YAxis 
                        dataKey="category" 
                        type="category" 
                        stroke="#52525b" 
                        fontSize={10} 
                        width={100}
                        tickLine={false} 
                        axisLine={false} 
                      />
                      <Tooltip 
                        cursor={{ fill: 'transparent' }}
                        contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '8px', fontSize: '12px' }}
                      />
                      <Legend verticalAlign="top" align="right" height={36} iconType="circle" />
                      <Bar dataKey="current" name="Current Spend" fill="#3f3f46" radius={[0, 4, 4, 0]} barSize={20} />
                      <Bar dataKey="target" name="Target Spend" fill="#f43f5e" radius={[0, 4, 4, 0]} barSize={20} />
                    </BarChart>
                  ) : (
                    <div className="flex flex-col h-full justify-center">
                      <div className="grid grid-cols-3 gap-4 mb-8">
                        {allocationData.map((item) => (
                          <div key={item.name} className="p-4 bg-zinc-900/50 border border-zinc-800 rounded-xl text-center">
                            <div className="text-2xl font-bold mb-1" style={{ color: item.color }}>€{item.value}M</div>
                            <div className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">{item.name}</div>
                            <div className="text-[10px] text-zinc-500 italic mt-1">{item.desc}</div>
                          </div>
                        ))}
                      </div>
                      <BarChart data={allocationData} layout="vertical" margin={{ left: 40 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#27272a" horizontal={false} />
                        <XAxis type="number" domain={[0, 30]} hide />
                        <YAxis 
                          dataKey="name" 
                          type="category" 
                          stroke="#52525b" 
                          fontSize={10} 
                          width={120}
                          tickLine={false} 
                          axisLine={false} 
                        />
                        <Tooltip 
                          cursor={{ fill: 'transparent' }}
                          contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '8px', fontSize: '12px' }}
                        />
                        <Bar dataKey="value" name="Allocation (€M)" radius={[0, 4, 4, 0]} barSize={30}>
                          {allocationData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </div>
                  )}
                </ResponsiveContainer>
              </div>
            </div>

            {/* Strategy Selector */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {strategies.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSelectedStrategy(s.id)}
                  className={cn(
                    "glass-card p-4 text-left transition-all duration-300 group",
                    selectedStrategy === s.id ? "border-emerald-500/50 bg-emerald-500/5" : "hover:border-zinc-700"
                  )}
                >
                  <div className="flex items-start justify-between">
                    <div className={cn(
                      "p-2 rounded-lg mb-3 transition-colors",
                      selectedStrategy === s.id ? "bg-emerald-500 text-zinc-950" : "bg-zinc-800 text-zinc-400 group-hover:text-zinc-200"
                    )}>
                      {s.icon}
                    </div>
                    <div className={cn(
                      "text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded",
                      s.priority === 'Critical' ? "bg-rose-500/20 text-rose-400" : "bg-zinc-800 text-zinc-500"
                    )}>
                      {s.priority}
                    </div>
                  </div>
                  <h4 className="font-semibold mb-1">{s.title}</h4>
                  <p className="text-xs text-zinc-500 line-clamp-2">{s.description}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Sidebar Section */}
          <div className="space-y-6">
            {/* Strategy Detail */}
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedStrategy}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="glass-card p-6 space-y-6"
              >
                <div className="flex items-center gap-3 pb-4 border-b border-zinc-800">
                  <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg">
                    {currentStrategy.icon}
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">{currentStrategy.title}</h3>
                    <p className="text-xs text-zinc-500">Impact: {currentStrategy.impact}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="text-xs font-bold uppercase tracking-widest text-zinc-400">Action Items</h4>
                  <ul className="space-y-3">
                    {currentStrategy.actions.map((action, i) => (
                      <li key={i} className="flex gap-3 text-sm text-zinc-300">
                        <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                        {action}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4">
                  <button className="w-full py-3 bg-zinc-100 text-zinc-950 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-white transition-colors">
                    Execute Protocol
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Stress Simulator */}
            <div className="glass-card p-6 space-y-6 border-rose-500/20">
              <div className="flex items-center gap-2 text-rose-400">
                <AlertTriangle className="w-5 h-5" />
                <h3 className="font-bold">Sensitivity Analysis</h3>
              </div>
              
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-zinc-500">ECB Rate</span>
                    <span className="font-mono text-emerald-400">{simRate}%</span>
                  </div>
                  <input 
                    type="range" 
                    min="3" 
                    max="15" 
                    value={simRate} 
                    onChange={(e) => setSimRate(Number(e.target.value))}
                    className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-zinc-500">Target Spread</span>
                    <span className="font-mono text-cyan-400">{simSpread}%</span>
                  </div>
                  <input 
                    type="range" 
                    min="1" 
                    max="8" 
                    step="0.5"
                    value={simSpread} 
                    onChange={(e) => setSimSpread(Number(e.target.value))}
                    className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                  />
                </div>
              </div>

              <div className="p-4 bg-zinc-950 rounded-xl border border-zinc-800 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-zinc-400">Required Factoring Yield</span>
                  <span className="text-lg font-bold">{(simRate + 1 + simSpread).toFixed(1)}%</span>
                </div>
                <p className="text-[10px] text-zinc-500 italic">
                  *Assuming 100bps platform fee and risk-adjusted cost of funds.
                </p>
              </div>
            </div>

            {/* WACC Calculator Widget */}
            <div className="glass-card p-6 space-y-4">
              <div className="flex items-center gap-2 text-cyan-400">
                <BarChart3 className="w-5 h-5" />
                <h3 className="font-bold">WACC Calculator</h3>
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] text-zinc-500 uppercase font-bold">Beta</label>
                  <input 
                    type="number" 
                    value={waccInputs.beta}
                    onChange={(e) => setWaccInputs({...waccInputs, beta: Number(e.target.value)})}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded px-2 py-1 text-xs font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-zinc-500 uppercase font-bold">Cost of Debt (%)</label>
                  <input 
                    type="number" 
                    value={waccInputs.rd}
                    onChange={(e) => setWaccInputs({...waccInputs, rd: Number(e.target.value)})}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded px-2 py-1 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="p-4 bg-zinc-950 rounded-xl border border-cyan-500/20 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-zinc-400">Calculated WACC</span>
                  <span className="text-xl font-bold text-cyan-400">{wacc.toFixed(2)}%</span>
                </div>
                <div className="flex justify-between text-[10px] text-zinc-500">
                  <span>Cost of Equity: {costOfEquity.toFixed(1)}%</span>
                  <span>After-tax Debt: {afterTaxDebt.toFixed(1)}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Info */}
        <footer className="flex flex-col md:flex-row justify-between items-center gap-4 pt-8 border-t border-zinc-800 text-zinc-500 text-xs">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              <Info className="w-3 h-3" />
              Last Updated: March 13, 2026
            </div>
            <div className="flex items-center gap-1">
              <ShieldAlert className="w-3 h-3" />
              Risk Level: Extreme
            </div>
          </div>
          <div className="font-mono">
            SECURE_CHANNEL_ID: 0x8F...2E4A
          </div>
        </footer>
      </div>
    </div>
  );
}
