import React, { useEffect, useState } from 'react';
import { X, Trash2 } from 'lucide-react';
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
    }
  }, [isOpen, initialDeal, defaultTierId]);

  if (!isOpen) return null;

  const selectedTier = TIERS.find((t) => t.id === tierId) ?? TIERS[0];
  const liveFin = getTierFinancials(
    selectedTier,
    domainType,
    tierId === 1 && domainType === 'com' ? customDomainUpchargeKes : 0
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
    });
    onClose();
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

          <div>
            <label className="block text-xs font-medium text-[#2A3256]">
              Operations Notes
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Paystack status, Zoho email addresses, revision notes..."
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
