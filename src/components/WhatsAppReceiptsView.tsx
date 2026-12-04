import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  MessageSquare,
  ExternalLink,
  Smartphone,
  Sparkles,
  SlidersHorizontal,
} from 'lucide-react';
import {
  CARD_A_TEMPLATE,
  CARD_B_TEMPLATE,
  TIERS,
  buildLeadFirstReplyMessage,
  buildStageHandoverMessage,
  buildStagePreviewMessage,
  formatKes,
  getTierFinancials,
  normalizeKenyanPhone,
} from '../data/playbook';
import { AgencySettings, ClientDeal } from '../types/playbook';
import { DemoScreenshotPreview } from './DemoScreenshotPreview';

interface WhatsAppReceiptsViewProps {
  deals: ClientDeal[];
  settings: AgencySettings;
  onUpdateSettings: (next: AgencySettings) => void;
  prefilledReceipt?: {
    tierId: number;
    clientName: string;
    businessName: string;
    phone: string;
    domainType: 'co_ke' | 'com';
    upchargeKes: number;
  } | null;
}

type ScriptMode =
  | 'routing'
  | 'card_a'
  | 'card_b'
  | 'receipt'
  | 'intake'
  | 'preview'
  | 'handover';

export const WhatsAppReceiptsView: React.FC<WhatsAppReceiptsViewProps> = ({
  deals,
  settings,
  onUpdateSettings,
  prefilledReceipt,
}) => {
  const [scriptMode, setScriptMode] = useState<ScriptMode>('receipt');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [showAgencySettings, setShowAgencySettings] = useState(false);
  const [selectedDealId, setSelectedDealId] = useState<string>('');

  const [receiptTierId, setReceiptTierId] = useState<number>(2);
  const [clientName, setClientName] = useState<string>('');
  const [businessName, setBusinessName] = useState<string>('');
  const [clientPhone, setClientPhone] = useState<string>('');
  const [domainMode, setDomainMode] = useState<'co_ke' | 'com'>('co_ke');
  const [t1ComUpcharge, setT1ComUpcharge] = useState<boolean>(false);
  const [extraUpchargeKes, setExtraUpchargeKes] = useState<number>(0);
  const [deliveryEta, setDeliveryEta] = useState<string>('');
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [domainName, setDomainName] = useState<string>('');

  useEffect(() => {
    if (!prefilledReceipt) return;
    setReceiptTierId(prefilledReceipt.tierId);
    if (prefilledReceipt.clientName) setClientName(prefilledReceipt.clientName);
    if (prefilledReceipt.businessName) setBusinessName(prefilledReceipt.businessName);
    if (prefilledReceipt.phone) setClientPhone(prefilledReceipt.phone);
    setDomainMode(prefilledReceipt.domainType);
    if (prefilledReceipt.tierId === 1) {
      setT1ComUpcharge(prefilledReceipt.upchargeKes > 0);
      setExtraUpchargeKes(0);
    } else {
      setT1ComUpcharge(false);
      setExtraUpchargeKes(prefilledReceipt.upchargeKes);
    }
    const tier = TIERS.find((t) => t.id === prefilledReceipt.tierId);
    if (tier) {
      setDeliveryEta(`${tier.deliveryLabel} from now`);
    }
    setScriptMode('receipt');
  }, [prefilledReceipt]);

  const receiptTier = useMemo(
    () => TIERS.find((t) => t.id === receiptTierId) ?? TIERS[0],
    [receiptTierId]
  );

  const financials = useMemo(() => {
    const upcharge =
      (receiptTier.id === 1 && t1ComUpcharge ? 1000 : 0) +
      (receiptTier.id >= 2 ? extraUpchargeKes : 0);
    return getTierFinancials(receiptTier, domainMode, upcharge);
  }, [receiptTier, domainMode, t1ComUpcharge, extraUpchargeKes]);

  const clientDisplay = useMemo(
    () => [clientName.trim(), businessName.trim()].filter(Boolean).join(' / '),
    [clientName, businessName]
  );

  const activeMessage = useMemo(() => {
    switch (scriptMode) {
      case 'routing':
        return buildLeadFirstReplyMessage({
          clientName,
          businessName,
          demoUrl: settings.demoUrl,
        });
      case 'card_a':
        return CARD_A_TEMPLATE;
      case 'card_b':
        return CARD_B_TEMPLATE;
      case 'receipt':
        return `✅ DEPOSIT CONFIRMED — ${settings.agencyName}
• Client: ${clientDisplay || '[Name / Business]'}
• Package: Tier ${receiptTier.id} — ${receiptTier.name}
• Total Agreed: ${formatKes(financials.clientPrice)} | Deposit Paid: ${formatKes(
          financials.depositKes
        )} | Balance on Preview: ${formatKes(financials.balanceKes)}
• Delivery Clock Starts Now: Live preview link ready by ${
          deliveryEta || '[Time / Date]'
        }.`;
      case 'intake': {
        const lines = receiptTier.intakeChecklist.map((item, i) => `${i + 1}. ${item}`);
        return `📋 INTAKE CHECKLIST — Tier ${receiptTier.id}: ${receiptTier.name}
Total: ${formatKes(financials.clientPrice)} (50% Deposit: ${formatKes(
          financials.depositKes
        )})
Pay Deposit To: ${settings.pochiOrTill}

Please send all items below (photos as WhatsApp Documents for full quality) so your ${
          receiptTier.deliveryLabel
        } clock can start:
${lines.join('\n')}`;
      }
      case 'preview':
        return buildStagePreviewMessage({
          agencyName: settings.agencyName,
          clientName,
          businessName,
          previewUrl,
          balanceKes: financials.balanceKes,
          pochiOrTill: settings.pochiOrTill,
        });
      case 'handover':
        return buildStageHandoverMessage({
          agencyName: settings.agencyName,
          clientName,
          businessName,
          domainName,
          tierName: receiptTier.name,
        });
    }
  }, [
    scriptMode,
    clientName,
    businessName,
    clientDisplay,
    settings,
    receiptTier,
    financials,
    deliveryEta,
    previewUrl,
    domainName,
  ]);

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current));
      }, 1800);
    } catch {
      // Clipboard API fallback
    }
  };

  const applyDealToStudio = (deal: ClientDeal) => {
    setSelectedDealId(deal.id);
    setReceiptTierId(deal.tierId);
    setClientName(deal.clientName);
    setBusinessName(deal.businessName);
    setClientPhone(deal.phone);
    setDomainMode(deal.domainType);
    setT1ComUpcharge(deal.tierId === 1 && deal.customDomainUpchargeKes > 0);
    setExtraUpchargeKes(deal.emailUpchargeKes ?? 0);
    setPreviewUrl(deal.previewUrl);
    setDomainName(deal.domainName);
    const tier = TIERS.find((t) => t.id === deal.tierId);
    if (tier) {
      setDeliveryEta(`${tier.deliveryLabel} from now`);
    }
  };

  const buildWaLink = (text: string) => {
    const digits = normalizeKenyanPhone(clientPhone);
    const encoded = encodeURIComponent(text);
    return digits
      ? `https://wa.me/${digits}?text=${encoded}`
      : `https://wa.me/?text=${encoded}`;
  };

  const scriptTabs: { id: ScriptMode; label: string; stageHint: string }[] = [
    { id: 'routing', label: '1. First Reply + /demo', stageHint: 'Stage 1 Triage' },
    { id: 'card_a', label: '2. Card A (Static)', stageHint: 'Stage 1 Triage' },
    { id: 'card_b', label: '3. Card B (M-Pesa)', stageHint: 'Stage 1 Triage' },
    { id: 'receipt', label: '4. 5-Line Deposit Receipt', stageHint: 'Stage 2 Lock-In' },
    { id: 'intake', label: '5. Intake Checklist', stageHint: 'Stage 2 Gatekeeper' },
    { id: 'preview', label: '6. Preview & Balance', stageHint: 'Stage 4 Review' },
    { id: 'handover', label: '7. Launch & Handover', stageHint: 'Stage 5 Complete' },
  ];

  return (
    <div className="space-y-8">
      {/* Midnight Sapphire Studio Banner */}
      <section className="rounded-2xl border border-[#1E2759] bg-gradient-to-br from-[#0B102B] via-[#121A44] to-[#1D1E52] text-white p-7 sm:p-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2.5">
          <div className="text-xs font-medium text-amber-300">
            WhatsApp Communications &amp; Receipt Studio · Stages 1–5
          </div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold tracking-tight text-white [text-wrap:balance]">
            Client-Ready WhatsApp Decks &amp; M-Pesa Receipts
          </h1>
          <p className="max-w-2xl text-sm text-indigo-100/85 leading-relaxed">
            Route every Facebook Ad lead with one question, forward either Card A or Card B, and preview your exact 5-line confirmation receipt or handover summary inside a live mobile frame before sending.
          </p>
        </div>

        <div className="flex flex-col gap-3 shrink-0 items-start lg:items-end">
          <div className="rounded-xl border border-indigo-400/30 bg-indigo-950/60 px-4 py-3 text-xs space-y-1">
            <div className="text-indigo-200/80">Active M-Pesa &amp; WhatsApp Desk</div>
            <div className="font-mono font-semibold text-amber-300">
              {settings.pochiOrTill}
            </div>
            <div className="font-mono text-[11px] text-indigo-100/80">
              WhatsApp: {settings.agencyWhatsapp}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowAgencySettings((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-400/35 bg-indigo-950/60 px-3 py-1.5 text-xs font-medium text-indigo-100 hover:bg-indigo-900/60 whitespace-nowrap"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-amber-300" />
            {showAgencySettings ? 'Hide Agency Settings' : 'Edit M-Pesa & Demo Settings'}
          </button>
        </div>
      </section>

      {/* Collapsible Agency Identity Configuration */}
      {showAgencySettings && (
        <section className="rounded-2xl border border-[#DFE3F0] bg-white p-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="block text-xs font-medium text-[#2A3256]">
                Agency Brand Name
              </label>
              <input
                type="text"
                value={settings.agencyName}
                onChange={(e) =>
                  onUpdateSettings({ ...settings, agencyName: e.target.value })
                }
                className="mt-1.5 w-full rounded-lg border border-[#D4DAEC] px-3 py-2 text-sm text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#2A3256]">
                M-Pesa Pochi / Buy Goods Till
              </label>
              <input
                type="text"
                value={settings.pochiOrTill}
                onChange={(e) =>
                  onUpdateSettings({ ...settings, pochiOrTill: e.target.value })
                }
                className="mt-1.5 w-full rounded-lg border border-[#D4DAEC] px-3 py-2 font-mono text-sm text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#2A3256]">
                Agency WhatsApp Number
              </label>
              <input
                type="text"
                value={settings.agencyWhatsapp}
                onChange={(e) =>
                  onUpdateSettings({ ...settings, agencyWhatsapp: e.target.value })
                }
                className="mt-1.5 w-full rounded-lg border border-[#D4DAEC] px-3 py-2 font-mono text-sm text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#2A3256]">
                Sample /demo Preview URL
              </label>
              <input
                type="text"
                value={settings.demoUrl}
                onChange={(e) =>
                  onUpdateSettings({ ...settings, demoUrl: e.target.value })
                }
                className="mt-1.5 w-full rounded-lg border border-[#D4DAEC] px-3 py-2 font-mono text-sm text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
              />
            </div>
          </div>
        </section>
      )}

      {/* Load Existing Pipeline Project Bar */}
      <section className="rounded-2xl border border-[#DFE3F0] bg-white p-4 sm:p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#111633]">
          <Sparkles className="h-4 w-4 text-[#3B4CCA]" />
          <span>Auto-Fill From Client Pipeline:</span>
        </div>
        <select
          aria-label="Load client deal into WhatsApp script builder"
          value={selectedDealId}
          onChange={(e) => {
            const found = deals.find((d) => d.id === e.target.value);
            if (found) applyDealToStudio(found);
          }}
          className="w-full sm:w-96 rounded-lg border border-[#D4DAEC] bg-[#F5F6FA] px-3 py-2 text-sm font-medium text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
        >
          {deals.length === 0 ? (
            <option value="">No pipeline projects yet — type client details below</option>
          ) : (
            <>
              <option value="">Select a pipeline client to auto-fill...</option>
              {deals.map((deal) => (
                <option key={deal.id} value={deal.id}>
                  {deal.businessName} — {deal.clientName} (T{deal.tierId})
                </option>
              ))}
            </>
          )}
        </select>
      </section>

      {/* Script Selector Ribbon */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-[#E6E9F5] p-1.5">
        {scriptTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setScriptMode(tab.id)}
            className={`px-3 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              scriptMode === tab.id
                ? 'bg-[#0D1333] text-amber-300 shadow-xs'
                : 'text-[#434C70] hover:bg-white/80 hover:text-[#0D1333]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Main Split: Left = Controls & Deal Context, Right = Live Mobile Preview */}
      <div className="grid grid-cols-1 gap-8 xl:grid-cols-12 items-start">
        <div className="xl:col-span-6 space-y-6">
          <section className="rounded-2xl border border-[#DFE3F0] bg-white p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-[#EBEEF6] pb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#3B4CCA]" />
                <h2 className="font-editorial text-lg font-semibold text-[#111633]">
                  Client &amp; Package Parameters
                </h2>
              </div>
              <span className="text-xs font-medium text-[#5B6489]">
                {scriptTabs.find((t) => t.id === scriptMode)?.stageHint}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#2A3256]">
                  Client Name
                </label>
                <input
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="e.g. Amina Hassan"
                  className="mt-1.5 w-full rounded-lg border border-[#D4DAEC] px-3 py-2 text-sm text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#2A3256]">
                  Business Name
                </label>
                <input
                  type="text"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="e.g. Zuri Botanics"
                  className="mt-1.5 w-full rounded-lg border border-[#D4DAEC] px-3 py-2 text-sm text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#2A3256]">
                  Client WhatsApp Number
                </label>
                <input
                  type="text"
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  placeholder="2547..."
                  className="mt-1.5 w-full rounded-lg border border-[#D4DAEC] px-3 py-2 font-mono text-sm text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#2A3256]">
                  Package Tier
                </label>
                <select
                  value={receiptTierId}
                  onChange={(e) => {
                    const next = Number(e.target.value);
                    setReceiptTierId(next);
                    const found = TIERS.find((t) => t.id === next);
                    if (found) {
                      setDeliveryEta(`${found.deliveryLabel} from now`);
                      setDomainMode(found.defaultDomainMode);
                      if (next !== 1) setT1ComUpcharge(false);
                      if (next < 2) setExtraUpchargeKes(0);
                    }
                  }}
                  className="mt-1.5 w-full rounded-lg border border-[#D4DAEC] bg-white px-3 py-2 text-sm text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
                >
                  {TIERS.map((t) => (
                    <option key={t.id} value={t.id}>
                      Tier {t.id}: {t.name} ({formatKes(t.priceKes)})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#2A3256]">
                  Preview Link Ready By
                </label>
                <input
                  type="text"
                  value={deliveryEta}
                  onChange={(e) => setDeliveryEta(e.target.value)}
                  placeholder="e.g. Today, 5:30 PM EAT"
                  className="mt-1.5 w-full rounded-lg border border-[#D4DAEC] px-3 py-2 text-sm text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#2A3256]">
                  Staging Preview URL (*.workers.dev)
                </label>
                <input
                  type="text"
                  value={previewUrl}
                  onChange={(e) => setPreviewUrl(e.target.value)}
                  placeholder="client-slug.workers.dev"
                  className="mt-1.5 w-full rounded-lg border border-[#D4DAEC] px-3 py-2 font-mono text-sm text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#2A3256]">
                  Final Live Domain Name
                </label>
                <input
                  type="text"
                  value={domainName}
                  onChange={(e) => setDomainName(e.target.value)}
                  placeholder="yourbusiness.co.ke"
                  className="mt-1.5 w-full rounded-lg border border-[#D4DAEC] px-3 py-2 font-mono text-sm text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
                />
              </div>
            </div>

            {receiptTier.id === 1 && (
              <label className="flex items-center gap-2.5 text-xs font-medium text-[#2A3256] cursor-pointer">
                <input
                  type="checkbox"
                  checked={t1ComUpcharge}
                  onChange={(e) => {
                    setT1ComUpcharge(e.target.checked);
                    setDomainMode(e.target.checked ? 'com' : 'co_ke');
                  }}
                  className="h-4 w-4 rounded border-[#CBD2E8] text-[#3B4CCA]"
                />
                <span>Client insisted on .com domain for Tier 1 (+KES 1,000 upcharge)</span>
              </label>
            )}

            <div className="rounded-xl border border-[#DFE3F0] bg-[#F5F6FA] p-4 grid grid-cols-3 gap-3">
              <div>
                <div className="text-[11px] text-[#5B6489]">Total Agreed</div>
                <div className="mt-0.5 font-mono tabular-nums text-base font-bold text-[#111633]">
                  {formatKes(financials.clientPrice)}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-emerald-700">50% Deposit</div>
                <div className="mt-0.5 font-mono tabular-nums text-base font-bold text-emerald-700">
                  {formatKes(financials.depositKes)}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#5B6489]">50% on Preview</div>
                <div className="mt-0.5 font-mono tabular-nums text-base font-bold text-[#3B4CCA]">
                  {formatKes(financials.balanceKes)}
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-[#DFE3F0] bg-white p-6 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#111633]">
              <MessageSquare className="h-4 w-4 text-[#3B4CCA]" />
              <span>Smooth Lead Rule: Answer First, Suggest Upgrades, Wait to Send Intake</span>
            </div>
            <p className="text-xs text-[#525B80] leading-relaxed">
              Open with the <span className="font-semibold text-[#111633]">2-hour build time</span>, <span className="font-semibold text-[#111633]">KES 3,000</span> starting price, your live <span className="font-semibold text-[#111633]">/demo</span> sample, and an invitation to view higher packages. Send <span className="font-semibold text-[#111633]">Card A (Tiers 1–4)</span> or <span className="font-semibold text-[#111633]">Card B (Tiers 5–7)</span> if they ask for more options, and only send the Intake Checklist once they pick a package.
            </p>
          </section>
        </div>

        {/* Right: Midnight Sapphire & Indigo Mobile Frame Preview */}
        <div className="xl:col-span-6">
          <div className="rounded-2xl border border-[#1E2759] bg-[#0B102B] text-slate-100 overflow-hidden shadow-lg">
            <div className="flex items-center justify-between bg-gradient-to-r from-[#121A44] to-[#1E296B] px-5 py-3.5 text-white border-b border-indigo-400/20">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-amber-400 text-[#0B102B] flex items-center justify-center font-editorial font-bold text-sm">
                  {settings.agencyName.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <div className="text-sm font-semibold leading-tight">
                    {settings.agencyName}
                  </div>
                  <div className="text-[11px] text-indigo-200/80">
                    WhatsApp Business · {clientDisplay || 'Client Chat'}
                  </div>
                </div>
              </div>
              <Smartphone className="h-4 w-4 text-amber-300" />
            </div>

            <div className="p-5 sm:p-6 bg-[#0B102B] min-h-[380px] flex flex-col justify-between gap-6">
              <div className="ml-auto w-full max-w-xl rounded-2xl rounded-tr-xs bg-[#1E2B6B] border border-indigo-400/25 p-4 sm:p-5 text-white shadow-sm">
                <pre className="whitespace-pre-wrap font-sans text-[13px] leading-relaxed text-indigo-50">
                  {activeMessage}
                </pre>
                <div className="mt-2 flex items-center justify-end gap-1.5 text-[10px] font-mono text-amber-300/85">
                  <span>{activeMessage.length} chars</span>
                  <span aria-hidden="true">·</span>
                  <span>Ready to send ✓✓</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-indigo-900/80 pt-4">
                <button
                  type="button"
                  onClick={() => copyText('active', activeMessage)}
                  className="inline-flex items-center gap-2 rounded-lg bg-amber-400 px-4 py-2.5 text-xs font-semibold text-[#0B102B] hover:bg-amber-300 transition-colors whitespace-nowrap"
                >
                  {copiedKey === 'active' ? (
                    <>
                      <Check className="h-4 w-4" />
                      Copied to Clipboard
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      Copy Message Text
                    </>
                  )}
                </button>

                <a
                  href={buildWaLink(activeMessage)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-indigo-400/35 bg-indigo-950/70 px-4 py-2.5 text-xs font-semibold text-indigo-100 hover:bg-indigo-900/70 transition-colors whitespace-nowrap"
                >
                  <ExternalLink className="h-4 w-4 text-amber-300" />
                  Open in WhatsApp ({clientPhone || 'Select Contact'})
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      <DemoScreenshotPreview
        settings={settings}
        onUpdateSettings={onUpdateSettings}
        title="Live /demo Link Snapshot (Shared in Stage 1 Triage)"
        compact
      />
    </div>
  );
};
