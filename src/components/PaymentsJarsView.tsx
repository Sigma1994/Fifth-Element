import React, { useMemo, useState } from 'react';
import {
  Wallet,
  ShieldCheck,
  ArrowLeftRight,
  CheckCircle2,
  AlertCircle,
  CheckSquare,
  Square,
  ArrowRight,
  Calculator,
  Clock,
} from 'lucide-react';
import { PLAYBOOK_ASSETS, TIERS, formatKes, getTierFinancials } from '../data/playbook';
import { ClientDeal } from '../types/playbook';
import { ResilientImage } from './ResilientImage';

interface PaymentsJarsViewProps {
  deals: ClientDeal[];
}

export const PaymentsJarsView: React.FC<PaymentsJarsViewProps> = ({ deals }) => {
  const [calcTierId, setCalcTierId] = useState<number>(5);
  const [calcDomainMode, setCalcDomainMode] = useState<'co_ke' | 'com'>('com');
  const [calcUpcharge, setCalcUpcharge] = useState<boolean>(false);

  const [avgOrderKes, setAvgOrderKes] = useState<number>(0);
  const [monthlyOrders, setMonthlyOrders] = useState<number>(0);
  const [cardSharePct, setCardSharePct] = useState<number>(15);
  const [timelineTab, setTimelineTab] = useState<'paystack' | 'daraja_a' | 'daraja_b'>('paystack');

  const [complianceChecks, setComplianceChecks] = useState<Record<number, boolean>>({});

  const calcTier = useMemo(
    () => TIERS.find((t) => t.id === calcTierId) ?? TIERS[4],
    [calcTierId]
  );

  const calcFin = useMemo(() => {
    const extra = calcTier.id === 1 && calcUpcharge ? 1000 : 0;
    return getTierFinancials(calcTier, calcDomainMode, extra);
  }, [calcTier, calcDomainMode, calcUpcharge]);

  const pipelineJars = useMemo(() => {
    let jar1Total = 0;
    let jar2Total = 0;
    let jar3UnlockedProfit = 0;
    let jar3LockedProfit = 0;
    let paidDealsCount = 0;

    deals.forEach((deal) => {
      if (!deal.depositCleared) return;
      paidDealsCount += 1;
      const tier = TIERS.find((t) => t.id === deal.tierId) ?? TIERS[0];
      const fin = getTierFinancials(
        tier,
        deal.domainType,
        deal.customDomainUpchargeKes + (deal.emailUpchargeKes ?? 0)
      );
      jar1Total += fin.jar1HardBuild;
      jar2Total += fin.jar2GrowthAd;
      if (deal.stage === 'completed' && deal.balanceCleared) {
        jar3UnlockedProfit += fin.jar3NetProfit;
      } else {
        jar3LockedProfit += fin.jar3NetProfit;
      }
    });

    const totalAllocated =
      jar1Total + jar2Total + jar3UnlockedProfit + jar3LockedProfit;

    return {
      paidDealsCount,
      jar1Total,
      jar2Total,
      jar3UnlockedProfit,
      jar3LockedProfit,
      totalAllocated,
    };
  }, [deals]);

  const gatewaySim = useMemo(() => {
    const grossSales = avgOrderKes * monthlyOrders;
    const cardShare = cardSharePct / 100;
    const mpesaShare = 1 - cardShare;
    const paystackMpesaFee = grossSales * mpesaShare * 0.015;
    const paystackCardFee = grossSales * cardShare * 0.029;
    const paystackTotalFees = Math.round(paystackMpesaFee + paystackCardFee);
    const paystackNetClient = grossSales - paystackTotalFees;

    return {
      grossSales,
      paystackTotalFees,
      paystackNetClient,
    };
  }, [avgOrderKes, monthlyOrders, cardSharePct]);

  const complianceItems = [
    'Account registered strictly under client National ID, KRA PIN / Business Registration & bank/M-Pesa.',
    'Agency never links personal M-Pesa, Pochi, or agency Paystack account to a client website.',
    'Only client API Public Key & Secret Key collected and stored in Cloudflare Worker Secrets.',
    'If client uses Direct Safaricom Daraja, written SLA specifies 5-day build completes on Sandbox + live switch on Go-Live approval.',
    'Zoho Mail (KES 0/mo) is strictly used by default; if a client specifically asks for Google Workspace, recurring billing goes on the client’s own card (never paid out of agency profit).',
  ];

  return (
    <div className="space-y-10">
      {/* Midnight Sapphire Hero Split with Three-Jar Visual */}
      <section className="grid grid-cols-1 lg:grid-cols-12 items-stretch rounded-2xl overflow-hidden border border-[#1E2759] bg-gradient-to-br from-[#0B102B] via-[#121A44] to-[#1D1E52] text-white">
        <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <div className="text-xs font-medium text-amber-300">
              Dual-Sided Payment Operations · Agency Cashflow &amp; Track B M-Pesa
            </div>
            <h1 className="font-editorial text-3xl sm:text-4xl font-semibold tracking-tight text-white [text-wrap:balance]">
              The 3-Jar Treasury Vault &amp; Client M-Pesa Architecture
            </h1>
            <p className="text-sm text-indigo-100/85 leading-relaxed max-w-xl">
              Never spend your Facebook ad budget. Every deposit immediately splits into Hard Build Costs, the constant <span className="font-mono font-semibold text-amber-300">KES 500</span> Growth Engine, and Protected Net Profit—while Track B clients settle directly into their own bank or M-Pesa.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div className="rounded-xl border border-indigo-400/25 bg-indigo-950/60 p-3">
              <div className="text-[11px] text-indigo-200/80">Jar 1 · Build</div>
              <div className="mt-0.5 font-mono tabular-nums text-base font-bold text-white">
                {formatKes(pipelineJars.jar1Total)}
              </div>
            </div>
            <div className="rounded-xl border border-indigo-400/25 bg-indigo-950/60 p-3">
              <div className="text-[11px] text-indigo-200/80">Jar 2 · Ad Fund</div>
              <div className="mt-0.5 font-mono tabular-nums text-base font-bold text-amber-300">
                {formatKes(pipelineJars.jar2Total)}
              </div>
            </div>
            <div className="rounded-xl border border-indigo-400/25 bg-indigo-950/60 p-3">
              <div className="text-[11px] text-indigo-200/80">Jar 3 · Locked</div>
              <div className="mt-0.5 font-mono tabular-nums text-base font-bold text-white">
                {formatKes(pipelineJars.jar3LockedProfit)}
              </div>
            </div>
            <div className="rounded-xl border border-amber-400/50 bg-amber-400/15 p-3">
              <div className="text-[11px] text-amber-300">Jar 3 · Unlocked</div>
              <div className="mt-0.5 font-mono tabular-nums text-base font-bold text-amber-300">
                {formatKes(pipelineJars.jar3UnlockedProfit)}
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[250px] lg:min-h-full">
          <ResilientImage
            src={PLAYBOOK_ASSETS.threeJarVault}
            alt="Three handcrafted glass and brushed-brass vessels representing the 3-Jar Rule"
            fallbackTitle="3-Jar Allocation Vault"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B102B]/85 via-transparent to-transparent" />
          <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between text-xs text-indigo-100/90">
            <span>{pipelineJars.paidDealsCount} deposit-cleared deals tracked</span>
            <span className="font-mono tabular-nums font-semibold text-amber-300">
              {formatKes(pipelineJars.totalAllocated)} Total
            </span>
          </div>
        </div>
      </section>

      {/* Proportional Live Pipeline 3-Jar Bar */}
      {pipelineJars.totalAllocated > 0 && (
        <section className="rounded-2xl border border-[#DFE3F0] bg-white p-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#111633]">
              <Wallet className="h-4 w-4 text-[#3B4CCA]" />
              <span>Live Pipeline Treasury Distribution</span>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs text-[#525B80]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-rose-400 inline-block" />
                Jar 1 Build
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-amber-400 inline-block" />
                Jar 2 Ad Fund
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-teal-500 inline-block" />
                Jar 3 Locked
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#3B4CCA] inline-block" />
                Jar 3 Unlocked
              </span>
            </div>
          </div>
          <div className="h-4 w-full rounded-full overflow-hidden flex bg-[#EEF0F8]">
            <div
              className="bg-rose-400"
              style={{
                width: `${(pipelineJars.jar1Total / pipelineJars.totalAllocated) * 100}%`,
              }}
            />
            <div
              className="bg-amber-400"
              style={{
                width: `${(pipelineJars.jar2Total / pipelineJars.totalAllocated) * 100}%`,
              }}
            />
            <div
              className="bg-teal-500"
              style={{
                width: `${
                  (pipelineJars.jar3LockedProfit / pipelineJars.totalAllocated) * 100
                }%`,
              }}
            />
            <div
              className="bg-[#3B4CCA]"
              style={{
                width: `${
                  (pipelineJars.jar3UnlockedProfit / pipelineJars.totalAllocated) * 100
                }%`,
              }}
            />
          </div>
        </section>
      )}

      {/* Side A: Single-Job 3-Jar Splitter + Collection SOPs */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 items-start">
        <section className="xl:col-span-6 rounded-2xl border border-[#DFE3F0] bg-white p-6 space-y-5">
          <div>
            <h2 className="font-editorial text-lg font-semibold text-[#111633]">
              Instant Single-Job 3-Jar Splitter
            </h2>
            <p className="mt-0.5 text-xs text-[#5B6489]">
              Divide client deposits immediately before spending a shilling.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#2A3256]">
                Select Tier
              </label>
              <select
                value={calcTierId}
                onChange={(e) => {
                  const id = Number(e.target.value);
                  setCalcTierId(id);
                  const found = TIERS.find((t) => t.id === id);
                  if (found) {
                    setCalcDomainMode(found.defaultDomainMode);
                    if (id !== 1) setCalcUpcharge(false);
                  }
                }}
                className="mt-1.5 w-full rounded-lg border border-[#D4DAEC] bg-white px-3 py-2 text-sm text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
              >
                {TIERS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.code}: {t.name} ({formatKes(t.priceKes)})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#2A3256]">
                Domain Cost Basis
              </label>
              <select
                value={calcDomainMode}
                onChange={(e) => setCalcDomainMode(e.target.value as 'co_ke' | 'com')}
                disabled={calcTier.id >= 3}
                className="mt-1.5 w-full rounded-lg border border-[#D4DAEC] bg-white px-3 py-2 text-sm text-[#111633] disabled:bg-[#F5F6FA] disabled:text-[#7A83A8] focus:border-[#3B4CCA] focus:outline-none"
              >
                <option value="co_ke">.co.ke Promo (KES 400)</option>
                <option value="com">Standard .com (KES 1,200–1,450)</option>
              </select>
            </div>
          </div>

          {calcTier.id === 1 && (
            <label className="flex items-center gap-2 text-xs text-[#2A3256] cursor-pointer">
              <input
                type="checkbox"
                checked={calcUpcharge}
                onChange={(e) => {
                  setCalcUpcharge(e.target.checked);
                  setCalcDomainMode(e.target.checked ? 'com' : 'co_ke');
                }}
                className="h-4 w-4 rounded border-[#CBD2E8] text-[#3B4CCA]"
              />
              <span>Include Tier 1 .com +KES 1,000 add-on</span>
            </label>
          )}

          <div className="divide-y divide-[#EBEEF6] rounded-xl border border-[#DFE3F0] overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 text-sm">
              <span className="text-[#525B80]">50% Deposit Collected Upfront</span>
              <span className="font-mono tabular-nums font-semibold text-[#111633]">
                {formatKes(calcFin.depositKes)}
              </span>
            </div>
            <div className="flex items-center justify-between px-4 py-3 text-sm">
              <span className="text-[#525B80]">
                Jar 1 · Hard Build (Domain {formatKes(calcFin.domainCost)} + Ops{' '}
                {formatKes(calcTier.costs.opsTestingKes)})
              </span>
              <span className="font-mono tabular-nums font-semibold text-rose-700">
                {formatKes(calcFin.jar1HardBuild)}
              </span>
            </div>
            <div className="flex items-center justify-between px-4 py-3 text-sm">
              <span className="text-[#525B80]">
                Jar 2 · Growth Engine (Facebook Ad Prepaid)
              </span>
              <span className="font-mono tabular-nums font-semibold text-amber-700">
                {formatKes(calcFin.jar2GrowthAd)}
              </span>
            </div>
            <div className="flex items-center justify-between bg-[#0D1333] px-4 py-3.5 text-sm text-white">
              <span className="font-semibold text-amber-300">
                Jar 3 · Pure Net Profit ({calcFin.marginPct}% margin)
              </span>
              <span className="font-mono tabular-nums font-bold text-white">
                {formatKes(calcFin.jar3NetProfit)}
              </span>
            </div>
          </div>

          <p className="text-xs text-[#525B80] leading-relaxed">
            The 50% upfront deposit ({formatKes(calcFin.depositKes)}) covers Jar 1 + Jar 2 ({formatKes(calcFin.jar1HardBuild + calcFin.jar2GrowthAd)}), guaranteeing zero downside risk even if a client stalls mid-project.
          </p>
        </section>

        <section className="xl:col-span-6 rounded-2xl border border-[#DFE3F0] bg-white p-6 space-y-5">
          <h2 className="font-editorial text-lg font-semibold text-[#111633]">
            Side A · Safe Collection Channels &amp; Milestone Policy
          </h2>

          <div className="space-y-4 text-sm text-[#2A3256] leading-relaxed">
            <div className="rounded-xl border border-[#DFE3F0] bg-[#F5F6FA] p-4 space-y-1.5">
              <div className="font-semibold text-[#111633]">
                1. Pochi la Biashara (Now) -&gt; Lipa na M-Pesa Buy Goods Till (Month 2+)
              </div>
              <p className="text-xs text-[#525B80] leading-relaxed">
                Activate Pochi inside <span className="font-mono">*334#</span> or M-Pesa App (Grow -&gt; Pochi) for KES 0. It separates agency revenue from personal funds and blocks unauthorized reversals. In Month 2+, register a free Safaricom Buy Goods Till using your National ID or Business Name so Tier 5–7 buyers see an official brand name on payment prompts.
              </p>
            </div>

            <div className="rounded-xl border border-[#DFE3F0] bg-[#F5F6FA] p-4 space-y-1.5">
              <div className="font-semibold text-[#111633]">
                2. Strict 50% / 50% Milestone Gate
              </div>
              <p className="text-xs text-[#525B80] leading-relaxed">
                Collect 50% upfront before buying the domain. Deploy the staging preview on <span className="font-mono">*.workers.dev</span> in Stage 4. Never attach the client&rsquo;s custom domain or hand over Zoho Mail / <span className="font-mono">/admin</span> logins until the remaining 50% clears.
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Side B: Track B Client M-Pesa Architecture Flow + Fee Simulator */}
      <section className="rounded-2xl border border-[#DFE3F0] bg-white p-6 space-y-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-[#EBEEF6] pb-4">
          <div className="flex items-center gap-2">
            <ArrowLeftRight className="h-4 w-4 text-[#3B4CCA]" />
            <h2 className="font-editorial text-lg font-semibold text-[#111633]">
              Side B · Automated M-Pesa Architecture for Track B Clients (Tiers 5–7)
            </h2>
          </div>
          <span className="font-mono text-xs font-medium text-[#3B4CCA]">
            Cloudflare Workers + D1 Database ($0/mo free tier)
          </span>
        </div>

        {/* Clean 5-Node Technical Flow Schematic */}
        <div className="rounded-xl border border-[#1E2759] bg-gradient-to-r from-[#0B102B] via-[#121A44] to-[#1D1E52] p-5 text-white overflow-x-auto">
          <div className="text-xs font-medium text-amber-300 mb-3">
            Track B Request &amp; Webhook Lifecycle
          </div>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
            {[
              { step: '01', title: 'Customer Checkout', sub: 'Enters 07XX M-Pesa No.' },
              { step: '02', title: 'STK Push Prompt', sub: 'Paystack KE / Daraja' },
              { step: '03', title: 'Webhook Verify', sub: 'Cloudflare Worker Secret' },
              { step: '04', title: 'D1 Ledger Commit', sub: 'Receipt + Stock Deduct' },
              { step: '05', title: 'Auto-Unlock / Admin', sub: 'Portal, QR or Order Log' },
            ].map((node, idx, arr) => (
              <React.Fragment key={node.step}>
                <div className="rounded-lg border border-indigo-400/25 bg-indigo-950/60 px-3.5 py-2.5 flex-1">
                  <div className="font-mono text-[10px] text-amber-300">{node.step}</div>
                  <div className="font-semibold text-white">{node.title}</div>
                  <div className="text-[11px] text-indigo-200/80">{node.sub}</div>
                </div>
                {idx < arr.length - 1 && (
                  <ArrowRight className="hidden md:block h-4 w-4 shrink-0 text-amber-300" />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#111633]">
                Option 1: Paystack Kenya (Recommended for 2–5 Day SLA)
              </h3>
              <span className="font-mono text-xs font-semibold text-[#3B4CCA]">
                1.5% M-Pesa
              </span>
            </div>
            <ul className="space-y-2 text-xs text-[#2A3256]">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3B4CCA]" />
                <span>
                  <span className="font-semibold">Zero Fixed Fees:</span> KES 0 setup, KES 0/month, 1.5% per successful M-Pesa sale (2.9% local cards).
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3B4CCA]" />
                <span>
                  <span className="font-semibold">Settlements:</span> Automatic T+2 working days straight to the client&rsquo;s Kenyan bank or M-Pesa.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3B4CCA]" />
                <span>
                  <span className="font-semibold">Fast Launch:</span> Bypasses the 1–3 week Safaricom Go-Live &amp; Passkey queue so you deliver inside 2–5 days.
                </span>
              </li>
            </ul>
          </div>

          <div className="rounded-xl border border-[#DFE3F0] bg-[#F5F6FA] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#111633]">
                Option 2: Direct Safaricom Daraja (Existing Paybill/Till)
              </h3>
              <span className="font-mono text-xs font-semibold text-[#525B80]">
                0% Gateway Fee
              </span>
            </div>
            <ul className="space-y-2 text-xs text-[#2A3256]">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#525B80]" />
                <span>
                  <span className="font-semibold">Architecture:</span> Cloudflare Workers running Daraja OAuth + <span className="font-mono">lnmo/stkpush</span> + callback URL logging receipts in D1.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
                <span>
                  <span className="font-semibold">SLA Protection:</span> Put in writing that your 5-day build finishes on Safaricom Sandbox + live site ready; live production switch happens once Safaricom issues Go-Live credentials.
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Interactive Gateway Onboarding Timelines (Paystack vs. Daraja Scenario A & B) */}
        <div className="rounded-xl border border-[#DFE3F0] bg-white p-5 space-y-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between border-b border-[#EBEEF6] pb-4">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#3B4CCA]" />
              <div>
                <h3 className="text-sm font-bold text-[#111633]">
                  Gateway Onboarding &amp; Go-Live Timelines
                </h3>
                <p className="text-xs text-[#5B6489]">
                  Choose the client&rsquo;s starting point to set realistic launch expectations
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#EEF0F8] p-1">
              <button
                type="button"
                onClick={() => setTimelineTab('paystack')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  timelineTab === 'paystack'
                    ? 'bg-[#0D1333] text-amber-300 shadow-xs'
                    : 'text-[#525B80] hover:text-[#0D1333]'
                }`}
              >
                Paystack KE (24–72 Hours)
              </button>
              <button
                type="button"
                onClick={() => setTimelineTab('daraja_a')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  timelineTab === 'daraja_a'
                    ? 'bg-[#0D1333] text-amber-300 shadow-xs'
                    : 'text-[#525B80] hover:text-[#0D1333]'
                }`}
              >
                Daraja A: Active Till (1–3 Days)
              </button>
              <button
                type="button"
                onClick={() => setTimelineTab('daraja_b')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  timelineTab === 'daraja_b'
                    ? 'bg-[#0D1333] text-amber-300 shadow-xs'
                    : 'text-[#525B80] hover:text-[#0D1333]'
                }`}
              >
                Daraja B: No Till Yet (2–5 Weeks)
              </button>
            </div>
          </div>

          {timelineTab === 'paystack' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-semibold text-[#3B4CCA]">
                    Fastest Path · 24 – 72 Hours Total
                  </div>
                  <h4 className="font-editorial text-base font-semibold text-[#111633]">
                    Paystack Kenya (Processes M-Pesa Natively Without Separate Daraja Setup)
                  </h4>
                </div>
                <span className="font-mono text-xs font-semibold text-emerald-700">
                  Fits 2–5 Day Delivery SLA
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="rounded-xl border border-[#DFE3F0] bg-[#F5F6FA] p-4 space-y-1.5">
                  <div className="font-mono text-xs font-bold text-[#3B4CCA]">
                    Step 1 · 15–30 Minutes
                  </div>
                  <div className="text-sm font-semibold text-[#111633]">
                    Account Setup &amp; Document Upload
                  </div>
                  <p className="text-xs text-[#525B80] leading-relaxed">
                    The client signs up and uploads their National ID, KRA PIN, Business Registration Certificate, and bank or M-Pesa settlement details.
                  </p>
                </div>

                <div className="rounded-xl border border-[#DFE3F0] bg-[#F5F6FA] p-4 space-y-1.5">
                  <div className="font-mono text-xs font-bold text-[#3B4CCA]">
                    Step 2 · 24–48 Hours (Up to 72h)
                  </div>
                  <div className="text-sm font-semibold text-[#111633]">
                    Compliance Review
                  </div>
                  <p className="text-xs text-[#525B80] leading-relaxed">
                    24 to 48 hours (up to 72 hours if there are document queries). Paystack often sets accounts to &ldquo;Pre-approved&rdquo; quickly so live payments start while final background checks finish.
                  </p>
                </div>

                <div className="rounded-xl border border-[#DFE3F0] bg-[#F5F6FA] p-4 space-y-1.5">
                  <div className="font-mono text-xs font-bold text-[#3B4CCA]">
                    Step 3 · 5 Minutes
                  </div>
                  <div className="text-sm font-semibold text-[#111633]">
                    API Key Handover &amp; Cloudflare Setup
                  </div>
                  <p className="text-xs text-[#525B80] leading-relaxed">
                    Once live, the client copies Public and Secret keys from <span className="font-mono">Settings → API Keys &amp; Webhooks</span>, and you add them via <span className="font-mono">wrangler secret put</span> or the Cloudflare dashboard.
                  </p>
                </div>
              </div>
            </div>
          )}

          {timelineTab === 'daraja_a' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-semibold text-amber-700">
                    Safaricom Daraja Scenario A · 1 to 3 Business Days
                  </div>
                  <h4 className="font-editorial text-base font-semibold text-[#111633]">
                    Client Already Has an Active Paybill/Till &amp; M-Pesa Business Portal Login
                  </h4>
                </div>
                <span className="font-mono text-xs font-semibold text-amber-700">
                  Can Stretch 5–7 Days if Callback Not Live
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="rounded-xl border border-[#DFE3F0] bg-[#F5F6FA] p-4 space-y-1.5">
                  <div className="font-mono text-xs font-bold text-[#3B4CCA]">
                    Step 1 · 20 Minutes
                  </div>
                  <div className="text-sm font-semibold text-[#111633]">
                    Daraja App &amp; Go-Live Request
                  </div>
                  <p className="text-xs text-[#525B80] leading-relaxed">
                    The client creates a Daraja account, creates an app, and submits the &ldquo;Go Live&rdquo; request using their existing Shortcode and M-Pesa Admin username.
                  </p>
                </div>

                <div className="rounded-xl border border-[#DFE3F0] bg-[#F5F6FA] p-4 space-y-1.5">
                  <div className="font-mono text-xs font-bold text-amber-700">
                    Step 2 · 24 Working Hrs – 3 Business Days
                  </div>
                  <div className="text-sm font-semibold text-[#111633]">
                    Safaricom Approval
                  </div>
                  <p className="text-xs text-[#525B80] leading-relaxed">
                    Typically 24 working hours to 3 business days, though it can stretch to 5–7 days if callback URLs aren&rsquo;t live over HTTPS yet or if Safaricom needs clarification.
                  </p>
                </div>

                <div className="rounded-xl border border-[#DFE3F0] bg-[#F5F6FA] p-4 space-y-1.5">
                  <div className="font-mono text-xs font-bold text-[#3B4CCA]">
                    Step 3 · 5 Minutes
                  </div>
                  <div className="text-sm font-semibold text-[#111633]">
                    API Key Handover &amp; Cloudflare Setup
                  </div>
                  <p className="text-xs text-[#525B80] leading-relaxed">
                    Once approved, Safaricom emails the production Consumer Key, Consumer Secret, and Passkey for your Cloudflare Worker Secrets.
                  </p>
                </div>
              </div>
            </div>
          )}

          {timelineTab === 'daraja_b' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-semibold text-rose-700">
                    Safaricom Daraja Scenario B · 2 to 5 Weeks Total
                  </div>
                  <h4 className="font-editorial text-base font-semibold text-[#111633]">
                    Client Does NOT Have a Paybill or Till Yet
                  </h4>
                </div>
                <span className="font-mono text-xs font-semibold text-rose-700">
                  Biggest Onboarding Bottleneck
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-4 space-y-1.5">
                  <div className="font-mono text-xs font-bold text-rose-700">
                    Phase 1 · 1 to 3 Weeks
                  </div>
                  <div className="text-sm font-semibold text-[#111633]">
                    Paybill / Till Application &amp; M-Pesa Org Portal Credentials
                  </div>
                  <p className="text-xs text-[#434C70] leading-relaxed">
                    You cannot apply for live Daraja keys without an active shortcode. Applying for a Till/Paybill and receiving separate M-Pesa Org Portal Administrator credentials (requiring signed forms and IDs submitted to Safaricom Business) causes the biggest bottleneck.
                  </p>
                </div>

                <div className="rounded-xl border border-[#DFE3F0] bg-[#F5F6FA] p-4 space-y-1.5">
                  <div className="font-mono text-xs font-bold text-[#3B4CCA]">
                    Phase 2 · 1 to 3 Business Days After Shortcode Activation
                  </div>
                  <div className="text-sm font-semibold text-[#111633]">
                    Daraja Go-Live &amp; Key Handover
                  </div>
                  <p className="text-xs text-[#525B80] leading-relaxed">
                    Only once the shortcode and M-Pesa Admin login are active can the client submit the Daraja Go-Live request (24 working hours to 3 business days) to receive Consumer Key, Consumer Secret, and Passkey. Recommend Paystack KE in the meantime so the client sells within 24–72 hours.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Client Gateway Fee & Settlement Calculator */}
        <div className="rounded-xl border border-[#DFE3F0] bg-[#F5F6FA] p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Calculator className="h-4 w-4 text-[#3B4CCA]" />
            <h3 className="text-sm font-semibold text-[#111633]">
              Client Gateway Fee &amp; Net Payout Simulator (Show Track B Buyers)
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-[#2A3256]">
                Average Customer Order (KES)
              </label>
              <input
                type="number"
                min={0}
                step={100}
                value={avgOrderKes}
                onChange={(e) => setAvgOrderKes(Math.max(0, Number(e.target.value)))}
                className="mt-1.5 w-full rounded-lg border border-[#D4DAEC] bg-white px-3 py-2 font-mono text-sm text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#2A3256]">
                Monthly Online Orders
              </label>
              <input
                type="number"
                min={0}
                step={5}
                value={monthlyOrders}
                onChange={(e) => setMonthlyOrders(Math.max(0, Number(e.target.value)))}
                className="mt-1.5 w-full rounded-lg border border-[#D4DAEC] bg-white px-3 py-2 font-mono text-sm text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#2A3256]">
                Card Checkout Share ({cardSharePct}% Cards / {100 - cardSharePct}% M-Pesa)
              </label>
              <input
                type="range"
                min={0}
                max={50}
                step={5}
                value={cardSharePct}
                onChange={(e) => setCardSharePct(Number(e.target.value))}
                className="mt-3 w-full accent-[#3B4CCA]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-[#DFE3F0] bg-white p-3.5">
              <div className="text-[11px] text-[#5B6489]">Client Monthly Sales</div>
              <div className="mt-0.5 font-mono tabular-nums text-lg font-bold text-[#111633]">
                {formatKes(gatewaySim.grossSales)}
              </div>
            </div>
            <div className="rounded-lg border border-[#DFE3F0] bg-white p-3.5">
              <div className="text-[11px] text-[#5B6489]">
                Paystack KE Fees (1.5% M-Pesa / 2.9% Card)
              </div>
              <div className="mt-0.5 font-mono tabular-nums text-lg font-bold text-rose-700">
                -{formatKes(gatewaySim.paystackTotalFees)}
              </div>
            </div>
            <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-3.5">
              <div className="text-[11px] text-emerald-900">
                Client Net Settlement (T+2)
              </div>
              <div className="mt-0.5 font-mono tabular-nums text-lg font-bold text-emerald-900">
                {formatKes(gatewaySim.paystackNetClient)}
              </div>
            </div>
          </div>
        </div>

        {/* Golden Compliance Rule Interactive Checklist */}
        <div className="rounded-xl border border-[#DFE3F0] bg-white p-5 space-y-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[#3B4CCA]" />
            <h3 className="text-sm font-bold text-[#111633]">
              Golden Compliance Rule: Pre-Handover Verification
            </h3>
          </div>
          <div className="space-y-2">
            {complianceItems.map((label, index) => {
              const checked = Boolean(complianceChecks[index]);
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() =>
                    setComplianceChecks((prev) => ({
                      ...prev,
                      [index]: !prev[index],
                    }))
                  }
                  className="w-full flex items-start gap-2.5 text-left text-xs text-[#2A3256] hover:text-[#111633] py-1"
                >
                  {checked ? (
                    <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-[#3B4CCA]" />
                  ) : (
                    <Square className="mt-0.5 h-4 w-4 shrink-0 text-[#9DA5C4]" />
                  )}
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
