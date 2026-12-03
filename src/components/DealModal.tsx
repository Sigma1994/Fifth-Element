import React, { useEffect, useState } from 'react';
import { X, Trash2, Mail, Wand2 } from 'lucide-react';
import {
  PIPELINE_STAGES,
  TIERS,
  formatKes,
  getTierFinancials,
} from '../data/playbook';
import { ClientDeal, StageId } from '../types/playbook';

interface DealModalProps {
  isOpen: boolean;
  initialDeal?: ClientDeal | null;
  defaultTierId?: number;
  onClose: () => void;
  onSave: (deal: Omit<ClientDeal, 'id' | 'createdAt'> & { id?: string }) => void;
  onDelete?: (dealId: string) => void;
}

export const DealModal: React.FC<DealModalProps> = ({
  isOpen,
  initialDeal,
  defaultTierId = 2,
  onClose,
  onSave,
  onDelete,
}) => {
  const [clientName, setClientName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [phone, setPhone] = useState('');
  const [tierId, setTierId] = useState<number>(defaultTierId);
  const [domainType, setDomainType] = useState<'co_ke' | 'com'>('co_ke');
  const [customDomainUpchargeKes, setCustomDomainUpchargeKes] = useState<number>(0);
  const [stage, setStage] = useState<StageId>('triage');
  const [depositCleared, setDepositCleared] = useState(false);
  const [assetsReceived, setAssetsReceived] = useState(false);
  const [balanceCleared, setBalanceCleared] = useState(false);
  const [paymentGateway, setPaymentGateway] = useState<'none' | 'paystack' | 'daraja'>('none');
  const [previewUrl, setPreviewUrl] = useState('');
  const [domainName, setDomainName] = useState('');
  const [notes, setNotes] = useState('');
  const [zohoEmails, setZohoEmails] = useState('');
  const [zohoAdminEmail, setZohoAdminEmail] = useState('');
  const [zohoLoginUrl, setZohoLoginUrl] = useState('https://mail.zoho.com');
  const [zohoNotes, setZohoNotes] = useState('');
  const [emailProvider, setEmailProvider] = useState<
    'none' | 'zoho' | 'google_workspace' | 'gmail_routing'
  >('zoho');
  const [emailUpchargeKes, setEmailUpchargeKes] = useState<number>(0);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (initialDeal) {
      setClientName(initialDeal.clientName);
      setBusinessName(initialDeal.businessName);
      setPhone(initialDeal.phone);
      setTierId(initialDeal.tierId);
      setDomainType(initialDeal.domainType);
      setCustomDomainUpchargeKes(initialDeal.customDomainUpchargeKes);
      setStage(initialDeal.stage);
      setDepositCleared(initialDeal.depositCleared);
      setAssetsReceived(initialDeal.assetsReceived);
      setBalanceCleared(initialDeal.balanceCleared);
      setPaymentGateway(initialDeal.paymentGateway);
      setPreviewUrl(initialDeal.previewUrl);
      setDomainName(initialDeal.domainName);
      setNotes(initialDeal.notes);
      setZohoEmails(initialDeal.zohoEmails ?? '');
      setZohoAdminEmail(initialDeal.zohoAdminEmail ?? '');
      setZohoLoginUrl(initialDeal.zohoLoginUrl || 'https://mail.zoho.com');
      setZohoNotes(initialDeal.zohoNotes ?? '');
      setEmailProvider(
        initialDeal.emailProvider ?? (initialDeal.tierId >= 2 ? 'zoho' : 'none')
      );
      setEmailUpchargeKes(initialDeal.emailUpchargeKes ?? 0);
    } else {
      const selectedTier = TIERS.find((t) => t.id === defaultTierId) ?? TIERS[1];
      setClientName('');
      setBusinessName('');
      setPhone('2547');
      setTierId(selectedTier.id);
      setDomainType(selectedTier.defaultDomainMode);
      setCustomDomainUpchargeKes(0);
      setStage('triage');
      setDepositCleared(false);
      setAssetsReceived(false);
      setBalanceCleared(false);
      setPaymentGateway(selectedTier.track === 'B' ? 'paystack' : 'none');
      setPreviewUrl('');
      setDomainName('');
      setNotes('');
      setZohoEmails('');
      setZohoAdminEmail('');
      setZohoLoginUrl('https://mail.zoho.com');
      setZohoNotes('');
      setEmailProvider(selectedTier.id >= 2 ? 'zoho' : 'none');
      setEmailUpchargeKes(0);
    }
  }, [isOpen, initialDeal, defaultTierId]);

  if (!isOpen) return null;

  const selectedTier = TIERS.find((t) => t.id === tierId) ?? TIERS[0];
  const domainExtra = tierId === 1 && domainType === 'com' ? customDomainUpchargeKes : 0;
  const emailExtra =
    tierId >= 2 && emailProvider === 'google_workspace' ? emailUpchargeKes : 0;
  const liveFin = getTierFinancials(
    selectedTier,
    domainType,
    domainExtra + emailExtra
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !businessName.trim()) {
      setError('Enter both client name and business name.');
      return;
    }

    const canStartClock = depositCleared && assetsReceived;
    const clockStartedAt =
      initialDeal?.clockStartedAt ??
      (canStartClock ? new Date().toISOString() : null);

    const renewalDate =
      stage === 'completed'
        ? initialDeal?.renewalReminderDate ??
          (() => {
            const d = new Date();
            d.setMonth(d.getMonth() + 11);
            return d.toISOString().slice(0, 10);
          })()
        : null;

    onSave({
      id: initialDeal?.id,
      clientName: clientName.trim(),
      businessName: businessName.trim(),
      phone: phone.trim(),
      tierId,
      domainType,
      customDomainUpchargeKes:
        tierId === 1 && domainType === 'com' ? customDomainUpchargeKes : 0,
      stage,
      depositCleared,
      assetsReceived,
      balanceCleared,
      paymentGateway: selectedTier.track === 'B' ? paymentGateway : 'none',
      previewUrl: previewUrl.trim(),
      domainName: domainName.trim(),
      clockStartedAt,
      renewalReminderDate: renewalDate,
      notes: notes.trim(),
      zohoEmails: zohoEmails.trim(),
      zohoAdminEmail: zohoAdminEmail.trim(),
      zohoLoginUrl:
        zohoLoginUrl.trim() ||
        (emailProvider === 'google_workspace'
          ? 'https://mail.google.com'
          : 'https://mail.zoho.com'),
      zohoNotes: zohoNotes.trim(),
      emailProvider: selectedTier.id >= 2 ? emailProvider : 'none',
      emailUpchargeKes:
        selectedTier.id >= 2 && emailProvider === 'google_workspace'
          ? emailUpchargeKes
          : 0,
    });
    onClose();
  };

  const handleSuggestZohoFromDomain = () => {
    const cleanDomain =
      domainName.trim().replace(/^https?:\/\//, '').replace(/\/.*$/, '') ||
      (domainType === 'co_ke' ? 'yourbusiness.co.ke' : 'yourbusiness.com');
    if (tierId === 2) {
      setZohoEmails(`hello@${cleanDomain}`);
      if (emailProvider !== 'gmail_routing') {
        setZohoAdminEmail(`hello@${cleanDomain}`);
      }
    } else if (tierId >= 3 && tierId <= 6) {
      setZohoEmails(`hello@${cleanDomain}, bookings@${cleanDomain}, info@${cleanDomain}`);
      if (emailProvider !== 'gmail_routing') {
        setZohoAdminEmail(`hello@${cleanDomain}`);
      }
    } else if (tierId === 7) {
      setZohoEmails(
        `hello@${cleanDomain}, support@${cleanDomain}, admin@${cleanDomain}, billing@${cleanDomain}, info@${cleanDomain}`
      );
      if (emailProvider !== 'gmail_routing') {
        setZohoAdminEmail(`admin@${cleanDomain}`);
      }
    }
    if (!zohoNotes.trim()) {
      if (emailProvider === 'google_workspace') {
        setZohoNotes(
          'Google Workspace (Client-Billed ~$7/user/mo direct to Google) · Cloudflare MX, SPF & DKIM verified.'
        );
      } else if (emailProvider === 'gmail_routing') {
        setZohoNotes(
          'Cloudflare Email Routing (KES 0/mo) forwarding branded addresses to client Gmail.'
        );
      } else {
        setZohoNotes(
          'Zoho Forever Free Plan (KES 0/mo) · Cloudflare MX, SPF & DKIM verified.'
        );
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1026]/55 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="deal-modal-title"
    >
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#DCE0EE] bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-[#EBEEF6] pb-4">
          <h2 id="deal-modal-title" className="font-editorial text-xl font-semibold text-[#111633]">
            {initialDeal ? 'Edit Client Deal' : 'Log New Client Deal'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-[#F1F3FA] hover:text-[#111633]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800">
              {error}
            </div>
          )}

          <div className="rounded-xl border border-[#1E2759] bg-[#0D1333] text-white px-4 py-3 grid grid-cols-3 gap-3 text-xs">
            <div>
              <div className="text-indigo-200/80">Total Agreed</div>
              <div className="mt-0.5 font-mono tabular-nums text-sm font-bold text-white">
                {formatKes(liveFin.clientPrice)}
              </div>
            </div>
            <div>
              <div className="text-indigo-200/80">50% Deposit</div>
              <div className="mt-0.5 font-mono tabular-nums text-sm font-bold text-amber-300">
                {formatKes(liveFin.depositKes)}
              </div>
            </div>
            <div>
              <div className="text-indigo-200/80">Net Profit ({liveFin.marginPct}%)</div>
              <div className="mt-0.5 font-mono tabular-nums text-sm font-bold text-emerald-300">
                {formatKes(liveFin.netProfit)}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#2A3256]">
                Client Contact Name
              </label>
              <input
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="e.g. Dr. Wanjiku Kamau"
                className="mt-1.5 w-full rounded-lg border border-[#D4DAEC] px-3 py-2 text-sm text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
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
                placeholder="e.g. Kilimani Dental Care"
                className="mt-1.5 w-full rounded-lg border border-[#D4DAEC] px-3 py-2 text-sm text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-[#2A3256]">
                WhatsApp Number
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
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
                  const nextId = Number(e.target.value);
                  setTierId(nextId);
                  const found = TIERS.find((t) => t.id === nextId);
                  if (found) {
                    setDomainType(found.defaultDomainMode);
                    setPaymentGateway(found.track === 'B' ? 'paystack' : 'none');
                    if (nextId < 2) {
                      setEmailProvider('none');
                      setEmailUpchargeKes(0);
                    } else if (emailProvider === 'none') {
                      setEmailProvider('zoho');
                      setZohoLoginUrl('https://mail.zoho.com');
                    }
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
                Pipeline Stage
              </label>
              <select
                value={stage}
                onChange={(e) => setStage(e.target.value as StageId)}
                className="mt-1.5 w-full rounded-lg border border-[#D4DAEC] bg-white px-3 py-2 text-sm text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
              >
                {PIPELINE_STAGES.map((s) => (
                  <option key={s.id} value={s.id}>
                    Stage {s.stageNumber}: {s.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#2A3256]">
                Domain Extension &amp; Cost Basis
              </label>
              <select
                value={domainType}
                onChange={(e) => {
                  const val = e.target.value as 'co_ke' | 'com';
                  setDomainType(val);
                  if (tierId === 1 && val === 'com') {
                    setCustomDomainUpchargeKes(1000);
                  } else {
                    setCustomDomainUpchargeKes(0);
                  }
                }}
                className="mt-1.5 w-full rounded-lg border border-[#D4DAEC] bg-white px-3 py-2 text-sm text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
              >
                <option value="co_ke">.co.ke (Promo KES 400 for T1–T2)</option>
                <option value="com">.com / Standard (KES 1,200–1,450)</option>
              </select>
              {tierId === 1 && domainType === 'com' && (
                <p className="mt-1 text-[11px] text-amber-700">
                  Tier 1 .com add-on applied: +KES 1,000 (Total KES 4,000).
                </p>
              )}
            </div>

            {selectedTier.track === 'B' ? (
              <div>
                <label className="block text-xs font-medium text-[#2A3256]">
                  Track B M-Pesa Gateway
                </label>
                <select
                  value={paymentGateway}
                  onChange={(e) =>
                    setPaymentGateway(e.target.value as 'paystack' | 'daraja')
                  }
                  className="mt-1.5 w-full rounded-lg border border-[#D4DAEC] bg-white px-3 py-2 text-sm text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
                >
                  <option value="paystack">Paystack Kenya (24–72h Live · 1.5% M-Pesa)</option>
                  <option value="daraja">Safaricom Daraja (1–3d w/ Active Till · 2–5w New)</option>
                </select>
                <p className="mt-1 text-[11px] text-[#5B6489]">
                  {paymentGateway === 'paystack'
                    ? '15–30m setup + 24–72h compliance review -> wrangler secret put.'
                    : 'Active Till + Portal: 1–3 business days (up to 5–7d). No Till yet: 2–5 weeks.'}
                </p>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-medium text-[#2A3256]">
                  Target Custom Domain
                </label>
                <input
                  type="text"
                  value={domainName}
                  onChange={(e) => setDomainName(e.target.value)}
                  placeholder="e.g. businessname.co.ke"
                  className="mt-1.5 w-full rounded-lg border border-[#D4DAEC] px-3 py-2 font-mono text-sm text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
                />
              </div>
            )}
          </div>

          {selectedTier.track === 'B' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#2A3256]">
                  Target Custom Domain
                </label>
                <input
                  type="text"
                  value={domainName}
                  onChange={(e) => setDomainName(e.target.value)}
                  placeholder="e.g. businessname.com"
                  className="mt-1.5 w-full rounded-lg border border-[#D4DAEC] px-3 py-2 font-mono text-sm text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#2A3256]">
                  Cloudflare Staging Preview URL
                </label>
                <input
                  type="text"
                  value={previewUrl}
                  onChange={(e) => setPreviewUrl(e.target.value)}
                  placeholder="client-slug.workers.dev"
                  className="mt-1.5 w-full rounded-lg border border-[#D4DAEC] px-3 py-2 font-mono text-sm text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
                />
              </div>
            </div>
          )}

          {selectedTier.track === 'A' && (
            <div>
              <label className="block text-xs font-medium text-[#2A3256]">
                Cloudflare Staging Preview URL
              </label>
              <input
                type="text"
                value={previewUrl}
                onChange={(e) => setPreviewUrl(e.target.value)}
                placeholder="client-slug.workers.dev"
                className="mt-1.5 w-full rounded-lg border border-[#D4DAEC] px-3 py-2 font-mono text-sm text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
              />
            </div>
          )}

          <div className="rounded-xl border border-[#DCE0EE] bg-[#F5F6FA] p-4 space-y-2.5">
            <div className="text-xs font-semibold text-[#111633]">
              Milestone &amp; Gatekeeper Status
            </div>
            <label className="flex items-center gap-2.5 text-sm text-[#2A3256] cursor-pointer">
              <input
                type="checkbox"
                checked={depositCleared}
                onChange={(e) => setDepositCleared(e.target.checked)}
                className="h-4 w-4 rounded border-[#CBD2E8] text-[#3B4CCA] focus:ring-[#3B4CCA]"
              />
              <span>(a) 50% M-Pesa Deposit Cleared</span>
            </label>
            <label className="flex items-center gap-2.5 text-sm text-[#2A3256] cursor-pointer">
              <input
                type="checkbox"
                checked={assetsReceived}
                onChange={(e) => setAssetsReceived(e.target.checked)}
                className="h-4 w-4 rounded border-[#CBD2E8] text-[#3B4CCA] focus:ring-[#3B4CCA]"
              />
              <span>(b) All copy, prices &amp; high-res photos received (WhatsApp Docs)</span>
            </label>
            <label className="flex items-center gap-2.5 text-sm text-[#2A3256] cursor-pointer">
              <input
                type="checkbox"
                checked={balanceCleared}
                onChange={(e) => setBalanceCleared(e.target.checked)}
                className="h-4 w-4 rounded border-[#CBD2E8] text-[#3B4CCA] focus:ring-[#3B4CCA]"
              />
              <span>Final 50% Balance Cleared on Preview (Unlocks Custom Domain &amp; Logins)</span>
            </label>
          </div>

          {selectedTier.id >= 2 && (
            <div className="rounded-xl border border-[#DCE0EE] bg-[#F9FAFD] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#111633]">
                  <Mail className="h-3.5 w-3.5 text-[#3B4CCA]" />
                  <span>
                    Branded Email Setup · Strict Zoho Default ({selectedTier.id === 2 ? '1 inbox' : selectedTier.id <= 6 ? 'Up to 3 inboxes' : 'Up to 5 inboxes'})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleSuggestZohoFromDomain}
                  className="inline-flex items-center gap-1 rounded-md border border-[#D4DAEC] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#3B4CCA] hover:bg-[#EEF0FA]"
                >
                  <Wand2 className="h-3 w-3" />
                  Suggest From Domain
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-medium text-[#2A3256]">
                    Email Platform (Stick to Zoho Unless Client Asks)
                  </label>
                  <select
                    value={emailProvider}
                    onChange={(e) => {
                      const next = e.target.value as
                        | 'zoho'
                        | 'google_workspace'
                        | 'gmail_routing';
                      setEmailProvider(next);
                      if (next === 'google_workspace') {
                        setZohoLoginUrl('https://mail.google.com');
                      } else if (next === 'zoho') {
                        setZohoLoginUrl('https://mail.zoho.com');
                        setEmailUpchargeKes(0);
                      } else {
                        setZohoLoginUrl('https://mail.google.com');
                        setEmailUpchargeKes(0);
                      }
                    }}
                    className="mt-1 w-full rounded-lg border border-[#D4DAEC] bg-white px-3 py-1.5 text-xs font-medium text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
                  >
                    <option value="zoho">Zoho Mail (Strict Default · KES 0/mo)</option>
                    <option value="gmail_routing">Client Asked for Gmail: Cloudflare -&gt; Gmail Routing (KES 0/mo)</option>
                    <option value="google_workspace">Client Asked for Workspace: Google Workspace (Client Pays ~$7/user/mo)</option>
                  </select>
                </div>

                {emailProvider === 'google_workspace' ? (
                  <div>
                    <label className="block text-[11px] font-medium text-[#2A3256]">
                      One-Time Workspace Setup Fee (KES)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={500}
                      value={emailUpchargeKes}
                      onChange={(e) => setEmailUpchargeKes(Math.max(0, Number(e.target.value)))}
                      placeholder="e.g. 2000"
                      className="mt-1 w-full rounded-lg border border-[#D4DAEC] bg-white px-3 py-1.5 font-mono text-xs text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-[11px] font-medium text-[#2A3256]">
                      Webmail Login URL
                    </label>
                    <input
                      type="text"
                      value={zohoLoginUrl}
                      onChange={(e) => setZohoLoginUrl(e.target.value)}
                      placeholder="https://mail.zoho.com"
                      className="mt-1 w-full rounded-lg border border-[#D4DAEC] bg-white px-3 py-1.5 font-mono text-xs text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
                    />
                  </div>
                )}

                {emailProvider === 'google_workspace' && (
                  <p className="sm:col-span-2 text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                    Agency never absorbs Google Workspace monthly fees (~USD $7/user/mo). Put recurring billing directly on the client&rsquo;s card and charge an optional one-time setup fee above.
                  </p>
                )}

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-medium text-[#2A3256]">
                    Created Email Address(es)
                  </label>
                  <input
                    type="text"
                    value={zohoEmails}
                    onChange={(e) => setZohoEmails(e.target.value)}
                    placeholder="e.g. hello@clientdomain.co.ke, info@clientdomain.co.ke"
                    className="mt-1 w-full rounded-lg border border-[#D4DAEC] bg-white px-3 py-1.5 font-mono text-xs text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#2A3256]">
                    {emailProvider === 'gmail_routing'
                      ? 'Destination Gmail Inbox'
                      : emailProvider === 'google_workspace'
                      ? 'Google Workspace Admin Login'
                      : 'Primary / Super Admin Login'}
                  </label>
                  <input
                    type="text"
                    value={zohoAdminEmail}
                    onChange={(e) => setZohoAdminEmail(e.target.value)}
                    placeholder={
                      emailProvider === 'gmail_routing'
                        ? 'e.g. businessname@gmail.com'
                        : 'e.g. hello@clientdomain.co.ke'
                    }
                    className="mt-1 w-full rounded-lg border border-[#D4DAEC] bg-white px-3 py-1.5 font-mono text-xs text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#2A3256]">
                    DNS &amp; Forwarding Notes (Auto-fills PDF)
                  </label>
                  <input
                    type="text"
                    value={zohoNotes}
                    onChange={(e) => setZohoNotes(e.target.value)}
                    placeholder="e.g. MX/SPF/DKIM verified via Cloudflare"
                    className="mt-1 w-full rounded-lg border border-[#D4DAEC] bg-white px-3 py-1.5 text-xs text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-[#2A3256]">
              Operations Notes
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Paystack status, revision notes, client preferences..."
              className="mt-1.5 w-full rounded-lg border border-[#D4DAEC] px-3 py-2 text-sm text-[#111633] focus:border-[#3B4CCA] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EBEEF6] pt-4">
            <div>
              {initialDeal && onDelete && (
                <button
                  type="button"
                  onClick={() => {
                    onDelete(initialDeal.id);
                    onClose();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-sm font-medium text-rose-700 hover:bg-rose-100"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete Project
                </button>
              )}
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-[#D4DAEC] px-4 py-2 text-sm font-medium text-[#2A3256] hover:bg-[#F5F6FA]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#0D1333] px-5 py-2 text-sm font-semibold text-amber-300 hover:bg-[#192359]"
              >
                {initialDeal ? 'Save Changes' : 'Create Deal'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
