export type TrackId = 'A' | 'B';

export type StageId =
  | 'triage'
  | 'lock_in'
  | 'building'
  | 'preview'
  | 'completed';

export interface TierSpec {
  id: number;
  code: string;
  name: string;
  track: TrackId;
  trackLabel: string;
  priceKes: number;
  deliveryLabel: string;
  deliveryShort: string;
  upgradeDeltaKes: number;
  upgradeSummary: string;
  exclusionsOrNotes?: string;
  bestFor: string;
  stackSummary: string;
  features: string[];
  intakeChecklist: string[];
  costs: {
    marketingKes: number;
    hostingDbZohoKes: number;
    domainCoKePromoKes: number;
    domainStdComKes: number;
    opsTestingKes: number;
  };
  defaultDomainMode: 'co_ke' | 'com';
}

export interface PipelineStage {
  id: StageId;
  stageNumber: number;
  title: string;
  whatsappLabel: string;
  whatsappColorName: string;
  ruleSummary: string;
  tasks: string[];
}

export interface ClientDeal {
  id: string;
  clientName: string;
  businessName: string;
  phone: string;
  tierId: number;
  domainType: 'co_ke' | 'com';
  customDomainUpchargeKes: number;
  stage: StageId;
  depositCleared: boolean;
  assetsReceived: boolean;
  previewUrl: string;
  domainName: string;
  balanceCleared: boolean;
  paymentGateway: 'none' | 'paystack' | 'daraja';
  clockStartedAt: string | null;
  createdAt: string;
  renewalReminderDate: string | null;
  notes: string;
  zohoEmails?: string;
  zohoAdminEmail?: string;
  zohoLoginUrl?: string;
  zohoNotes?: string;
  emailProvider?: 'none' | 'zoho' | 'google_workspace' | 'gmail_routing';
  emailUpchargeKes?: number;
}

export interface AgencySettings {
  agencyName: string;
  pochiOrTill: string;
  agencyWhatsapp: string;
  demoUrl: string;
}
