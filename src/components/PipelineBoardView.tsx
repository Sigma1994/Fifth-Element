import React, { useMemo, useState } from 'react';
import {
  CheckSquare,
  Square,
  Clock,
  Lock,
  Unlock,
  Plus,
  Search,
  Pencil,
  Trash2,
  Receipt,
  ChevronRight,
  CalendarClock,
  RotateCcw,
  LayoutGrid,
  Table2,
  Copy,
  Check,
  BookOpen,
  FileText,
  ExternalLink,
} from 'lucide-react';
import {
  PIPELINE_STAGES,
  TIERS,
  buildStageHandoverMessage,
  buildStagePreviewMessage,
  formatKes,
  getTierFinancials,
  normalizeKenyanPhone,
} from '../data/playbook';
import { AgencySettings, ClientDeal, StageId } from '../types/playbook';

interface PipelineBoardViewProps {
  deals: ClientDeal[];
  settings: AgencySettings;
  onToggleGate: (
    dealId: string,
    field: 'depositCleared' | 'assetsReceived' | 'balanceCleared'
  ) => void;
  onMoveStage: (dealId: string, nextStage: StageId) => void;
  onEditDeal: (deal: ClientDeal) => void;
  onDeleteDeal: (dealId: string) => void;
  onOpenNewDeal: () => void;
  onOpenReceiptForDeal: (deal: ClientDeal) => void;
  onOpenDeliverableForDeal: (deal: ClientDeal) => void;
  onResetSampleDeals: () => void;
  onClearAllDeals: () => void;
}

