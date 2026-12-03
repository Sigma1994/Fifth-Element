/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { Layers, GitBranch, MessageSquare, Wallet, Plus, Menu, X } from 'lucide-react';
import {
  DEFAULT_AGENCY_SETTINGS,
  INITIAL_DEALS,
} from './data/playbook';
import { AgencySettings, ClientDeal, StageId } from './types/playbook';
import { PackagesMarginsView } from './components/PackagesMarginsView';
import { PipelineBoardView } from './components/PipelineBoardView';
import { WhatsAppReceiptsView } from './components/WhatsAppReceiptsView';
import { PaymentsJarsView } from './components/PaymentsJarsView';
import { DealModal } from './components/DealModal';

type WorkspaceTab = 'packages' | 'pipeline' | 'whatsapp' | 'payments';

const DEALS_STORAGE_KEY = 'fifthelement_deals_v1';
const SETTINGS_STORAGE_KEY = 'fifthelement_settings_v1';

export default function App() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('packages');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [deals, setDeals] = useState<ClientDeal[]>(() => {
    try {
      const saved = localStorage.getItem(DEALS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Fallback to defaults
    }
    return INITIAL_DEALS;
  });

  const [settings, setSettings] = useState<AgencySettings>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_AGENCY_SETTINGS, ...JSON.parse(saved) };
      }
    } catch {
      // Fallback to defaults
    }
    return DEFAULT_AGENCY_SETTINGS;
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingDeal, setEditingDeal] = useState<ClientDeal | null>(null);
  const [modalDefaultTierId, setModalDefaultTierId] = useState<number>(2);
  const [prefilledReceipt, setPrefilledReceipt] = useState<{
    tierId: number;
    clientName: string;
    businessName: string;
    phone: string;
    domainType: 'co_ke' | 'com';
    upchargeKes: number;
  } | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(DEALS_STORAGE_KEY, JSON.stringify(deals));
    } catch {
      // Storage quota fallback
    }
  }, [deals]);

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Storage quota fallback
    }
  }, [settings]);

  const handleSaveDeal = (
    payload: Omit<ClientDeal, 'id' | 'createdAt'> & { id?: string }
  ) => {
    if (payload.id) {
      setDeals((prev) =>
        prev.map((d) =>
          d.id === payload.id
            ? {
                ...d,
                ...payload,
                id: d.id,
                createdAt: d.createdAt,
              }
            : d
        )
      );
    } else {
      const newDeal: ClientDeal = {
        ...payload,
        id: `deal-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      setDeals((prev) => [newDeal, ...prev]);
    }
  };

  const handleToggleGate = (
    dealId: string,
    field: 'depositCleared' | 'assetsReceived' | 'balanceCleared'
  ) => {
    setDeals((prev) =>
      prev.map((deal) => {
        if (deal.id !== dealId) return deal;
        const updated = { ...deal, [field]: !deal[field] };
        if (updated.depositCleared && updated.assetsReceived && !updated.clockStartedAt) {
          updated.clockStartedAt = new Date().toISOString();
        }
        return updated;
      })
    );
  };

  const handleMoveStage = (dealId: string, nextStage: StageId) => {
    setDeals((prev) =>
      prev.map((deal) => {
        if (deal.id !== dealId) return deal;
        let renewalReminderDate = deal.renewalReminderDate;
        if (nextStage === 'completed' && !renewalReminderDate) {
          const d = new Date();
          d.setMonth(d.getMonth() + 11);
          renewalReminderDate = d.toISOString().slice(0, 10);
        }
        return {
          ...deal,
          stage: nextStage,
          renewalReminderDate,
        };
      })
    );
  };

  const handleDeleteDeal = (dealId: string) => {
    setDeals((prev) => prev.filter((d) => d.id !== dealId));
  };

  const handleOpenNewDeal = (tierId = 2) => {
    setEditingDeal(null);
    setModalDefaultTierId(tierId);
    setModalOpen(true);
  };

  const handleOpenReceiptFromTier = (tierId: number) => {
    setPrefilledReceipt({
      tierId,
      clientName: '',
      businessName: '',
      phone: '',
      domainType: tierId <= 2 ? 'co_ke' : 'com',
      upchargeKes: 0,
    });
    setActiveTab('whatsapp');
  };

  const handleOpenReceiptFromDeal = (deal: ClientDeal) => {
    setPrefilledReceipt({
      tierId: deal.tierId,
      clientName: deal.clientName,
      businessName: deal.businessName,
      phone: deal.phone,
      domainType: deal.domainType,
      upchargeKes: deal.customDomainUpchargeKes,
    });
    setActiveTab('whatsapp');
  };

  const navItems: { id: WorkspaceTab; label: string; icon: typeof Layers }[] = [
    { id: 'packages', label: 'Packages & Margins', icon: Layers },
    { id: 'pipeline', label: 'Client Pipeline', icon: GitBranch },
    { id: 'whatsapp', label: 'WhatsApp & Receipts', icon: MessageSquare },
    { id: 'payments', label: 'Payments & 3-Jar', icon: Wallet },
  ];

  return (
    <div className="min-h-screen bg-[#F5F6FA] text-[#111633] flex flex-col">
      {/* Top Bar Contract: Exactly 3 zones separated by gap-8 */}
      <header className="border-b border-[#DFE3F0] bg-white">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8 h-16">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('packages')}
            className="font-editorial text-xl font-bold tracking-tight text-[#0D1333] whitespace-nowrap shrink-0 text-left"
          >
            Fifth Element
          </button>

          {/* Zone 2: 4 concise single-line text nav links */}
          <nav
            aria-label="Primary Workspace"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    isActive
                      ? 'border-[#3B4CCA] text-[#0D1333] font-semibold'
                      : 'border-transparent text-[#525B80] hover:text-[#0D1333]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action (+ mobile toggle) */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleOpenNewDeal(2)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D1333] px-4 py-2 text-xs font-semibold text-amber-300 hover:bg-[#192359] transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              New Client Deal
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle workspace navigation"
              className="md:hidden rounded-lg border border-[#DFE3F0] p-2 text-[#2A3256] hover:bg-[#F5F6FA]"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#DFE3F0] bg-white px-4 py-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium ${
                    isActive
                      ? 'bg-[#EEF0FA] text-[#0D1333] font-semibold'
                      : 'text-[#39426B] hover:bg-[#F5F6FA]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* Main Content Viewport */}
      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'packages' && (
          <PackagesMarginsView
            onCreateDealFromTier={(tierId) => handleOpenNewDeal(tierId)}
            onGenerateReceiptForTier={handleOpenReceiptFromTier}
          />
        )}

        {activeTab === 'pipeline' && (
          <PipelineBoardView
            deals={deals}
            settings={settings}
            onToggleGate={handleToggleGate}
            onMoveStage={handleMoveStage}
            onEditDeal={(deal) => {
              setEditingDeal(deal);
              setModalOpen(true);
            }}
            onDeleteDeal={handleDeleteDeal}
            onOpenNewDeal={() => handleOpenNewDeal(2)}
            onOpenReceiptForDeal={handleOpenReceiptFromDeal}
            onResetSampleDeals={() => setDeals(INITIAL_DEALS)}
          />
        )}

        {activeTab === 'whatsapp' && (
          <WhatsAppReceiptsView
            settings={settings}
            onUpdateSettings={setSettings}
            prefilledReceipt={prefilledReceipt}
          />
        )}

        {activeTab === 'payments' && <PaymentsJarsView deals={deals} />}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[#DFE3F0] bg-white">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-2 sm:flex-row sm:items-center sm:justify-between px-4 sm:px-6 lg:px-8 py-4 text-xs text-[#5B6489]">
          <span>
            {settings.agencyName} · 7-Tier Kenyan Web Agency Operations Playbook
          </span>
          <span className="font-mono tabular-nums">
            KES 3,000–18,000 Ladder · 5-Day Max SLA · 50%/50% Milestone Policy
          </span>
        </div>
      </footer>

      <DealModal
        isOpen={modalOpen}
        initialDeal={editingDeal}
        defaultTierId={modalDefaultTierId}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveDeal}
      />
    </div>
  );
}
