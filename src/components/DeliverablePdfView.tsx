import React, { useEffect, useMemo, useState } from 'react';
import {
  FileDown,
  FileText,
  CheckCircle2,
  Check,
  Copy,
  Sparkles,
  Wand2,
  Plus,
} from 'lucide-react';
import { TIERS, formatKes, getTierFinancials } from '../data/playbook';
import { AgencySettings, ClientDeal } from '../types/playbook';
import { generateDeliverablePdf } from '../utils/generateDeliverablePdf';

interface DeliverablePdfViewProps {
  deals: ClientDeal[];
  settings: AgencySettings;
  preselectedDealId?: string | null;
  onOpenNewDeal?: () => void;
}

export const DeliverablePdfView: React.FC<DeliverablePdfViewProps> = ({
  deals,
  settings,
  preselectedDealId,
  onOpenNewDeal,
}) => {
  const [selectedDealId, setSelectedDealId] = useState<string>(
    () => preselectedDealId || deals[0]?.id || ''
  );

  const todayIso = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const [receiptNumber, setReceiptNumber] = useState<string>(
    `FE-${todayIso.replace(/-/g, '')}-01`
  );
  const [issueDate, setIssueDate] = useState<string>(todayIso);
  const [tierId, setTierId] = useState<number>(1);
  const [domainType, setDomainType] = useState<'co_ke' | 'com'>('co_ke');
  const [upchargeKes, setUpchargeKes] = useState<number>(0);

  const [clientName, setClientName] = useState<string>('');
  const [businessName, setBusinessName] = useState<string>('');
  const [clientPhone, setClientPhone] = useState<string>('');
  const [liveDomain, setLiveDomain] = useState<string>('');
  const [stagingUrl, setStagingUrl] = useState<string>('');
  const [brandedEmails, setBrandedEmails] = useState<string>('');
  const [adminOrPortalUrl, setAdminOrPortalUrl] = useState<string>('');
  const [paymentGatewayLabel, setPaymentGatewayLabel] = useState<string>('');
  const [googleServicesStatus, setGoogleServicesStatus] = useState<string>('');
  const [renewalDate, setRenewalDate] = useState<string>('');
  const [systemNotes, setSystemNotes] = useState<string>('');

  const [depositAmountKes, setDepositAmountKes] = useState<number>(0);
  const [depositMpesaRef, setDepositMpesaRef] = useState<string>('');
  const [depositDate, setDepositDate] = useState<string>(todayIso);
  const [balanceAmountKes, setBalanceAmountKes] = useState<number>(0);
  const [balanceMpesaRef, setBalanceMpesaRef] = useState<string>('');
  const [balanceDate, setBalanceDate] = useState<string>(todayIso);

  const [downloadedFeedback, setDownloadedFeedback] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const loadFromDeal = (deal: ClientDeal) => {
    const tier = TIERS.find((t) => t.id === deal.tierId) ?? TIERS[0];
    const fin = getTierFinancials(
      tier,
      deal.domainType,
      deal.customDomainUpchargeKes
    );

    setSelectedDealId(deal.id);
    setTierId(deal.tierId);
    setDomainType(deal.domainType);
    setUpchargeKes(deal.customDomainUpchargeKes);
    setClientName(deal.clientName);
    setBusinessName(deal.businessName);
    setClientPhone(deal.phone);
    setLiveDomain(deal.domainName || 'yourdomain.co.ke');
    setStagingUrl(deal.previewUrl || 'preview.workers.dev');

    const slug = (deal.domainName || 'yourbusiness.co.ke').replace(/^https?:\/\//, '');
    if (tier.id === 1) {
      setBrandedEmails('Not included in Tier 1 (Click-to-WhatsApp CTA active)');
    } else if (tier.id === 2) {
      setBrandedEmails(`hello@${slug} (Zoho Mail · 1 inbox)`);
    } else if (tier.id <= 6) {
      setBrandedEmails(`hello@${slug}, bookings@${slug}, info@${slug} (Zoho Mail · 3 inboxes)`);
    } else {
      setBrandedEmails(
        `hello@${slug}, support@${slug}, admin@${slug}, billing@${slug}, info@${slug} (5 inboxes)`
      );
    }

    if (tier.id === 5) {
      setAdminOrPortalUrl(`https://${slug}/bookings-admin (Protected Paid-Bookings View)`);
    } else if (tier.id === 6) {
      setAdminOrPortalUrl(`https://${slug}/admin (Self-Service Store & Order Manager)`);
    } else if (tier.id === 7) {
      setAdminOrPortalUrl(`https://${slug}/portal & /admin (Member Accounts + CSV Reports)`);
    } else {
      setAdminOrPortalUrl('Static Cloudflare Pages/Workers architecture (zero monthly fees)');
    }

    if (tier.track === 'B') {
      setPaymentGatewayLabel(
        deal.paymentGateway === 'daraja'
          ? 'Direct Safaricom Daraja STK Push (Registered in Client Shortcode/Portal -> settles directly to client)'
          : 'Paystack Kenya Native M-Pesa STK & Cards (Registered in Client ID/KRA PIN -> T+2 payout to client)'
      );
    } else if (tier.id === 4) {
      setPaymentGatewayLabel('WhatsApp Itemized Cart + M-Pesa Till/Paybill Instructions (0% fee)');
    } else {
      setPaymentGatewayLabel('Direct WhatsApp / Contact Form Lead Routing');
    }

    if (tier.id === 1) {
      setGoogleServicesStatus('Cloudflare Strict SSL Active (SEO & Maps available on T2/T3+)');
    } else if (tier.id === 2) {
      setGoogleServicesStatus('WhatsApp OpenGraph Preview Card + Google Search Console Indexed');
    } else {
      setGoogleServicesStatus(
        'Custom Favicon + Local SEO Schema + Google Search Console + Google Maps Listing'
      );
    }

    if (deal.renewalReminderDate) {
      setRenewalDate(deal.renewalReminderDate);
    } else {
      const d = new Date();
      d.setMonth(d.getMonth() + 11);
      setRenewalDate(d.toISOString().slice(0, 10));
    }

    setDepositAmountKes(deal.depositCleared ? fin.depositKes : 0);
    setBalanceAmountKes(deal.balanceCleared ? fin.balanceKes : 0);
    setSystemNotes(deal.notes || '');
  };

  useEffect(() => {
    const targetId = preselectedDealId || selectedDealId;
    if (!targetId) return;
    const found = deals.find((d) => d.id === targetId);
    if (found) loadFromDeal(found);
  }, [preselectedDealId, deals]);

  const activeTier = useMemo(
    () => TIERS.find((t) => t.id === tierId) ?? TIERS[0],
    [tierId]
  );

  const financials = useMemo(
    () => getTierFinancials(activeTier, domainType, upchargeKes),
    [activeTier, domainType, upchargeKes]
  );

  const totalPaid = depositAmountKes + balanceAmountKes;
  const remainingDue = Math.max(0, financials.clientPrice - totalPaid);

  const handleAutoFillTierDefaults = () => {
    const slug = (liveDomain || 'yourbusiness.co.ke').replace(/^https?:\/\//, '');
    if (activeTier.id === 1) {
      setBrandedEmails('Not included in Tier 1 (Click-to-WhatsApp CTA active)');
    } else if (activeTier.id === 2) {
      setBrandedEmails(`hello@${slug} (Zoho Mail · 1 inbox)`);
    } else if (activeTier.id <= 6) {
      setBrandedEmails(`hello@${slug}, bookings@${slug}, info@${slug} (Zoho Mail · 3 inboxes)`);
    } else {
      setBrandedEmails(
        `hello@${slug}, support@${slug}, admin@${slug}, billing@${slug}, info@${slug} (5 inboxes)`
      );
    }

    if (activeTier.id === 5) {
      setAdminOrPortalUrl(`https://${slug}/bookings-admin (Protected Paid-Bookings View)`);
    } else if (activeTier.id === 6) {
      setAdminOrPortalUrl(`https://${slug}/admin (Self-Service Store & Order Manager)`);
    } else if (activeTier.id === 7) {
      setAdminOrPortalUrl(`https://${slug}/portal & /admin (Member Accounts + CSV Reports)`);
    } else {
      setAdminOrPortalUrl('Static Cloudflare Pages/Workers architecture (zero monthly fees)');
    }

    if (activeTier.track === 'B') {
      setPaymentGatewayLabel(
        'Paystack Kenya Native M-Pesa STK & Cards (Registered in Client ID/KRA PIN -> T+2 payout)'
      );
    } else if (activeTier.id === 4) {
      setPaymentGatewayLabel('WhatsApp Itemized Cart + M-Pesa Till/Paybill Instructions (0% fee)');
    } else {
      setPaymentGatewayLabel('Direct WhatsApp / Contact Form Lead Routing');
    }

    if (activeTier.id === 1) {
      setGoogleServicesStatus('Cloudflare Strict SSL Active');
    } else if (activeTier.id === 2) {
      setGoogleServicesStatus('WhatsApp OpenGraph Card + Google Search Console Indexed');
    } else {
      setGoogleServicesStatus(
        'Custom Favicon + Local SEO Schema + Google Search Console + Google Maps Listing'
      );
    }

    if (!renewalDate) {
      const d = new Date();
      d.setMonth(d.getMonth() + 11);
      setRenewalDate(d.toISOString().slice(0, 10));
    }

    setDepositAmountKes(financials.depositKes);
    setBalanceAmountKes(financials.balanceKes);
  };

  const handleDownloadPdf = () => {
    generateDeliverablePdf({
      receiptNumber,
      issueDate,
      agencyName: settings.agencyName,
      agencyWhatsapp: settings.agencyWhatsapp,
      pochiOrTill: settings.pochiOrTill,
      clientName,
      businessName,
      clientPhone,
      tier: activeTier,
      totalAgreedKes: financials.clientPrice,
      depositAmountKes,
      depositMpesaRef,
      depositDate,
      balanceAmountKes,
      balanceMpesaRef,
      balanceDate,
      liveDomain,
      stagingUrl,
      brandedEmails,
      adminOrPortalUrl,
      paymentGatewayLabel,
      googleServicesStatus,
      renewalDate,
      systemNotes,
    });
    setDownloadedFeedback(true);
    setTimeout(() => setDownloadedFeedback(false), 2400);
  };

  const copyWhatsappNote = async () => {
    const msg = `📄 OFFICIAL HANDOVER & FULL PAYMENT RECEIPT — ${settings.agencyName}
• Client: ${businessName} (${clientName})
• System: Tier ${activeTier.id} — ${activeTier.name}
• Live URL: https://${liveDomain.replace(/^https?:\/\//, '')}
• Total Paid in Full: ${formatKes(totalPaid)} (Refs: ${depositMpesaRef} & ${balanceMpesaRef})
• Renewal Alert: ${renewalDate}

Your official PDF Deliverable & Full Payment Receipt is attached above. Thank you for choosing ${settings.agencyName}!`;
    try {
      await navigator.clipboard.writeText(msg);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 1800);
    } catch {
      // Clipboard fallback
    }
  };

  return (
    <div className="space-y-8">
      {/* Midnight Sapphire Banner */}
      <section className="rounded-2xl border border-[#1E2759] bg-gradient-to-br from-[#0B102B] via-[#121A44] to-[#1D1E52] text-white p-7 sm:p-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2.5">
          <div className="text-xs font-medium text-amber-300">
            Stage 5 Official Handover · Downloadable Client PDF
          </div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold tracking-tight text-white [text-wrap:balance]">
            Client System Deliverable &amp; Full Payment Receipt PDF
          </h1>
          <p className="max-w-2xl text-sm text-indigo-100/85 leading-relaxed">
            Auto-fill from any client project or customize every field below to export a clean, branded PDF containing the client&rsquo;s complete system architecture, access URLs, branded emails, renewal date, and full 50% + 50% M-Pesa payment receipt.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={copyWhatsappNote}
            className="inline-flex items-center gap-2 rounded-lg border border-indigo-400/35 bg-indigo-950/60 px-4 py-2.5 text-xs font-medium text-indigo-100 hover:bg-indigo-900/60 whitespace-nowrap"
          >
            {copiedSummary ? (
              <>
                <Check className="h-4 w-4 text-amber-300" />
                Copied WhatsApp Intro
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 text-amber-300" />
                Copy WhatsApp Cover Note
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-2 rounded-lg bg-amber-400 px-5 py-2.5 text-sm font-semibold text-[#0B102B] hover:bg-amber-300 transition-colors whitespace-nowrap"
          >
            <FileDown className="h-4 w-4" />
            {downloadedFeedback ? 'PDF Downloaded!' : 'Download PDF Deliverable'}
          </button>
        </div>
      </section>

      {/* Load From Pipeline Bar */}
      <section className="rounded-2xl border border-[#DFE3F0] bg-white p-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#111633]">
          <Sparkles className="h-4 w-4 text-[#3B4CCA]" />
          <span>Load Project or Auto-Fill Tier Specs:</span>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Load project into PDF builder"
            value={selectedDealId}
            onChange={(e) => {
              const found = deals.find((d) => d.id === e.target.value);
              if (found) loadFromDeal(found);
            }}
            className="w-full sm:w-80 rounded-lg border border-[#D4DAEC] bg-[#F5F6FA] px-3 py-2 text-sm font-medium text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
          >
            {deals.length === 0 ? (
              <option value="">No pipeline projects yet — enter manually</option>
            ) : (
              deals.map((deal) => (
                <option key={deal.id} value={deal.id}>
                  {deal.businessName} — {deal.clientName} (T{deal.tierId})
                </option>
              ))
            )}
          </select>

          <button
            type="button"
            onClick={handleAutoFillTierDefaults}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4DAEC] bg-white px-3.5 py-2 text-xs font-semibold text-[#0D1333] hover:bg-[#F5F6FA] whitespace-nowrap"
          >
            <Wand2 className="h-3.5 w-3.5 text-[#3B4CCA]" />
            Auto-Fill T{activeTier.id} Specs &amp; Paid 100%
          </button>

          {deals.length === 0 && onOpenNewDeal && (
            <button
              type="button"
              onClick={onOpenNewDeal}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#3B4CCA] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#2F3DB0] whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" />
              Log Deal First
            </button>
          )}
        </div>
      </section>

      {/* Two-Column Split: Left = Form Editor, Right = Live A4 Executive Preview */}
      <div className="grid grid-cols-1 gap-8 xl:grid-cols-12 items-start">
        {/* Left: Deliverable & Receipt Form */}
        <div className="xl:col-span-6 space-y-6">
          <section className="rounded-2xl border border-[#DFE3F0] bg-white p-6 space-y-4">
            <h2 className="font-editorial text-lg font-semibold text-[#111633] border-b border-[#EBEEF6] pb-3">
              1. Receipt &amp; Client Details
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#2A3256]">
                  Receipt / Ref Number
                </label>
                <input
                  type="text"
                  value={receiptNumber}
                  onChange={(e) => setReceiptNumber(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#D4DAEC] px-3 py-2 font-mono text-sm text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#2A3256]">
                  Issue Date
                </label>
                <input
                  type="date"
                  value={issueDate}
                  onChange={(e) => setIssueDate(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#D4DAEC] px-3 py-2 font-mono text-sm text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#2A3256]">
                  Business / Brand Name
                </label>
                <input
                  type="text"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="e.g. Muthoni Tax Advisors"
                  className="mt-1.5 w-full rounded-lg border border-[#D4DAEC] px-3 py-2 text-sm text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#2A3256]">
                  Client Contact Name
                </label>
                <input
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="e.g. Grace Muthoni"
                  className="mt-1.5 w-full rounded-lg border border-[#D4DAEC] px-3 py-2 text-sm text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#2A3256]">
                  Client WhatsApp
                </label>
                <input
                  type="text"
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  placeholder="0799710655 or 2547..."
                  className="mt-1.5 w-full rounded-lg border border-[#D4DAEC] px-3 py-2 font-mono text-sm text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#2A3256]">
                  Package Tier
                </label>
                <select
                  value={tierId}
                  onChange={(e) => {
                    const id = Number(e.target.value);
                    setTierId(id);
                    const t = TIERS.find((item) => item.id === id) ?? TIERS[0];
                    setDomainType(t.defaultDomainMode);
                    setUpchargeKes(0);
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
            </div>
          </section>

          <section className="rounded-2xl border border-[#DFE3F0] bg-white p-6 space-y-4">
            <h2 className="font-editorial text-lg font-semibold text-[#111633] border-b border-[#EBEEF6] pb-3">
              2. Delivered System Details
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#2A3256]">
                  Live Custom Domain
                </label>
                <input
                  type="text"
                  value={liveDomain}
                  onChange={(e) => setLiveDomain(e.target.value)}
                  placeholder="yourbusiness.co.ke"
                  className="mt-1.5 w-full rounded-lg border border-[#D4DAEC] px-3 py-2 font-mono text-sm text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#2A3256]">
                  Cloudflare Staging URL
                </label>
                <input
                  type="text"
                  value={stagingUrl}
                  onChange={(e) => setStagingUrl(e.target.value)}
                  placeholder="client-slug.workers.dev"
                  className="mt-1.5 w-full rounded-lg border border-[#D4DAEC] px-3 py-2 font-mono text-sm text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#2A3256]">
                  Branded Emails Configured
                </label>
                <input
                  type="text"
                  value={brandedEmails}
                  onChange={(e) => setBrandedEmails(e.target.value)}
                  placeholder="hello@yourbusiness.co.ke (click Auto-Fill above)"
                  className="mt-1.5 w-full rounded-lg border border-[#D4DAEC] px-3 py-2 text-sm text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#2A3256]">
                  Admin / Member Portal Access
                </label>
                <input
                  type="text"
                  value={adminOrPortalUrl}
                  onChange={(e) => setAdminOrPortalUrl(e.target.value)}
                  placeholder="Static architecture or /admin portal URL"
                  className="mt-1.5 w-full rounded-lg border border-[#D4DAEC] px-3 py-2 text-sm text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#2A3256]">
                  Payment Gateway &amp; Settlement Configuration
                </label>
                <input
                  type="text"
                  value={paymentGatewayLabel}
                  onChange={(e) => setPaymentGatewayLabel(e.target.value)}
                  placeholder="WhatsApp routing, Paystack KE, or Daraja"
                  className="mt-1.5 w-full rounded-lg border border-[#D4DAEC] px-3 py-2 text-sm text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#2A3256]">
                  SEO &amp; Google Indexing Status
                </label>
                <input
                  type="text"
                  value={googleServicesStatus}
                  onChange={(e) => setGoogleServicesStatus(e.target.value)}
                  placeholder="Google Search Console + Maps status"
                  className="mt-1.5 w-full rounded-lg border border-[#D4DAEC] px-3 py-2 text-sm text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#2A3256]">
                  11-Month Domain Renewal Alert Date
                </label>
                <input
                  type="date"
                  value={renewalDate}
                  onChange={(e) => setRenewalDate(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#D4DAEC] px-3 py-2 font-mono text-sm text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#2A3256]">
                  Additional Handover Notes
                </label>
                <textarea
                  rows={2}
                  value={systemNotes}
                  onChange={(e) => setSystemNotes(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#D4DAEC] px-3 py-2 text-sm text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
                />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-[#DFE3F0] bg-white p-6 space-y-4">
            <h2 className="font-editorial text-lg font-semibold text-[#111633] border-b border-[#EBEEF6] pb-3">
              3. Full Payment M-Pesa Receipt Ledger
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-[#2A3256]">
                  50% Deposit (KES)
                </label>
                <input
                  type="number"
                  value={depositAmountKes}
                  onChange={(e) => setDepositAmountKes(Math.max(0, Number(e.target.value)))}
                  className="mt-1.5 w-full rounded-lg border border-[#D4DAEC] px-3 py-2 font-mono text-sm text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#2A3256]">
                  Deposit M-Pesa Code
                </label>
                <input
                  type="text"
                  value={depositMpesaRef}
                  onChange={(e) => setDepositMpesaRef(e.target.value.toUpperCase())}
                  className="mt-1.5 w-full rounded-lg border border-[#D4DAEC] px-3 py-2 font-mono text-sm text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#2A3256]">
                  Deposit Date
                </label>
                <input
                  type="date"
                  value={depositDate}
                  onChange={(e) => setDepositDate(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#D4DAEC] px-3 py-2 font-mono text-sm text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#2A3256]">
                  50% Final Balance (KES)
                </label>
                <input
                  type="number"
                  value={balanceAmountKes}
                  onChange={(e) => setBalanceAmountKes(Math.max(0, Number(e.target.value)))}
                  className="mt-1.5 w-full rounded-lg border border-[#D4DAEC] px-3 py-2 font-mono text-sm text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#2A3256]">
                  Balance M-Pesa Code
                </label>
                <input
                  type="text"
                  value={balanceMpesaRef}
                  onChange={(e) => setBalanceMpesaRef(e.target.value.toUpperCase())}
                  className="mt-1.5 w-full rounded-lg border border-[#D4DAEC] px-3 py-2 font-mono text-sm text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#2A3256]">
                  Balance Date
                </label>
                <input
                  type="date"
                  value={balanceDate}
                  onChange={(e) => setBalanceDate(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#D4DAEC] px-3 py-2 font-mono text-sm text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
                />
              </div>
            </div>
          </section>
        </div>

        {/* Right: Live A4 Executive Document Preview */}
        <div className="xl:col-span-6 space-y-4 xl:sticky xl:top-6">
          <div className="flex items-center justify-between text-xs text-[#5B6489]">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#111633]">
              <FileText className="h-4 w-4 text-[#3B4CCA]" />
              Live PDF Document Preview (A4 Portrait)
            </span>
            <span className="font-mono tabular-nums">
              {totalPaid === 0
                ? `Due: ${formatKes(remainingDue)}`
                : remainingDue === 0
                ? 'PAID IN FULL'
                : `Due: ${formatKes(remainingDue)}`}
            </span>
          </div>

          <div className="rounded-2xl border border-[#DFE3F0] bg-white overflow-hidden shadow-md">
            {/* Document Letterhead */}
            <div className="bg-[#0B102B] px-6 py-5 text-white border-b-2 border-amber-400 flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="text-[10px] font-bold tracking-wider text-amber-300">
                  OFFICIAL SYSTEM DELIVERABLE &amp; FULL PAYMENT RECEIPT
                </div>
                <div className="mt-1 font-editorial text-2xl font-bold text-white">
                  {settings.agencyName}
                </div>
                <div className="mt-1 font-mono text-[11px] text-indigo-200">
                  WhatsApp &amp; M-Pesa: {settings.agencyWhatsapp} · {settings.pochiOrTill}
                </div>
              </div>
              <div className="text-right font-mono text-[11px] space-y-0.5">
                <div className="font-bold text-amber-300">Ref: {receiptNumber}</div>
                <div className="text-indigo-100">Issued: {issueDate}</div>
                <div className="text-emerald-300 font-semibold">
                  {totalPaid === 0
                    ? 'STATUS: PENDING PAYMENT'
                    : remainingDue === 0
                    ? 'STATUS: PAID IN FULL'
                    : 'STATUS: PARTIAL PAYMENT'}
                </div>
              </div>
            </div>

            <div className="p-6 space-y-5 text-xs">
              {/* Client Summary Box */}
              <div className="rounded-xl border border-[#DFE3F0] bg-[#F5F6FA] p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="text-[10px] font-bold text-[#3B4CCA]">
                    CLIENT DETAILS
                  </div>
                  <div className="mt-1 text-sm font-bold text-[#111633]">
                    {businessName || 'Client Business'}
                  </div>
                  <div className="text-[#434C70]">Contact: {clientName || '—'}</div>
                  <div className="font-mono text-[#434C70]">WhatsApp: {clientPhone || '—'}</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold text-[#3B4CCA]">
                    SYSTEM PACKAGE
                  </div>
                  <div className="mt-1 text-sm font-bold text-[#111633]">
                    Tier {activeTier.id}: {activeTier.name}
                  </div>
                  <div className="text-[#434C70]">
                    Track {activeTier.track} · SLA: {activeTier.deliveryLabel}
                  </div>
                  <div className="text-[#434C70]">
                    Base Infrastructure: KES 0/month
                  </div>
                </div>
              </div>

              {/* System Architecture Spec Table */}
              <div>
                <div className="font-bold text-[#111633] text-xs mb-2">
                  1. Delivered System Architecture &amp; Access
                </div>
                <div className="divide-y divide-[#EBEEF6] rounded-lg border border-[#DFE3F0] overflow-hidden">
                  {[
                    ['Live URL', liveDomain ? `${liveDomain} (Strict SSL)` : '—'],
                    ['Staging URL', stagingUrl || '—'],
                    ['Stack', activeTier.stackSummary],
                    ['Emails', brandedEmails || '—'],
                    ['Portal / Admin', adminOrPortalUrl || '—'],
                    ['Gateway', paymentGatewayLabel || '—'],
                    ['SEO & Maps', googleServicesStatus || '—'],
                    ['Renewal Alert', renewalDate ? `${renewalDate} (~KES 1,500–1,700/yr)` : '—'],
                  ].map(([k, v], i) => (
                    <div
                      key={k}
                      className={`grid grid-cols-12 px-3 py-2 gap-2 ${
                        i % 2 === 0 ? 'bg-[#F9FAFD]' : 'bg-white'
                      }`}
                    >
                      <span className="col-span-4 font-semibold text-[#3B4CCA]">{k}</span>
                      <span className="col-span-8 text-[#111633] break-words">{v}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Deliverables List */}
              <div>
                <div className="font-bold text-[#111633] text-xs mb-2">
                  2. System Features Completed
                </div>
                <ul className="space-y-1 text-[#2A3256]">
                  {activeTier.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3B4CCA]" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
                {systemNotes.trim() && (
                  <div className="mt-2.5 rounded-lg border border-amber-200 bg-amber-50/70 px-3 py-2 text-[11px] text-amber-950">
                    <span className="font-semibold">Handover Notes: </span>
                    {systemNotes}
                  </div>
                )}
              </div>

              {/* Full Payment Receipt Table */}
              <div>
                <div className="font-bold text-[#111633] text-xs mb-2">
                  3. Official Full Payment Receipt (KES)
                </div>
                <div className="rounded-lg border border-[#DFE3F0] overflow-hidden">
                  <div className="grid grid-cols-12 bg-[#0B102B] px-3 py-2 text-[10px] font-bold text-amber-300">
                    <span className="col-span-5">Milestone</span>
                    <span className="col-span-4">M-Pesa Ref · Date</span>
                    <span className="col-span-3 text-right">Amount</span>
                  </div>
                  <div className="divide-y divide-[#EBEEF6]">
                    <div className="grid grid-cols-12 px-3 py-2 items-center">
                      <span className="col-span-5 text-[#111633]">50% Upfront Deposit</span>
                      <span className="col-span-4 font-mono text-[11px] text-[#525B80]">
                        {depositMpesaRef || '—'} · {depositDate}
                      </span>
                      <span className="col-span-3 text-right font-mono tabular-nums font-semibold text-[#111633]">
                        {formatKes(depositAmountKes)}
                      </span>
                    </div>
                    <div className="grid grid-cols-12 px-3 py-2 items-center">
                      <span className="col-span-5 text-[#111633]">50% Final Balance</span>
                      <span className="col-span-4 font-mono text-[11px] text-[#525B80]">
                        {balanceMpesaRef || '—'} · {balanceDate}
                      </span>
                      <span className="col-span-3 text-right font-mono tabular-nums font-semibold text-[#111633]">
                        {formatKes(balanceAmountKes)}
                      </span>
                    </div>
                    <div className="grid grid-cols-12 bg-emerald-50 px-3 py-2.5 items-center font-bold text-emerald-900">
                      <span className="col-span-8">
                        {totalPaid === 0
                          ? `TOTAL PAID: KES 0 (Due: ${formatKes(remainingDue)})`
                          : remainingDue === 0
                          ? 'TOTAL PAID IN FULL (Balance Due: KES 0)'
                          : `TOTAL PAID (Remaining: ${formatKes(remainingDue)})`}
                      </span>
                      <span className="col-span-4 text-right font-mono tabular-nums">
                        {formatKes(totalPaid)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDownloadPdf}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0D1333] px-5 py-3 text-sm font-semibold text-amber-300 hover:bg-[#192359] transition-colors"
          >
            <FileDown className="h-4 w-4" />
            Download Official Deliverable &amp; Full Receipt PDF
          </button>
        </div>
      </div>
    </div>
  );
};
