import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Calculator,
  Plus,
  Receipt,
  Layers,
  Copy,
  TrendingUp,
  ArrowUpRight,
  Sparkles,
} from 'lucide-react';
import {
  PLAYBOOK_ASSETS,
  TIERS,
  formatKes,
  getTierFinancials,
  getTierHours,
} from '../data/playbook';
import { TierSpec, TrackId } from '../types/playbook';
import { ResilientImage } from './ResilientImage';

interface PackagesMarginsViewProps {
  onCreateDealFromTier: (tierId: number) => void;
  onGenerateReceiptForTier: (tierId: number) => void;
}

export const PackagesMarginsView: React.FC<PackagesMarginsViewProps> = ({
  onCreateDealFromTier,
  onGenerateReceiptForTier,
}) => {
  const [trackFilter, setTrackFilter] = useState<'ALL' | TrackId>('ALL');
  const [entryDomainMode, setEntryDomainMode] = useState<'co_ke' | 'com'>('co_ke');
  const [selectedTierId, setSelectedTierId] = useState<number>(5);
  const [compareFromId, setCompareFromId] = useState<number>(4);
  const [compareToId, setCompareToId] = useState<number>(5);
  const [copiedTierPitch, setCopiedTierPitch] = useState<number | null>(null);
  const [packageSection, setPackageSection] = useState<
    'catalog' | 'margins' | 'simulator'
  >('catalog');

  const [monthlyCounts, setMonthlyCounts] = useState<Record<number, number>>({
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
    6: 0,
    7: 0,
  });

  const filteredTiers = useMemo(() => {
    if (trackFilter === 'ALL') return TIERS;
    return TIERS.filter((t) => t.track === trackFilter);
  }, [trackFilter]);

  const selectedTier: TierSpec = useMemo(
    () => TIERS.find((t) => t.id === selectedTierId) ?? TIERS[0],
    [selectedTierId]
  );

  const selectedDomainMode = selectedTier.id <= 2 ? entryDomainMode : 'com';
  const selectedFinancials = getTierFinancials(selectedTier, selectedDomainMode);
  const selectedHours = getTierHours(selectedTier.id);
  const selectedHourlyNet = Math.round(selectedFinancials.netProfit / selectedHours);

  const compareFromTier = TIERS.find((t) => t.id === compareFromId) ?? TIERS[3];
  const compareToTier = TIERS.find((t) => t.id === compareToId) ?? TIERS[4];
  const compareFromFin = getTierFinancials(
    compareFromTier,
    compareFromTier.id <= 2 ? entryDomainMode : 'com'
  );
  const compareToFin = getTierFinancials(
    compareToTier,
    compareToTier.id <= 2 ? entryDomainMode : 'com'
  );

  const simulatorTotals = useMemo(() => {
    let totalJobs = 0;
    let grossRevenue = 0;
    let totalMarketing = 0;
    let totalHardCosts = 0;
    let totalNetProfit = 0;

    TIERS.forEach((tier) => {
      const qty = monthlyCounts[tier.id] ?? 0;
      if (qty <= 0) return;
      const mode = tier.id <= 2 ? entryDomainMode : 'com';
      const fin = getTierFinancials(tier, mode);
      totalJobs += qty;
      grossRevenue += fin.clientPrice * qty;
      totalMarketing += tier.costs.marketingKes * qty;
      totalHardCosts += (fin.domainCost + tier.costs.opsTestingKes) * qty;
      totalNetProfit += fin.netProfit * qty;
    });

    const blendedMargin =
      grossRevenue > 0 ? Math.round((totalNetProfit / grossRevenue) * 100) : 0;

    return {
      totalJobs,
      grossRevenue,
      totalMarketing,
      totalHardCosts,
      totalNetProfit,
      blendedMargin,
    };
  }, [monthlyCounts, entryDomainMode]);

  const updateJobCount = (tierId: number, delta: number) => {
    setMonthlyCounts((prev) => ({
      ...prev,
      [tierId]: Math.max(0, Math.min(30, (prev[tierId] ?? 0) + delta)),
    }));
  };

  const applySimulatorPreset = (preset: 'sprint' | 'balanced' | 'high_ticket') => {
    if (preset === 'sprint') {
      setMonthlyCounts({ 1: 4, 2: 4, 3: 2, 4: 2, 5: 0, 6: 0, 7: 0 });
    } else if (preset === 'balanced') {
      setMonthlyCounts({ 1: 2, 2: 3, 3: 2, 4: 2, 5: 2, 6: 1, 7: 1 });
    } else {
      setMonthlyCounts({ 1: 0, 2: 1, 3: 1, 4: 1, 5: 3, 6: 2, 7: 2 });
    }
  };

  const copyTierPitch = async (tier: TierSpec) => {
    const text = `✨ TIER ${tier.id}: ${tier.name.toUpperCase()} — ${formatKes(
      tier.priceKes
    )} (Ready in ${tier.deliveryLabel})
${tier.features.map((f) => `• ${f}`).join('\n')}
👉 Best for: ${tier.bestFor}
50% Deposit to start: ${formatKes(tier.priceKes * 0.5)} · Balance on live preview.`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTierPitch(tier.id);
      setTimeout(() => {
        setCopiedTierPitch((cur) => (cur === tier.id ? null : cur));
      }, 1800);
    } catch {
      // Clipboard fallback
    }
  };

  const maxChartKes = 18000;

  return (
    <div className="space-y-10">
      {/* Midnight Sapphire & Champagne Gold Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 items-stretch rounded-2xl overflow-hidden border border-[#1E2759] bg-gradient-to-br from-[#0B102B] via-[#121A44] to-[#1D1E52] text-white">
        <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-between gap-8">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-amber-300 tracking-wide">
              <span>Fifth Element</span>
              <span aria-hidden="true">·</span>
              <span>7 Client Website Packages (KES 3,000 – 18,000)</span>
              <span aria-hidden="true">·</span>
              <span>2 Hours to 5 Days Delivery</span>
            </div>

            <h1 className="font-editorial text-3xl sm:text-4xl lg:text-[2.65rem] font-semibold tracking-tight leading-[1.12] text-white max-w-2xl [text-wrap:balance]">
              Sell Fast Websites &amp; Automated M-Pesa Systems — With Zero Monthly Hosting Fees.
            </h1>

            <p className="text-sm sm:text-base text-indigo-100/85 leading-relaxed max-w-xl">
              Compare all 7 client packages, exact domain costs, and your take-home profit below. Hosting, databases, and business email stay <span className="font-mono font-semibold text-amber-300">KES 0/month</span>, and ad spend is capped at <span className="font-mono font-semibold text-amber-300">KES 500</span> per project.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onCreateDealFromTier(selectedTier.id)}
              className="inline-flex items-center gap-2 rounded-lg bg-amber-400 px-5 py-2.5 text-sm font-semibold text-[#0B102B] hover:bg-amber-300 transition-colors ease-luxury whitespace-nowrap"
            >
              <Plus className="h-4 w-4" />
              Add New Client Deal
            </button>
            <button
              type="button"
              onClick={() => onGenerateReceiptForTier(selectedTier.id)}
              className="inline-flex items-center gap-2 rounded-lg border border-indigo-400/40 bg-indigo-950/60 px-4 py-2.5 text-sm font-medium text-indigo-100 hover:bg-indigo-900/60 transition-colors whitespace-nowrap"
            >
              <Receipt className="h-4 w-4 text-amber-300" />
              Send Quote or Receipt
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[260px] lg:min-h-full">
          <ResilientImage
            src={PLAYBOOK_ASSETS.heroStudio}
            alt="Modern Nairobi digital studio desk overlooking the skyline at golden hour"
            fallbackTitle="Fifth Element Studio"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B102B]/90 via-[#0B102B]/25 to-transparent" />
          <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4 text-white">
            <div>
              <div className="text-xs text-amber-300 font-medium">
                Top Package (Tier 7 Custom Portal)
              </div>
              <div className="font-mono tabular-nums text-xl sm:text-2xl font-bold">
                KES 18,000 · KES 15,300 Profit
              </div>
            </div>
            <div className="text-right font-mono tabular-nums text-xs text-indigo-100/90 whitespace-nowrap">
              5 Days Delivery
            </div>
          </div>
        </div>
      </section>

      {/* Full-Width 4-Column KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#DFE3F0] bg-white p-5">
          <div className="text-xs font-medium text-[#525B80]">Standard Websites (Tiers 1–4)</div>
          <div className="mt-1 font-mono tabular-nums text-xl font-bold text-[#111633]">
            KES 3,000 – 8,000
          </div>
          <div className="mt-1 text-xs text-[#5B6489]">
            Ready in 2–14 hours · No monthly hosting fees
          </div>
        </div>
        <div className="rounded-xl border border-[#DFE3F0] bg-white p-5">
          <div className="text-xs font-medium text-[#525B80]">Automated M-Pesa Sites (Tiers 5–7)</div>
          <div className="mt-1 font-mono tabular-nums text-xl font-bold text-[#3B4CCA]">
            KES 12,000 – 18,000
          </div>
          <div className="mt-1 text-xs text-[#5B6489]">
            Ready in 2–5 days · Built-in M-Pesa checkout &amp; database
          </div>
        </div>
        <div className="rounded-xl border border-[#DFE3F0] bg-white p-5">
          <div className="text-xs font-medium text-[#525B80]">Ad Budget Per Project</div>
          <div className="mt-1 font-mono tabular-nums text-xl font-bold text-amber-700">
            KES 500 / client
          </div>
          <div className="mt-1 text-xs text-[#5B6489]">
            Fixed marketing budget set aside from every deposit
          </div>
        </div>
        <div className="rounded-xl border border-[#DFE3F0] bg-white p-5">
          <div className="text-xs font-medium text-[#525B80]">Monthly Hosting &amp; Email Cost</div>
          <div className="mt-1 font-mono tabular-nums text-xl font-bold text-teal-700">
            KES 0 / month
          </div>
          <div className="mt-1 text-xs text-[#5B6489]">
            Powered by Cloudflare &amp; Zoho Free Tier
          </div>
        </div>
      </div>

      {/* Dual Track Editorial Showcase Cards */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="group rounded-2xl border border-[#DFE3F0] bg-white overflow-hidden grid grid-cols-1 sm:grid-cols-12 items-stretch">
          <div className="sm:col-span-5 relative min-h-[190px]">
            <ResilientImage
              src={PLAYBOOK_ASSETS.trackAShowcase}
              alt="Clean static website showcased on tablet and phone"
              fallbackTitle="Track A Static Sites"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="sm:col-span-7 p-5 flex flex-col justify-between gap-4">
            <div>
              <div className="text-xs font-semibold text-teal-700">
                Track A · Tiers 1–4 · Card A
              </div>
              <h2 className="mt-1 font-editorial text-xl font-semibold text-[#111633]">
                Fast Static Websites &amp; WhatsApp Catalogs
              </h2>
              <p className="mt-1.5 text-xs text-[#525B80] leading-relaxed">
                Zero monthly hosting fees forever. Built for solo hustlers, clinics, consultants, and boutiques needing fast credibility and WhatsApp ordering.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setTrackFilter(trackFilter === 'A' ? 'ALL' : 'A')}
              className={`self-start inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                trackFilter === 'A'
                  ? 'bg-[#0D1333] text-amber-300'
                  : 'border border-[#D4DAEC] bg-[#F5F6FA] text-[#111633] hover:bg-[#EBEEF8]'
              }`}
            >
              {trackFilter === 'A' ? 'Showing Track A Only (Reset)' : 'Filter Track A Tiers (1–4)'}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="group rounded-2xl border border-[#DFE3F0] bg-white overflow-hidden grid grid-cols-1 sm:grid-cols-12 items-stretch">
          <div className="sm:col-span-5 relative min-h-[190px]">
            <ResilientImage
              src={PLAYBOOK_ASSETS.trackBShowcase}
              alt="Automated M-Pesa checkout interface on mobile phone"
              fallbackTitle="Track B M-Pesa Systems"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="sm:col-span-7 p-5 flex flex-col justify-between gap-4">
            <div>
              <div className="text-xs font-semibold text-[#3B4CCA]">
                Track B · Tiers 5–7 · Card B
              </div>
              <h2 className="mt-1 font-editorial text-xl font-semibold text-[#111633]">
                Automated M-Pesa STK Push &amp; D1 Portals
              </h2>
              <p className="mt-1.5 text-xs text-[#525B80] leading-relaxed">
                Paid appointment deposits, 30-SKU e-commerce with mobile /admin, and auto-unlock member portals powered by Paystack Kenya or Daraja.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setTrackFilter(trackFilter === 'B' ? 'ALL' : 'B')}
              className={`self-start inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                trackFilter === 'B'
                  ? 'bg-[#0D1333] text-amber-300'
                  : 'border border-[#D4DAEC] bg-[#F5F6FA] text-[#111633] hover:bg-[#EBEEF8]'
              }`}
            >
              {trackFilter === 'B' ? 'Showing Track B Only (Reset)' : 'Filter Track B Tiers (5–7)'}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Workspace Section Switcher to eliminate multi-screen scrolling */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-[#DFE3F0] pb-4">
        <div className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-[#E6E9F5] p-1">
          <button
            type="button"
            onClick={() => setPackageSection('catalog')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              packageSection === 'catalog'
                ? 'bg-[#0D1333] text-amber-300 shadow-xs'
                : 'text-[#434C70] hover:bg-white/70 hover:text-[#0D1333]'
            }`}
          >
            1. 7-Tier Ladder &amp; Inspector
          </button>
          <button
            type="button"
            onClick={() => setPackageSection('margins')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              packageSection === 'margins'
                ? 'bg-[#0D1333] text-amber-300 shadow-xs'
                : 'text-[#434C70] hover:bg-white/70 hover:text-[#0D1333]'
            }`}
          >
            2. Cost Table &amp; Upsell Comparator
          </button>
          <button
            type="button"
            onClick={() => setPackageSection('simulator')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              packageSection === 'simulator'
                ? 'bg-[#0D1333] text-amber-300 shadow-xs'
                : 'text-[#434C70] hover:bg-white/70 hover:text-[#0D1333]'
            }`}
          >
            3. Monthly Profit Simulator
          </button>
        </div>

        <div className="font-mono tabular-nums text-xs text-[#525B80]">
          Selected: <span className="font-semibold text-[#111633]">{selectedTier.code} {selectedTier.name}</span> · {formatKes(selectedFinancials.clientPrice)}
        </div>
      </div>

      {packageSection === 'catalog' && (
        <>
      {/* Controls & Interactive Margin Waterfall Chart */}
      <section className="rounded-2xl border border-[#DFE3F0] bg-white p-6 space-y-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between border-b border-[#EBEEF6] pb-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#3B4CCA]">
              <TrendingUp className="h-4 w-4" />
              <span>Visual Margin Curve · Click Any Bar to Inspect Tier</span>
            </div>
            <h2 className="mt-1 font-editorial text-xl font-semibold text-[#111633]">
              Net Profit vs. Hard Costs Across All 7 Tiers
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center rounded-lg bg-[#EEF0F8] p-1">
              {(
                [
                  { id: 'ALL', label: 'All 7 Tiers' },
                  { id: 'A', label: 'Track A · Static' },
                  { id: 'B', label: 'Track B · M-Pesa' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTrackFilter(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    trackFilter === tab.id
                      ? 'bg-white text-[#0D1333] shadow-xs font-semibold'
                      : 'text-[#525B80] hover:text-[#0D1333]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="inline-flex items-center rounded-lg bg-[#EEF0F8] p-1">
              <button
                type="button"
                onClick={() => setEntryDomainMode('co_ke')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  entryDomainMode === 'co_ke'
                    ? 'bg-white text-[#0D1333] shadow-xs font-semibold'
                    : 'text-[#525B80] hover:text-[#0D1333]'
                }`}
              >
                T1–T2 .co.ke (400)
              </button>
              <button
                type="button"
                onClick={() => setEntryDomainMode('com')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  entryDomainMode === 'com'
                    ? 'bg-white text-[#0D1333] shadow-xs font-semibold'
                    : 'text-[#525B80] hover:text-[#0D1333]'
                }`}
              >
                Std .com (1,200–1,450)
              </button>
            </div>
          </div>
        </div>

        {/* Interactive Stacked Profit & Cost Column Visualizer */}
        <div className="grid grid-cols-7 gap-2 sm:gap-4 items-end pt-4 pb-2">
          {TIERS.map((tier) => {
            const mode = tier.id <= 2 ? entryDomainMode : 'com';
            const fin = getTierFinancials(tier, mode);
            const totalHeightPct = Math.round((fin.clientPrice / maxChartKes) * 100);
            const profitRatio = Math.round((fin.netProfit / fin.clientPrice) * 100);
            const costRatio = 100 - profitRatio;
            const isSelected = tier.id === selectedTier.id;

            return (
              <button
                key={tier.id}
                type="button"
                onClick={() => setSelectedTierId(tier.id)}
                className={`group flex flex-col items-center gap-2 rounded-xl p-2 transition-colors ${
                  isSelected
                    ? 'bg-[#EEF0FA] ring-1 ring-[#3B4CCA]/35'
                    : 'hover:bg-[#F5F6FA]'
                }`}
              >
                <div className="font-mono tabular-nums text-[11px] font-semibold text-[#3B4CCA]">
                  {fin.marginPct}%
                </div>
                <div className="w-full h-44 flex items-end justify-center">
                  <div
                    className="w-full max-w-[56px] rounded-t-lg overflow-hidden flex flex-col border border-[#DFE3F0] transition-transform duration-200 ease-luxury group-hover:-translate-y-0.5"
                    style={{ height: `${Math.max(22, totalHeightPct)}%` }}
                  >
                    <div
                      className={`w-full transition-colors ${
                        isSelected
                          ? 'bg-[#0D1333]'
                          : tier.track === 'B'
                          ? 'bg-[#3B4CCA]'
                          : 'bg-teal-600'
                      }`}
                      style={{ height: `${profitRatio}%` }}
                      title={`Net Profit: ${formatKes(fin.netProfit)}`}
                    />
                    <div
                      className="w-full bg-amber-400/90"
                      style={{ height: `${costRatio}%` }}
                      title={`Total Cost: ${formatKes(fin.totalCost)}`}
                    />
                  </div>
                </div>
                <div className="text-center">
                  <div className="font-mono text-xs font-bold text-[#111633]">
                    {tier.code}
                  </div>
                  <div className="font-mono tabular-nums text-[11px] text-[#5B6489] hidden sm:block">
                    {formatKes(fin.netProfit)}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EBEEF6] pt-3 text-xs text-[#525B80]">
          <div className="flex items-center gap-5">
            <span className="inline-flex items-center gap-2">
              <span className="h-3 w-3 rounded-xs bg-teal-600 inline-block" />
              Track A Net Profit
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-3 w-3 rounded-xs bg-[#3B4CCA] inline-block" />
              Track B Net Profit
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-3 w-3 rounded-xs bg-amber-400 inline-block" />
              Hard Costs + KES 500 Ad Fund
            </span>
          </div>
          <span className="font-mono tabular-nums text-[#2A3256]">
            Selected: {selectedTier.code} · {formatKes(selectedFinancials.netProfit)} Net ({selectedHourlyNet.toLocaleString('en-KE')} KES/hr)
          </span>
        </div>
      </section>

      {/* Main Split: 7-Tier Interactive Ladder + Sticky Sapphire Inspector */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 items-start">
        <div className="xl:col-span-7 space-y-3">
          {filteredTiers.map((tier) => {
            const mode = tier.id <= 2 ? entryDomainMode : 'com';
            const fin = getTierFinancials(tier, mode);
            const hrs = getTierHours(tier.id);
            const kesPerHr = Math.round(fin.netProfit / hrs);
            const isSelected = tier.id === selectedTier.id;

            return (
              <div
                key={tier.id}
                onClick={() => setSelectedTierId(tier.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedTierId(tier.id);
                  }
                }}
                className={`w-full text-left rounded-2xl border p-5 transition-all ease-luxury cursor-pointer ${
                  isSelected
                    ? 'border-[#3B4CCA] bg-white ring-1 ring-[#3B4CCA]/25 shadow-sm'
                    : 'border-[#DFE3F0] bg-white hover:border-[#BFC7E3]'
                }`}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#5B6489]">
                      <span
                        className={`font-mono font-bold ${
                          tier.track === 'B' ? 'text-[#3B4CCA]' : 'text-teal-700'
                        }`}
                      >
                        {tier.code}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>Track {tier.track}</span>
                      <span aria-hidden="true">·</span>
                      <span>SLA {tier.deliveryLabel}</span>
                      {tier.upgradeDeltaKes > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono font-medium text-amber-700">
                            +{formatKes(tier.upgradeDeltaKes)} jump
                          </span>
                        </>
                      )}
                    </div>
                    <h3 className="mt-1 font-editorial text-lg font-semibold text-[#111633]">
                      {tier.name}
                    </h3>
                  </div>

                  <div className="sm:text-right shrink-0">
                    <div className="font-mono tabular-nums text-xl font-bold text-[#111633]">
                      {formatKes(fin.clientPrice)}
                    </div>
                    <div className="font-mono tabular-nums text-xs font-medium text-emerald-700">
                      Net {formatKes(fin.netProfit)} ({fin.marginPct}%) · {kesPerHr.toLocaleString('en-KE')} KES/hr
                    </div>
                  </div>
                </div>

                <p className="mt-2.5 text-sm text-[#434C70] leading-relaxed">
                  {tier.upgradeSummary}
                </p>

                <div className="mt-4 pt-3 border-t border-[#EBEEF6] flex flex-wrap items-center justify-between gap-3 text-xs">
                  <span className="text-[#5B6489]">
                    Best for: <span className="text-[#111633] font-medium">{tier.bestFor}</span>
                  </span>

                  <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() => copyTierPitch(tier)}
                      className="inline-flex items-center gap-1 rounded-md border border-[#D4DAEC] px-2.5 py-1.5 text-xs font-medium text-[#2A3256] hover:bg-[#F5F6FA] whitespace-nowrap"
                    >
                      {copiedTierPitch === tier.id ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-700" />
                          Copied Pitch
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          Copy Pitch
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onCreateDealFromTier(tier.id)}
                      className="inline-flex items-center gap-1 rounded-md bg-[#3B4CCA] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#2F3DB0] whitespace-nowrap"
                    >
                      <Plus className="h-3 w-3" />
                      Add Deal
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Sticky Midnight Sapphire Tier Inspector */}
        <div className="xl:col-span-5 rounded-2xl border border-[#1E2759] bg-gradient-to-b from-[#0D1333] to-[#161F4D] text-white p-6 space-y-6 xl:sticky xl:top-6">
          <div className="flex items-start justify-between gap-4 border-b border-indigo-400/20 pb-5">
            <div>
              <div className="text-xs font-medium text-amber-300">
                Tier {selectedTier.id} · {selectedTier.trackLabel}
              </div>
              <h3 className="mt-1 font-editorial text-2xl font-semibold text-white">
                {selectedTier.name}
              </h3>
              <p className="mt-1 text-xs text-indigo-200/80">
                Clock: {selectedTier.deliveryLabel} · Yield: {selectedHourlyNet.toLocaleString('en-KE')} KES/hr
              </p>
            </div>
            <div className="text-right shrink-0">
              <div className="font-mono tabular-nums text-2xl font-bold text-amber-300">
                {formatKes(selectedFinancials.clientPrice)}
              </div>
              <div className="font-mono tabular-nums text-xs text-indigo-200/80">
                50% Deposit: {formatKes(selectedFinancials.depositKes)}
              </div>
            </div>
          </div>

          {selectedTier.exclusionsOrNotes && (
            <div className="rounded-lg border border-amber-400/35 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-100 leading-relaxed">
              <span className="font-semibold text-amber-300">Scope Boundary: </span>
              {selectedTier.exclusionsOrNotes}
            </div>
          )}

          <div>
            <h4 className="text-xs font-semibold text-indigo-200">
              Deliverables Included
            </h4>
            <ul className="mt-2.5 space-y-2">
              {selectedTier.features.map((feat) => (
                <li key={feat} className="flex items-start gap-2.5 text-sm text-indigo-50/90">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-indigo-400/20 pt-4">
            <h4 className="text-xs font-semibold text-indigo-200">
              Stage 2 Intake Gatekeeper Checklist
            </h4>
            <ul className="mt-2.5 space-y-2">
              {selectedTier.intakeChecklist.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-xs text-indigo-100/80">
                  <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-300" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-indigo-400/20 pt-4">
            <h4 className="text-xs font-semibold text-indigo-200">
              Instant 3-Jar Allocation on Completion
            </h4>
            <div className="mt-2.5 grid grid-cols-3 gap-2">
              <div className="rounded-lg border border-indigo-400/25 bg-indigo-950/60 p-3">
                <div className="text-[11px] text-indigo-200/75">Jar 1 · Build</div>
                <div className="mt-0.5 font-mono tabular-nums text-sm font-semibold text-white">
                  {formatKes(selectedFinancials.jar1HardBuild)}
                </div>
              </div>
              <div className="rounded-lg border border-indigo-400/25 bg-indigo-950/60 p-3">
                <div className="text-[11px] text-indigo-200/75">Jar 2 · Ad Fund</div>
                <div className="mt-0.5 font-mono tabular-nums text-sm font-semibold text-white">
                  {formatKes(selectedFinancials.jar2GrowthAd)}
                </div>
              </div>
              <div className="rounded-lg border border-amber-400/45 bg-amber-400/15 p-3">
                <div className="text-[11px] text-amber-300">Jar 3 · Net Profit</div>
                <div className="mt-0.5 font-mono tabular-nums text-sm font-bold text-amber-300">
                  {formatKes(selectedFinancials.jar3NetProfit)}
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onCreateDealFromTier(selectedTier.id)}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-amber-400 px-4 py-2.5 text-sm font-semibold text-[#0B102B] hover:bg-amber-300 transition-colors whitespace-nowrap"
            >
              <Plus className="h-4 w-4" />
              Add {selectedTier.code} Deal
            </button>
            <button
              type="button"
              onClick={() => onGenerateReceiptForTier(selectedTier.id)}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-indigo-400/35 bg-indigo-950/70 px-4 py-2.5 text-sm font-medium text-indigo-100 hover:bg-indigo-900/70 transition-colors whitespace-nowrap"
            >
              <Receipt className="h-4 w-4 text-amber-300" />
              Receipt Builder
            </button>
          </div>
        </div>
      </div>
        </>
      )}

      {packageSection === 'margins' && (
        <>
      {/* Interactive Side-by-Side Tier Upgrade Comparator */}
      <section className="rounded-2xl border border-[#DFE3F0] bg-white p-6 space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-[#EBEEF6] pb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#3B4CCA]" />
            <div>
              <h2 className="text-base font-semibold text-[#111633]">
                Client Upsell Jump Comparator
              </h2>
              <p className="text-xs text-[#5B6489]">
                Compare any two tiers side by side to justify upgrades on WhatsApp calls
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Baseline Tier"
              value={compareFromId}
              onChange={(e) => setCompareFromId(Number(e.target.value))}
              className="rounded-lg border border-[#D4DAEC] bg-[#F5F6FA] px-3 py-1.5 text-xs font-medium text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
            >
              {TIERS.map((t) => (
                <option key={t.id} value={t.id}>
                  From {t.code}: {t.name}
                </option>
              ))}
            </select>
            <ArrowRight className="h-4 w-4 text-[#5B6489]" />
            <select
              aria-label="Upgrade Tier"
              value={compareToId}
              onChange={(e) => setCompareToId(Number(e.target.value))}
              className="rounded-lg border border-[#D4DAEC] bg-[#F5F6FA] px-3 py-1.5 text-xs font-medium text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
            >
              {TIERS.map((t) => (
                <option key={t.id} value={t.id}>
                  To {t.code}: {t.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-[#DFE3F0] bg-[#F5F6FA] p-4 space-y-2">
            <div className="text-xs font-medium text-[#5B6489]">
              Baseline · {compareFromTier.code}
            </div>
            <div className="font-editorial text-lg font-semibold text-[#111633]">
              {compareFromTier.name}
            </div>
            <div className="font-mono tabular-nums text-base font-bold text-[#111633]">
              {formatKes(compareFromFin.clientPrice)} · {compareFromTier.deliveryLabel}
            </div>
            <p className="text-xs text-[#525B80]">{compareFromTier.upgradeSummary}</p>
          </div>

          <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 flex flex-col justify-center space-y-2">
            <div className="text-xs font-semibold text-[#3B4CCA]">
              Upgrade Delta
            </div>
            <div className="font-mono tabular-nums text-2xl font-bold text-[#0D1333]">
              {compareToFin.clientPrice - compareFromFin.clientPrice >= 0 ? '+' : ''}
              {formatKes(compareToFin.clientPrice - compareFromFin.clientPrice)}
            </div>
            <div className="font-mono tabular-nums text-xs text-emerald-700 font-medium">
              Net Profit Change:{' '}
              {compareToFin.netProfit - compareFromFin.netProfit >= 0 ? '+' : ''}
              {formatKes(compareToFin.netProfit - compareFromFin.netProfit)} (
              {compareToFin.marginPct - compareFromFin.marginPct >= 0 ? '+' : ''}
              {compareToFin.marginPct - compareFromFin.marginPct} pts margin)
            </div>
          </div>

          <div className="rounded-xl border border-[#1E2759] bg-[#0D1333] text-white p-4 space-y-2">
            <div className="text-xs font-medium text-amber-300">
              Target Upgrade · {compareToTier.code}
            </div>
            <div className="font-editorial text-lg font-semibold text-white">
              {compareToTier.name}
            </div>
            <div className="font-mono tabular-nums text-base font-bold text-amber-300">
              {formatKes(compareToFin.clientPrice)} · {compareToTier.deliveryLabel}
            </div>
            <p className="text-xs text-indigo-100/80">{compareToTier.upgradeSummary}</p>
          </div>
        </div>
      </section>

      {/* Exact Cost, Profit & Hourly Margin Table */}
      <section className="rounded-2xl border border-[#DFE3F0] bg-white overflow-hidden">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between px-6 py-4 border-b border-[#DFE3F0]">
          <div className="flex items-center gap-2.5">
            <Layers className="h-4 w-4 text-[#3B4CCA]" />
            <h2 className="text-base font-semibold text-[#111633]">
              Exact Cost, Profit &amp; Margin Table (KES)
            </h2>
          </div>
          <p className="text-xs text-[#5B6489]">
            Showing {entryDomainMode === 'co_ke' ? '.co.ke promo (KES 400)' : 'standard .com (KES 1,200–1,450)'} for T1–T2 · Standard domain (KES 1,450) for T3–T7
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#DFE3F0] bg-[#F5F6FA] text-xs font-medium text-[#525B80]">
                <th className="py-3 pl-6 pr-4 whitespace-nowrap">Line Item (KES)</th>
                {TIERS.map((tier) => (
                  <th
                    key={tier.id}
                    className="py-3 px-4 text-right whitespace-nowrap font-mono"
                  >
                    {tier.code} ({tier.deliveryShort})
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBEEF6] text-sm">
              <tr className="hover:bg-[#F9FAFD]">
                <td className="py-2.5 pl-6 pr-4 font-semibold text-[#111633]">
                  Client Price
                </td>
                {TIERS.map((t) => (
                  <td
                    key={t.id}
                    className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold text-[#111633]"
                  >
                    {t.priceKes.toLocaleString('en-KE')}
                  </td>
                ))}
              </tr>
              <tr className="hover:bg-[#F9FAFD]">
                <td className="py-2.5 pl-6 pr-4 text-[#525B80]">
                  Marketing (Constant)
                </td>
                {TIERS.map((t) => (
                  <td
                    key={t.id}
                    className="py-2.5 px-4 text-right font-mono tabular-nums text-rose-700"
                  >
                    -{t.costs.marketingKes.toLocaleString('en-KE')}
                  </td>
                ))}
              </tr>
              <tr className="hover:bg-[#F9FAFD]">
                <td className="py-2.5 pl-6 pr-4 text-[#525B80]">
                  Hosting / D1 / Zoho
                </td>
                {TIERS.map((t) => (
                  <td
                    key={t.id}
                    className="py-2.5 px-4 text-right font-mono tabular-nums text-[#5B6489]"
                  >
                    {t.costs.hostingDbZohoKes}
                  </td>
                ))}
              </tr>
              <tr className="hover:bg-[#F9FAFD]">
                <td className="py-2.5 pl-6 pr-4 text-[#525B80]">
                  Domain (.co.ke / .com)
                </td>
                {TIERS.map((t) => {
                  const dom =
                    t.id <= 2
                      ? entryDomainMode === 'co_ke'
                        ? t.costs.domainCoKePromoKes
                        : t.costs.domainStdComKes
                      : t.costs.domainStdComKes;
                  return (
                    <td
                      key={t.id}
                      className="py-2.5 px-4 text-right font-mono tabular-nums text-rose-700"
                    >
                      -{dom.toLocaleString('en-KE')}
                    </td>
                  );
                })}
              </tr>
              <tr className="hover:bg-[#F9FAFD]">
                <td className="py-2.5 pl-6 pr-4 text-[#525B80]">
                  AI Studio / Data / Testing Ops
                </td>
                {TIERS.map((t) => (
                  <td
                    key={t.id}
                    className="py-2.5 px-4 text-right font-mono tabular-nums text-rose-700"
                  >
                    -{t.costs.opsTestingKes.toLocaleString('en-KE')}
                  </td>
                ))}
              </tr>
              <tr className="hover:bg-[#F9FAFD] bg-[#F5F6FA]/70">
                <td className="py-2.5 pl-6 pr-4 font-medium text-[#2A3256]">
                  Total Cost
                </td>
                {TIERS.map((t) => {
                  const fin = getTierFinancials(
                    t,
                    t.id <= 2 ? entryDomainMode : 'com'
                  );
                  return (
                    <td
                      key={t.id}
                      className="py-2.5 px-4 text-right font-mono tabular-nums font-medium text-[#2A3256]"
                    >
                      {fin.totalCost.toLocaleString('en-KE')}
                    </td>
                  );
                })}
              </tr>
              <tr className="bg-emerald-50/70">
                <td className="py-3 pl-6 pr-4 font-bold text-emerald-950">
                  Net Profit
                </td>
                {TIERS.map((t) => {
                  const fin = getTierFinancials(
                    t,
                    t.id <= 2 ? entryDomainMode : 'com'
                  );
                  return (
                    <td
                      key={t.id}
                      className="py-3 px-4 text-right font-mono tabular-nums font-bold text-emerald-800"
                    >
                      {fin.netProfit.toLocaleString('en-KE')}
                    </td>
                  );
                })}
              </tr>
              <tr>
                <td className="py-2.5 pl-6 pr-4 font-semibold text-[#111633]">
                  Profit Margin
                </td>
                {TIERS.map((t) => {
                  const fin = getTierFinancials(
                    t,
                    t.id <= 2 ? entryDomainMode : 'com'
                  );
                  return (
                    <td
                      key={t.id}
                      className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold text-[#3B4CCA]"
                    >
                      {fin.marginPct}%
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-2xl border border-[#DFE3F0] bg-[#F9FAFD] p-6 space-y-3">
        <div className="text-xs font-bold uppercase tracking-wider text-[#3B4CCA]">
          Strict Email Margin Rule · Zoho Default (KES 0/mo)
        </div>
        <h3 className="font-editorial text-lg font-semibold text-[#111633]">
          Never Absorb Google Workspace Costs Out of Agency Fees
        </h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 text-xs text-[#434C70] leading-relaxed">
          <div className="rounded-xl border border-[#DFE3F0] bg-white p-4 space-y-1">
            <div className="font-semibold text-[#111633]">1. Default (All Tiers 2–7): Zoho Mail</div>
            <p>
              Every project defaults strictly to <span className="font-semibold text-[#111633]">Zoho Forever Free (KES 0/mo)</span> so your 85%+ margin stays completely intact.
            </p>
          </div>
          <div className="rounded-xl border border-[#DFE3F0] bg-white p-4 space-y-1">
            <div className="font-semibold text-[#111633]">2. Wants Gmail Interface Free? Cloudflare Routing</div>
            <p>
              If a client prefers checking mail in Gmail at <span className="font-semibold text-[#111633]">KES 0/mo</span>, forward <span className="font-mono">hello@domain</span> via Cloudflare Email Routing to their personal <span className="font-mono">@gmail.com</span>.
            </p>
          </div>
          <div className="rounded-xl border border-[#DFE3F0] bg-white p-4 space-y-1">
            <div className="font-semibold text-[#111633]">3. Insists on Google Workspace? Client Card</div>
            <p>
              At ~USD $7/user/mo (~KES 10,800+/yr per inbox), Google Workspace quickly exceeds package profit. Put recurring Google billing on the <span className="font-semibold text-[#111633]">client&rsquo;s own card</span> + optional setup fee (+KES 1,500–2,500).
            </p>
          </div>
        </div>
      </section>
        </>
      )}

      {packageSection === 'simulator' && (
      <section className="rounded-2xl border border-[#DFE3F0] bg-white p-6 space-y-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-2.5">
            <Calculator className="h-4 w-4 text-[#3B4CCA]" />
            <div>
              <h2 className="text-base font-semibold text-[#111633]">
                Monthly Revenue &amp; 3-Jar Forecast Simulator
              </h2>
              <p className="text-xs text-[#5B6489]">
                Load an agency mix preset or dial tier volumes to project monthly profit
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => applySimulatorPreset('sprint')}
              className="rounded-lg border border-[#D4DAEC] px-3 py-1.5 text-xs font-medium text-[#2A3256] hover:bg-[#F5F6FA]"
            >
              Solo Static Sprint (12 jobs)
            </button>
            <button
              type="button"
              onClick={() => applySimulatorPreset('balanced')}
              className="rounded-lg border border-[#D4DAEC] px-3 py-1.5 text-xs font-medium text-[#2A3256] hover:bg-[#F5F6FA]"
            >
              Balanced Agency Mix (13 jobs)
            </button>
            <button
              type="button"
              onClick={() => applySimulatorPreset('high_ticket')}
              className="rounded-lg border border-[#D4DAEC] px-3 py-1.5 text-xs font-medium text-[#2A3256] hover:bg-[#F5F6FA]"
            >
              Track B Heavy (10 jobs)
            </button>
            <button
              type="button"
              onClick={() =>
                setMonthlyCounts({ 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0 })
              }
              className="text-xs font-medium text-[#5B6489] hover:text-[#111633] px-2"
            >
              Reset
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {TIERS.map((tier) => {
            const count = monthlyCounts[tier.id] ?? 0;
            return (
              <div
                key={tier.id}
                className="rounded-xl border border-[#DFE3F0] bg-[#F5F6FA] p-3 flex flex-col justify-between gap-2"
              >
                <div>
                  <div className="font-mono text-xs font-bold text-[#111633]">
                    {tier.code} · {formatKes(tier.priceKes)}
                  </div>
                  <div className="text-[11px] text-[#5B6489] truncate">
                    {tier.name}
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    aria-label={`Decrease ${tier.name} count`}
                    onClick={() => updateJobCount(tier.id, -1)}
                    className="h-8 w-8 rounded-md border border-[#D4DAEC] bg-white text-sm font-semibold text-[#2A3256] hover:bg-[#EEF0F8]"
                  >
                    -
                  </button>
                  <span className="font-mono tabular-nums text-sm font-bold text-[#111633]">
                    {count}
                  </span>
                  <button
                    type="button"
                    aria-label={`Increase ${tier.name} count`}
                    onClick={() => updateJobCount(tier.id, 1)}
                    className="h-8 w-8 rounded-md border border-[#D4DAEC] bg-white text-sm font-semibold text-[#2A3256] hover:bg-[#EEF0F8]"
                  >
                    +
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {simulatorTotals.grossRevenue > 0 && (
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-[#525B80]">
              <span>Proportional Revenue Split</span>
              <span className="font-mono tabular-nums font-semibold text-[#3B4CCA]">
                {simulatorTotals.blendedMargin}% Blended Net Margin
              </span>
            </div>
            <div className="h-3.5 w-full rounded-full overflow-hidden flex bg-[#EEF0F8]">
              <div
                className="bg-rose-400 transition-all duration-300"
                style={{
                  width: `${
                    (simulatorTotals.totalHardCosts / simulatorTotals.grossRevenue) * 100
                  }%`,
                }}
                title={`Jar 1 Hard Costs: ${formatKes(simulatorTotals.totalHardCosts)}`}
              />
              <div
                className="bg-amber-400 transition-all duration-300"
                style={{
                  width: `${
                    (simulatorTotals.totalMarketing / simulatorTotals.grossRevenue) * 100
                  }%`,
                }}
                title={`Jar 2 Ad Budget: ${formatKes(simulatorTotals.totalMarketing)}`}
              />
              <div
                className="bg-[#3B4CCA] transition-all duration-300"
                style={{
                  width: `${
                    (simulatorTotals.totalNetProfit / simulatorTotals.grossRevenue) * 100
                  }%`,
                }}
                title={`Jar 3 Net Profit: ${formatKes(simulatorTotals.totalNetProfit)}`}
              />
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 pt-2 border-t border-[#EBEEF6]">
          <div className="rounded-xl border border-[#DFE3F0] p-4">
            <div className="text-xs text-[#5B6489]">
              Projected Gross Revenue ({simulatorTotals.totalJobs} jobs)
            </div>
            <div className="mt-1 font-mono tabular-nums text-xl font-bold text-[#111633]">
              {formatKes(simulatorTotals.grossRevenue)}
            </div>
          </div>
          <div className="rounded-xl border border-[#DFE3F0] p-4">
            <div className="text-xs text-[#5B6489]">
              Jar 1 · Hard Build Costs (Domains + Ops)
            </div>
            <div className="mt-1 font-mono tabular-nums text-xl font-bold text-rose-700">
              {formatKes(simulatorTotals.totalHardCosts)}
            </div>
          </div>
          <div className="rounded-xl border border-[#DFE3F0] p-4">
            <div className="text-xs text-[#5B6489]">
              Jar 2 · Facebook Ad Fund (KES 500/job)
            </div>
            <div className="mt-1 font-mono tabular-nums text-xl font-bold text-amber-700">
              {formatKes(simulatorTotals.totalMarketing)}
            </div>
          </div>
          <div className="rounded-xl border border-[#1E2759] bg-[#0D1333] p-4 text-white">
            <div className="text-xs text-amber-300">
              Jar 3 · Pure Net Profit ({simulatorTotals.blendedMargin}% margin)
            </div>
            <div className="mt-1 font-mono tabular-nums text-xl font-bold text-white">
              {formatKes(simulatorTotals.totalNetProfit)}
            </div>
          </div>
        </div>
      </section>
      )}
    </div>
  );
};