export const PipelineBoardView: React.FC<PipelineBoardViewProps> = ({
  deals,
  settings,
  onToggleGate,
  onMoveStage,
  onEditDeal,
  onDeleteDeal,
  onOpenNewDeal,
  onOpenReceiptForDeal,
  onOpenDeliverableForDeal,
  onResetSampleDeals,
  onClearAllDeals,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [stageFilter, setStageFilter] = useState<'ALL' | StageId>('ALL');
  const [viewMode, setViewMode] = useState<'kanban' | 'ledger'>('kanban');
  const [showStageSops, setShowStageSops] = useState(false);
  const [copiedDealId, setCopiedDealId] = useState<string | null>(null);

  const filteredDeals = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return deals.filter((deal) => {
      if (stageFilter !== 'ALL' && deal.stage !== stageFilter) return false;
      if (!q) return true;
      return (
        deal.businessName.toLowerCase().includes(q) ||
        deal.clientName.toLowerCase().includes(q) ||
        deal.domainName.toLowerCase().includes(q)
      );
    });
  }, [deals, searchQuery, stageFilter]);

  const summary = useMemo(() => {
    let totalPipelineKes = 0;
    let collectedKes = 0;
    let totalNetProfitKes = 0;
    let activeClockCount = 0;
    let gatedCount = 0;

    deals.forEach((deal) => {
      const tier = TIERS.find((t) => t.id === deal.tierId) ?? TIERS[0];
      const fin = getTierFinancials(
        tier,
        deal.domainType,
        deal.customDomainUpchargeKes + (deal.emailUpchargeKes ?? 0)
      );
      totalPipelineKes += fin.clientPrice;
      totalNetProfitKes += fin.netProfit;
      if (deal.depositCleared) collectedKes += fin.depositKes;
      if (deal.balanceCleared) collectedKes += fin.balanceKes;

      if (deal.stage !== 'completed') {
        if (deal.depositCleared && deal.assetsReceived) {
          activeClockCount += 1;
        } else if (
          deal.stage === 'lock_in' ||
          deal.depositCleared ||
          deal.assetsReceived
        ) {
          gatedCount += 1;
        }
      }
    });

    return {
      totalPipelineKes,
      collectedKes,
      totalNetProfitKes,
      activeClockCount,
      gatedCount,
    };
  }, [deals]);

  const stageOrder: StageId[] = [
    'triage',
    'lock_in',
    'building',
    'preview',
    'completed',
  ];

  const copyContextualScript = async (deal: ClientDeal) => {
    const tier = TIERS.find((t) => t.id === deal.tierId) ?? TIERS[0];
    const fin = getTierFinancials(
      tier,
      deal.domainType,
      deal.customDomainUpchargeKes + (deal.emailUpchargeKes ?? 0)
    );

    let message = '';
    if (deal.stage === 'triage') {
      message = `Hi ${deal.clientName}, thanks for reaching out to ${settings.agencyName}! Quick question before I share exact pricing: Do you need automated M-Pesa STK Push payment directly on the website, or is WhatsApp ordering/booking fine for ${deal.businessName}?`;
    } else if (deal.stage === 'lock_in') {
      const missing: string[] = [];
      if (!deal.depositCleared)
        missing.push(
          `50% deposit (${formatKes(fin.depositKes)}) to ${settings.pochiOrTill}`
        );
      if (!deal.assetsReceived)
        missing.push(
          'your text, service prices & high-res photos sent as WhatsApp Documents'
        );
      message =
        missing.length > 0
          ? `Hi ${deal.clientName}, to start your ${tier.deliveryLabel} build clock for ${deal.businessName}, we just need: ${missing.join(
              ' AND '
            )}.`
          : `✅ DEPOSIT CONFIRMED — ${settings.agencyName}\n• Client: ${deal.clientName} / ${deal.businessName}\n• Package: Tier ${tier.id} — ${tier.name}\n• Total Agreed: ${formatKes(
              fin.clientPrice
            )} | Deposit Paid: ${formatKes(fin.depositKes)} | Balance on Preview: ${formatKes(
              fin.balanceKes
            )}\n• Delivery Clock Starts Now: Live preview link ready in ${tier.deliveryLabel}.`;
    } else if (deal.stage === 'building') {
      message = `Quick update from ${settings.agencyName}: ${deal.businessName} is actively in Rapid Build (Tier ${tier.id} · ${tier.deliveryLabel} SLA). Your staging link on *.workers.dev will arrive shortly for review.`;
    } else if (deal.stage === 'preview') {
      message = buildStagePreviewMessage({
        agencyName: settings.agencyName,
        clientName: deal.clientName,
        businessName: deal.businessName,
        previewUrl: deal.previewUrl,
        balanceKes: fin.balanceKes,
        pochiOrTill: settings.pochiOrTill,
      });
    } else {
      message = buildStageHandoverMessage({
        agencyName: settings.agencyName,
        clientName: deal.clientName,
        businessName: deal.businessName,
        domainName: deal.domainName,
        tierName: tier.name,
      });
    }

    try {
      await navigator.clipboard.writeText(message);
      setCopiedDealId(deal.id);
      setTimeout(() => {
        setCopiedDealId((cur) => (cur === deal.id ? null : cur));
      }, 1800);
    } catch {
      // Clipboard fallback
    }
  };

  return (
    <div className="space-y-8">
      {/* Midnight Sapphire Pipeline Command Banner */}
      <section className="rounded-2xl border border-[#1E2759] bg-gradient-to-br from-[#0B102B] via-[#121A44] to-[#1D1E52] text-white p-7 sm:p-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2.5">
          <div className="text-xs font-medium text-amber-300">
            5-Stage WhatsApp Business Operations · Zero Bottlenecks
          </div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold tracking-tight text-white [text-wrap:balance]">
            Client Pipeline &amp; Gatekeeper Board
          </h1>
          <p className="max-w-2xl text-sm text-indigo-100/85 leading-relaxed">
            Delivery clocks remain paused until both{' '}
            <span className="font-semibold text-amber-300">(a) 50% M-Pesa deposit</span>{' '}
            clears and{' '}
            <span className="font-semibold text-amber-300">(b) WhatsApp Documents</span>{' '}
            arrive. Custom domains and Zoho/Admin logins stay locked until final 50% clears.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setShowStageSops((v) => !v)}
            className="inline-flex items-center gap-2 rounded-lg border border-indigo-400/35 bg-indigo-950/60 px-3.5 py-2 text-xs font-medium text-indigo-100 hover:bg-indigo-900/60 whitespace-nowrap"
          >
            <BookOpen className="h-3.5 w-3.5 text-amber-300" />
            {showStageSops ? 'Hide Stage SOPs' : 'View 5-Stage SOPs'}
          </button>
          {deals.length > 0 ? (
            <button
              type="button"
              onClick={onClearAllDeals}
              className="inline-flex items-center gap-2 rounded-lg border border-indigo-400/35 bg-indigo-950/60 px-3.5 py-2 text-xs font-medium text-indigo-100 hover:bg-indigo-900/60 whitespace-nowrap"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear All ({deals.length})
            </button>
          ) : (
            <button
              type="button"
              onClick={onResetSampleDeals}
              className="inline-flex items-center gap-2 rounded-lg border border-indigo-400/35 bg-indigo-950/60 px-3.5 py-2 text-xs font-medium text-indigo-100 hover:bg-indigo-900/60 whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Load Sample Deals
            </button>
          )}
          <button
            type="button"
            onClick={onOpenNewDeal}
            className="inline-flex items-center gap-2 rounded-lg bg-amber-400 px-4 py-2 text-sm font-semibold text-[#0B102B] hover:bg-amber-300 whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            New Client Deal
          </button>
        </div>
      </section>

      {/* Pipeline KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#DFE3F0] bg-white p-5">
          <div className="text-xs font-medium text-[#525B80]">Total Pipeline Value</div>
          <div className="mt-1 font-mono tabular-nums text-2xl font-bold text-[#111633]">
            {formatKes(summary.totalPipelineKes)}
          </div>
          <div className="mt-1 font-mono tabular-nums text-xs text-[#3B4CCA]">
            Projected Net: {formatKes(summary.totalNetProfitKes)}
          </div>
        </div>
        <div className="rounded-xl border border-[#DFE3F0] bg-white p-5">
          <div className="text-xs font-medium text-[#525B80]">Cash Collected (50% / 100%)</div>
          <div className="mt-1 font-mono tabular-nums text-2xl font-bold text-emerald-700">
            {formatKes(summary.collectedKes)}
          </div>
          <div className="mt-1 font-mono tabular-nums text-xs text-[#5B6489]">
            Outstanding: {formatKes(summary.totalPipelineKes - summary.collectedKes)}
          </div>
        </div>
        <div className="rounded-xl border border-[#DFE3F0] bg-white p-5">
          <div className="text-xs font-medium text-[#525B80]">Active Delivery Clocks</div>
          <div className="mt-1 font-mono tabular-nums text-2xl font-bold text-[#3B4CCA]">
            {summary.activeClockCount}
          </div>
          <div className="mt-1 text-xs text-[#5B6489]">
            Both 50% deposit &amp; WhatsApp docs verified
          </div>
        </div>
        <div className="rounded-xl border border-[#DFE3F0] bg-white p-5">
          <div className="text-xs font-medium text-[#525B80]">Paused at Gatekeeper</div>
          <div className="mt-1 font-mono tabular-nums text-2xl font-bold text-amber-700">
            {summary.gatedCount}
          </div>
          <div className="mt-1 text-xs text-[#5B6489]">
            Clock protected until inputs arrive
          </div>
        </div>
      </div>

      {/* Expandable 5-Stage Playbook SOP Reference */}
      {showStageSops && (
        <section className="grid grid-cols-1 gap-4 md:grid-cols-5">
          {PIPELINE_STAGES.map((st) => (
            <div
              key={st.id}
              className="rounded-xl border border-[#DFE3F0] bg-white p-4 space-y-2.5"
            >
              <div className="text-xs font-mono font-semibold text-[#3B4CCA]">
                Stage {st.stageNumber} · {st.whatsappLabel}
              </div>
              <h3 className="font-editorial text-base font-semibold text-[#111633]">
                {st.title}
              </h3>
              <ul className="space-y-1.5 text-xs text-[#434C70] leading-relaxed">
                {st.tasks.map((task) => (
                  <li key={task} className="flex items-start gap-1.5">
                    <span className="text-[#3B4CCA] font-bold">•</span>
                    <span>{task}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}

      {/* View Switcher + Filter Toolbar */}
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center rounded-lg bg-[#E6E9F5] p-1">
            <button
              type="button"
              onClick={() => setViewMode('kanban')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                viewMode === 'kanban'
                  ? 'bg-white text-[#0D1333] shadow-xs'
                  : 'text-[#525B80] hover:text-[#0D1333]'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Stage Board
            </button>
            <button
              type="button"
              onClick={() => setViewMode('ledger')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                viewMode === 'ledger'
                  ? 'bg-white text-[#0D1333] shadow-xs'
                  : 'text-[#525B80] hover:text-[#0D1333]'
              }`}
            >
              <Table2 className="h-3.5 w-3.5" />
              Ledger Table
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#E6E9F5] p-1">
            <button
              type="button"
              onClick={() => setStageFilter('ALL')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                stageFilter === 'ALL'
                  ? 'bg-white text-[#0D1333] shadow-xs font-semibold'
                  : 'text-[#525B80] hover:text-[#0D1333]'
              }`}
            >
              All ({deals.length})
            </button>
            {PIPELINE_STAGES.map((st) => {
              const count = deals.filter((d) => d.stage === st.id).length;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setStageFilter(st.id)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    stageFilter === st.id
                      ? 'bg-white text-[#0D1333] shadow-xs font-semibold'
                      : 'text-[#525B80] hover:text-[#0D1333]'
                  }`}
                >
                  {st.stageNumber}. {st.title.split(' ')[0]} ({count})
                </button>
              );
            })}
          </div>
        </div>

        <div className="relative w-full xl:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7A83A8]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search client, business, domain..."
            className="w-full rounded-lg border border-[#D4DAEC] bg-white pl-9 pr-3 py-2 text-sm text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
          />
        </div>
      </div>

      {/* Mode 0: Clean Empty State when 0 projects exist */}
      {deals.length === 0 ? (
        <section className="rounded-2xl border border-[#DFE3F0] bg-white p-8 sm:p-12 text-center space-y-5">
          <div className="mx-auto max-w-xl space-y-2">
            <div className="text-xs font-semibold text-[#3B4CCA]">
              0 Active Projects · Clean Workspace Ready
            </div>
            <h2 className="font-editorial text-2xl font-semibold text-[#111633]">
              Start Your First Client Project
            </h2>
            <p className="text-sm text-[#525B80] leading-relaxed">
              Log a lead from Facebook Ads or WhatsApp to track their 50% M-Pesa deposit gatekeeper, WhatsApp Document intake, Cloudflare staging preview, final 50% balance, and one-click Deliverable PDF receipt.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={onOpenNewDeal}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0D1333] px-5 py-2.5 text-sm font-semibold text-amber-300 hover:bg-[#192359] transition-colors"
            >
              <Plus className="h-4 w-4" />
              Log First Client Deal
            </button>
            <button
              type="button"
              onClick={onResetSampleDeals}
              className="inline-flex items-center gap-2 rounded-lg border border-[#D4DAEC] bg-[#F5F6FA] px-4 py-2.5 text-sm font-medium text-[#2A3256] hover:bg-[#EBEEF8] transition-colors"
            >
              <RotateCcw className="h-4 w-4" />
              Load Sample Deals
            </button>
          </div>
        </section>
      ) : viewMode === 'kanban' ? (
        <div className="space-y-6">
          {filteredDeals.length === 0 ? (
            <div className="rounded-2xl border border-[#DFE3F0] bg-white px-6 py-10 text-center text-sm text-[#5B6489]">
              No matching deals found for the current stage filter or search query.
            </div>
          ) : null}
          {PIPELINE_STAGES.filter(
            (st) => stageFilter === 'ALL' || stageFilter === st.id
          ).map((stage) => {
            const stageDeals = filteredDeals.filter((d) => d.stage === stage.id);
            const stageIdx = stageOrder.indexOf(stage.id);
            if (stageFilter === 'ALL' && stageDeals.length === 0) return null;

            return (
              <section
                key={stage.id}
                className="rounded-2xl border border-[#DFE3F0] bg-white overflow-hidden"
              >
                <div className="border-b border-[#DFE3F0] bg-[#F5F6FA] px-6 py-4">
                  <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#5B6489]">
                        <span className="font-mono font-bold text-[#3B4CCA]">
                          Stage {stage.stageNumber}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>WhatsApp Label: {stage.whatsappLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {stageDeals.length} {stageDeals.length === 1 ? 'deal' : 'deals'}
                        </span>
                      </div>
                      <h2 className="mt-0.5 font-editorial text-lg font-semibold text-[#111633]">
                        {stage.title}
                      </h2>
                    </div>
                    <p className="text-xs text-[#525B80] max-w-xl">{stage.ruleSummary}</p>
                  </div>
                </div>

                {stageDeals.length === 0 ? (
                  <div className="px-6 py-8 text-center text-sm text-[#5B6489]">
                    No deals currently in Stage {stage.stageNumber} ({stage.title}).
                  </div>
                ) : (
                  <div className="divide-y divide-[#EBEEF6]">
                    {stageDeals.map((deal) => {
                      const tier = TIERS.find((t) => t.id === deal.tierId) ?? TIERS[0];
                      const fin = getTierFinancials(
                        tier,
                        deal.domainType,
                        deal.customDomainUpchargeKes + (deal.emailUpchargeKes ?? 0)
                      );
                      const clockUnlocked = deal.depositCleared && deal.assetsReceived;
                      const canAttachDomain = deal.balanceCleared;
                      const milestoneCount =
                        (deal.depositCleared ? 1 : 0) +
                        (deal.assetsReceived ? 1 : 0) +
                        (deal.balanceCleared ? 1 : 0);

                      return (
                        <div key={deal.id} className="p-6 space-y-4">
                          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                            <div className="space-y-1.5">
                              <div className="flex flex-wrap items-center gap-2 text-xs text-[#5B6489]">
                                <span
                                  className={`font-mono font-bold ${
                                    tier.track === 'B' ? 'text-[#3B4CCA]' : 'text-teal-700'
                                  }`}
                                >
                                  {tier.code} · {tier.name}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span>SLA {tier.deliveryLabel}</span>
                                {tier.track === 'B' && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span>
                                      {deal.paymentGateway === 'daraja'
                                        ? 'Safaricom Daraja'
                                        : 'Paystack Kenya'}
                                    </span>
                                  </>
                                )}
                                {deal.domainName && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="font-mono text-[#2A3256]">
                                      {deal.domainName}
                                    </span>
                                  </>
                                )}
                              </div>

                              <h3 className="font-editorial text-lg font-semibold text-[#111633]">
                                {deal.businessName}{' '}
                                <span className="font-sans text-sm font-normal text-[#5B6489]">
                                  — {deal.clientName}
                                </span>
                              </h3>

                              {deal.zohoEmails && (
                                <p className="text-xs font-mono text-[#3B4CCA]">
                                  {deal.emailProvider === 'google_workspace'
                                    ? 'Google Workspace (Client-Billed)'
                                    : deal.emailProvider === 'gmail_routing'
                                    ? 'Gmail Routing (KES 0/mo)'
                                    : 'Zoho Mail'}
                                  : {deal.zohoEmails}
                                  {deal.emailUpchargeKes && deal.emailUpchargeKes > 0
                                    ? ` (+${formatKes(deal.emailUpchargeKes)} setup)`
                                    : ''}
                                </p>
                              )}

                              {deal.notes && (
                                <p className="text-xs text-[#525B80]">{deal.notes}</p>
                              )}
                            </div>

                            <div className="flex flex-wrap items-center gap-4 shrink-0">
                              <div className="text-left lg:text-right">
                                <div className="font-mono tabular-nums text-lg font-bold text-[#111633]">
                                  {formatKes(fin.clientPrice)}
                                </div>
                                <div className="font-mono tabular-nums text-xs text-emerald-700 font-medium">
                                  Net {formatKes(fin.netProfit)} · {milestoneCount}/3 gates
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => copyContextualScript(deal)}
                                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4DAEC] bg-[#F5F6FA] px-3 py-1.5 text-xs font-medium text-[#111633] hover:bg-[#EBEEF8] whitespace-nowrap"
                                >
                                  {copiedDealId === deal.id ? (
                                    <>
                                      <Check className="h-3.5 w-3.5 text-emerald-700" />
                                      Copied Msg
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="h-3.5 w-3.5" />
                                      Stage Msg
                                    </>
                                  )}
                                </button>

                                {normalizeKenyanPhone(deal.phone) && (
                                  <a
                                    href={`https://wa.me/${normalizeKenyanPhone(deal.phone)}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 rounded-lg border border-[#D4DAEC] bg-white px-2.5 py-1.5 text-xs font-medium text-[#2A3256] hover:bg-[#F5F6FA] whitespace-nowrap"
                                  >
                                    <ExternalLink className="h-3.5 w-3.5 text-[#3B4CCA]" />
                                    WhatsApp
                                  </a>
                                )}

                                <button
                                  type="button"
                                  onClick={() => onOpenReceiptForDeal(deal)}
                                  className="inline-flex items-center gap-1 rounded-lg border border-[#D4DAEC] bg-white px-2.5 py-1.5 text-xs font-medium text-[#2A3256] hover:bg-[#F5F6FA] whitespace-nowrap"
                                >
                                  <Receipt className="h-3.5 w-3.5 text-[#3B4CCA]" />
                                  Receipt
                                </button>

                                <button
                                  type="button"
                                  onClick={() => onOpenDeliverableForDeal(deal)}
                                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium whitespace-nowrap ${
                                    deal.stage === 'completed' || deal.stage === 'preview'
                                      ? 'border border-[#3B4CCA] bg-[#EEF0FA] text-[#0D1333] hover:bg-[#DFE3F8]'
                                      : 'border border-[#D4DAEC] bg-white text-[#2A3256] hover:bg-[#F5F6FA]'
                                  }`}
                                >
                                  <FileText className="h-3.5 w-3.5 text-[#3B4CCA]" />
                                  PDF
                                </button>

                                <select
                                  aria-label={`Change stage for ${deal.businessName}`}
                                  value={deal.stage}
                                  onChange={(e) =>
                                    onMoveStage(deal.id, e.target.value as StageId)
                                  }
                                  className="rounded-lg border border-[#D4DAEC] bg-white px-2.5 py-1.5 text-xs font-medium text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
                                >
                                  {PIPELINE_STAGES.map((st) => (
                                    <option key={st.id} value={st.id}>
                                      {st.stageNumber}. {st.title}
                                    </option>
                                  ))}
                                </select>

                                {stageIdx < stageOrder.length - 1 && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onMoveStage(deal.id, stageOrder[stageIdx + 1])
                                    }
                                    className="inline-flex items-center gap-1 rounded-lg bg-[#0D1333] px-3 py-1.5 text-xs font-semibold text-amber-300 hover:bg-[#192359] whitespace-nowrap"
                                  >
                                    Next: {PIPELINE_STAGES[stageIdx + 1]?.title.split(' ')[0]}
                                    <ChevronRight className="h-3.5 w-3.5" />
                                  </button>
                                )}

                                <button
                                  type="button"
                                  title="Edit deal"
                                  onClick={() => onEditDeal(deal)}
                                  className="inline-flex items-center gap-1 rounded-lg border border-[#D4DAEC] px-2.5 py-1.5 text-xs font-medium text-[#434C70] hover:bg-[#F5F6FA] hover:text-[#111633]"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  title="Delete deal"
                                  onClick={() => onDeleteDeal(deal.id)}
                                  className="rounded-lg border border-[#D4DAEC] p-1.5 text-[#5B6489] hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </div>
                          </div>

                          {/* Gatekeeper & Milestone Bar */}
                          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#EBEEF6] text-xs">
                            <div className="flex flex-wrap items-center gap-4">
                              <button
                                type="button"
                                onClick={() => onToggleGate(deal.id, 'depositCleared')}
                                className="inline-flex items-center gap-1.5 font-medium text-[#2A3256] hover:text-[#0D1333]"
                              >
                                {deal.depositCleared ? (
                                  <CheckSquare className="h-4 w-4 text-emerald-700" />
                                ) : (
                                  <Square className="h-4 w-4 text-[#9DA5C4]" />
                                )}
                                <span>50% Deposit ({formatKes(fin.depositKes)})</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => onToggleGate(deal.id, 'assetsReceived')}
                                className="inline-flex items-center gap-1.5 font-medium text-[#2A3256] hover:text-[#0D1333]"
                              >
                                {deal.assetsReceived ? (
                                  <CheckSquare className="h-4 w-4 text-emerald-700" />
                                ) : (
                                  <Square className="h-4 w-4 text-[#9DA5C4]" />
                                )}
                                <span>WhatsApp Docs &amp; Copy</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => onToggleGate(deal.id, 'balanceCleared')}
                                className="inline-flex items-center gap-1.5 font-medium text-[#2A3256] hover:text-[#0D1333]"
                              >
                                {deal.balanceCleared ? (
                                  <CheckSquare className="h-4 w-4 text-emerald-700" />
                                ) : (
                                  <Square className="h-4 w-4 text-[#9DA5C4]" />
                                )}
                                <span>Final 50% Balance ({formatKes(fin.balanceKes)})</span>
                              </button>
                            </div>

                            <div className="flex flex-wrap items-center gap-4 font-medium">
                              <span
                                className={`inline-flex items-center gap-1.5 ${
                                  clockUnlocked ? 'text-emerald-700' : 'text-amber-700'
                                }`}
                              >
                                <Clock className="h-3.5 w-3.5" />
                                {clockUnlocked
                                  ? `Clock Active (${tier.deliveryLabel})`
                                  : 'Clock Paused (Needs 50% + Docs)'}
                              </span>

                              <span
                                className={`inline-flex items-center gap-1.5 ${
                                  canAttachDomain ? 'text-emerald-700' : 'text-[#5B6489]'
                                }`}
                              >
                                {canAttachDomain ? (
                                  <Unlock className="h-3.5 w-3.5" />
                                ) : (
                                  <Lock className="h-3.5 w-3.5" />
                                )}
                                {canAttachDomain
                                  ? 'Domain & Logins Unlocked'
                                  : 'Domain Locked Until Balance'}
                              </span>

                              {deal.renewalReminderDate && (
                                <span className="inline-flex items-center gap-1.5 font-mono text-[#3B4CCA]">
                                  <CalendarClock className="h-3.5 w-3.5" />
                                  Renewal: {deal.renewalReminderDate}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      ) : (
        /* Mode 2: High-Density Ledger Table View */
        <section className="rounded-2xl border border-[#DFE3F0] bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#DFE3F0] bg-[#F5F6FA] text-xs font-medium text-[#525B80]">
                  <th className="py-3 pl-5 pr-4">Client &amp; Business</th>
                  <th className="py-3 px-4">Tier &amp; SLA</th>
                  <th className="py-3 px-4">Stage</th>
                  <th className="py-3 px-4">Gatekeepers</th>
                  <th className="py-3 px-4 text-right">Price</th>
                  <th className="py-3 px-4 text-right">Net Profit</th>
                  <th className="py-3 pl-4 pr-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EBEEF6] text-sm">
                {filteredDeals.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-[#5B6489]">
                      No matching deals found.
                    </td>
                  </tr>
                ) : (
                  filteredDeals.map((deal) => {
                    const tier = TIERS.find((t) => t.id === deal.tierId) ?? TIERS[0];
                    const fin = getTierFinancials(
                      tier,
                      deal.domainType,
                      deal.customDomainUpchargeKes + (deal.emailUpchargeKes ?? 0)
                    );
                    const stageObj =
                      PIPELINE_STAGES.find((s) => s.id === deal.stage) ??
                      PIPELINE_STAGES[0];
                    return (
                      <tr key={deal.id} className="hover:bg-[#F9FAFD]">
                        <td className="py-3 pl-5 pr-4">
                          <div className="font-semibold text-[#111633]">
                            {deal.businessName}
                          </div>
                          <div className="text-xs text-[#5B6489]">
                            {deal.clientName}
                            {deal.domainName ? ` · ${deal.domainName}` : ''}
                          </div>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="font-mono text-xs font-bold text-[#3B4CCA]">
                            {tier.code} · {tier.deliveryShort}
                          </div>
                          <div className="text-xs text-[#5B6489]">{tier.name}</div>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="text-xs font-semibold text-[#111633]">
                            {stageObj.stageNumber}. {stageObj.title}
                          </div>
                          <div className="text-[11px] text-[#5B6489]">
                            {stageObj.whatsappLabel}
                          </div>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="flex items-center gap-3 text-xs">
                            <button
                              type="button"
                              onClick={() => onToggleGate(deal.id, 'depositCleared')}
                              className={
                                deal.depositCleared
                                  ? 'font-semibold text-emerald-700'
                                  : 'text-[#9DA5C4]'
                              }
                            >
                              50% {deal.depositCleared ? '✓' : '○'}
                            </button>
                            <button
                              type="button"
                              onClick={() => onToggleGate(deal.id, 'assetsReceived')}
                              className={
                                deal.assetsReceived
                                  ? 'font-semibold text-emerald-700'
                                  : 'text-[#9DA5C4]'
                              }
                            >
                              Docs {deal.assetsReceived ? '✓' : '○'}
                            </button>
                            <button
                              type="button"
                              onClick={() => onToggleGate(deal.id, 'balanceCleared')}
                              className={
                                deal.balanceCleared
                                  ? 'font-semibold text-emerald-700'
                                  : 'text-[#9DA5C4]'
                              }
                            >
                              Bal {deal.balanceCleared ? '✓' : '○'}
                            </button>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-[#111633] whitespace-nowrap">
                          {formatKes(fin.clientPrice)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-emerald-700 whitespace-nowrap">
                          {formatKes(fin.netProfit)}
                        </td>
                        <td className="py-3 pl-4 pr-5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => copyContextualScript(deal)}
                              title="Copy Stage WhatsApp Script"
                              className="rounded-md border border-[#D4DAEC] p-1.5 text-[#434C70] hover:bg-[#F5F6FA]"
                            >
                              {copiedDealId === deal.id ? (
                                <Check className="h-3.5 w-3.5 text-emerald-700" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => onOpenReceiptForDeal(deal)}
                              title="Receipt Builder"
                              className="rounded-md border border-[#D4DAEC] p-1.5 text-[#434C70] hover:bg-[#F5F6FA]"
                            >
                              <Receipt className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onOpenDeliverableForDeal(deal)}
                              title="Deliverable & Full Receipt PDF"
                              className="rounded-md border border-[#D4DAEC] p-1.5 text-[#3B4CCA] hover:bg-[#EEF0FA]"
                            >
                              <FileText className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onEditDeal(deal)}
                              title="Edit Deal"
                              className="rounded-md border border-[#D4DAEC] p-1.5 text-[#434C70] hover:bg-[#F5F6FA]"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteDeal(deal.id)}
                              title="Delete Deal"
                              className="rounded-md border border-[#D4DAEC] p-1.5 text-[#5B6489] hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};
