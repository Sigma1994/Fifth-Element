import { AgencySettings, ClientDeal, PipelineStage, TierSpec } from '../types/playbook';

export const TIERS: TierSpec[] = [
  {
    id: 1,
    code: 'T1',
    name: 'Starter Landing',
    track: 'A',
    trackLabel: 'Track A: Fast Static Website',
    priceKes: 3000,
    deliveryLabel: '2 Hours',
    deliveryShort: '2h',
    upgradeDeltaKes: 0,
    upgradeSummary: '1-Page (4 sections) + .co.ke domain + $0 Cloudflare hosting + SSL + Direct WhatsApp button.',
    exclusionsOrNotes: 'No custom email, no contact form, no Google SEO setup. Strictly .co.ke (+KES 1,000 if client insists on .com).',
    bestFor: 'Solo hustlers needing a fast digital profile',
    stackSummary: 'Static HTML/React · Cloudflare Workers/Pages · .co.ke',
    features: [
      'Clean 1-page website (4 focused sections)',
      'Year 1 .co.ke domain name registration',
      '$0/mo Cloudflare static hosting + Strict SSL',
      'Direct Click-to-WhatsApp CTA button',
    ],
    intakeChecklist: [
      '50% M-Pesa deposit cleared (KES 1,500)',
      'Business name & preferred .co.ke domain choices (2 options)',
      'WhatsApp number for direct leads',
      'Short bio, 3–4 service bullets & 2–4 photos (as WhatsApp Documents)',
    ],
    costs: {
      marketingKes: 500,
      hostingDbZohoKes: 0,
      domainCoKePromoKes: 400,
      domainStdComKes: 1200,
      opsTestingKes: 100,
    },
    defaultDomainMode: 'co_ke',
  },
  {
    id: 2,
    code: 'T2',
    name: 'Pro Credibility',
    track: 'A',
    trackLabel: 'Track A: Fast Static Website',
    priceKes: 4000,
    deliveryLabel: '4 Hours',
    deliveryShort: '4h',
    upgradeDeltaKes: 1000,
    upgradeSummary: 'Full 6–8 section 1-page + .co.ke/.com + 1 Branded Email (hello@) + Working Contact/Booking Form + WhatsApp Preview Card & Google Search Console.',
    bestFor: 'Consultants, therapists, freelancers, salons',
    stackSummary: 'Static Site · Zoho Mail (1 inbox) · Web3Forms · GSC',
    features: [
      'Full 6–8 section custom single-page layout',
      'Year 1 .co.ke or .com domain + $0 Cloudflare hosting',
      '1 Branded Company Email (hello@yourbusiness.com)',
      'Working Contact/Booking form routed to email',
      'OpenGraph WhatsApp Preview Card & Google Search Console indexing',
    ],
    intakeChecklist: [
      '50% M-Pesa deposit cleared (KES 2,000)',
      'Preferred .co.ke or .com domain name',
      'Desired email prefix (e.g. hello@) & forwarding preference',
      'Full service descriptions, prices & 5+ high-res photos (WhatsApp Documents)',
    ],
    costs: {
      marketingKes: 500,
      hostingDbZohoKes: 0,
      domainCoKePromoKes: 400,
      domainStdComKes: 1450,
      opsTestingKes: 150,
    },
    defaultDomainMode: 'co_ke',
  },
  {
    id: 3,
    code: 'T3',
    name: 'Business Authority',
    track: 'A',
    trackLabel: 'Track A: Fast Static Website',
    priceKes: 6000,
    deliveryLabel: '8 Hours',
    deliveryShort: '8h',
    upgradeDeltaKes: 2000,
    upgradeSummary: 'Up to 4 Separate Pages (Home, About, Services, Contact) + 3 Branded Emails + Custom Favicon + Schema SEO + Google Business Profile (Maps).',
    bestFor: 'Clinics, law/accounting firms, schools, SMEs',
    stackSummary: '4-Page Site · Zoho Mail (3 inboxes) · Local Schema · Google Maps',
    features: [
      'Up to 4 full pages (Home, About, Services, Contact)',
      'Up to 3 Branded Emails (hello@, bookings@, info@)',
      'Custom Brand Icon (Favicon) & Local SEO JSON-LD Schema',
      'Full Google Business Profile (Google Maps listing setup)',
    ],
    intakeChecklist: [
      '50% M-Pesa deposit cleared (KES 3,000)',
      'Domain choice & 3 staff email prefixes',
      'Logo file (PNG/SVG) for custom favicon & header',
      'Physical location pin, opening hours & photos for Google Maps',
    ],
    costs: {
      marketingKes: 500,
      hostingDbZohoKes: 0,
      domainCoKePromoKes: 1450,
      domainStdComKes: 1450,
      opsTestingKes: 200,
    },
    defaultDomainMode: 'com',
  },
  {
    id: 4,
    code: 'T4',
    name: 'WhatsApp Mini-Shop',
    track: 'A',
    trackLabel: 'Track A: Fast Static Website',
    priceKes: 8000,
    deliveryLabel: '14 Hours',
    deliveryShort: '14h',
    upgradeDeltaKes: 2000,
    upgradeSummary: '20-Product Searchable Catalog + Shopping Cart sending itemized KES orders to WhatsApp + Till/Paybill display (0% transaction fees).',
    bestFor: 'Boutiques, skincare, bakeries, retail vendors',
    stackSummary: '20-SKU Catalog · Cart-to-WhatsApp · Till/Paybill Checkout UI',
    features: [
      'Interactive 20-product catalog with category tabs & live search',
      'Smart Shopping Bag sending itemized KES orders straight to WhatsApp',
      'M-Pesa Till/Paybill payment instructions at checkout (0% fee)',
      'Includes 4-page brand structure, 3 emails & Google Maps',
    ],
    intakeChecklist: [
      '50% M-Pesa deposit cleared (KES 4,000)',
      'Up to 20 products: Name, Category, KES Price & clean photo per item',
      'M-Pesa Till or Paybill + Account Name to display at checkout',
      'Delivery zones & flat delivery fee schedule',
    ],
    costs: {
      marketingKes: 500,
      hostingDbZohoKes: 0,
      domainCoKePromoKes: 1450,
      domainStdComKes: 1450,
      opsTestingKes: 300,
    },
    defaultDomainMode: 'com',
  },
  {
    id: 5,
    code: 'T5',
    name: 'M-Pesa Paid Booking',
    track: 'B',
    trackLabel: 'Track B: Automated M-Pesa + D1',
    priceKes: 12000,
    deliveryLabel: '2 Days',
    deliveryShort: '2d',
    upgradeDeltaKes: 4000,
    upgradeSummary: 'Automated M-Pesa STK Push on service/appointment checkout + Database (D1) storing paid bookings & M-Pesa receipt codes + Protected Paid-Bookings View.',
    bestFor: 'Clinics, events, tutors, tours taking deposits',
    stackSummary: 'Cloudflare Workers + D1 · Paystack KE / Daraja STK Push',
    features: [
      'Multi-page site + 3 Branded Emails + Google Maps',
      'Automated M-Pesa STK Push on service/appointment checkout',
      'Cloudflare D1 database storing bookings & verified M-Pesa receipt codes',
      'Protected Paid-Bookings staff view',
    ],
    intakeChecklist: [
      '50% M-Pesa deposit cleared (KES 6,000)',
      'Client Paystack Kenya account created in client ID/KRA PIN (or Daraja Paybill/Till credentials)',
      'List of bookable services, slot durations & deposit/full KES prices',
      'All copy, logo & photos sent as WhatsApp Documents',
    ],
    costs: {
      marketingKes: 500,
      hostingDbZohoKes: 0,
      domainCoKePromoKes: 1450,
      domainStdComKes: 1450,
      opsTestingKes: 400,
    },
    defaultDomainMode: 'com',
  },
  {
    id: 6,
    code: 'T6',
    name: 'M-Pesa Store + Admin',
    track: 'B',
    trackLabel: 'Track B: Automated M-Pesa + D1',
    priceKes: 15000,
    deliveryLabel: '3 Days',
    deliveryShort: '3d',
    upgradeDeltaKes: 3000,
    upgradeSummary: 'Full E-Commerce Store (30 products) + Live M-Pesa STK & Card Checkout + Auto Stock Deduction + Self-Service /admin Dashboard (edit products/prices/orders from phone).',
    bestFor: 'Serious retail shops wanting 24/7 automated sales',
    stackSummary: 'Workers + D1 Storefront · Paystack STK & Cards · /admin Console',
    features: [
      'Full online store (up to 30 products) with cart + M-Pesa STK & Card checkout',
      'Automatic stock deduction verified on payment webhook',
      'Password-protected /admin mobile-friendly dashboard for products, prices & orders',
      'Includes 3 Branded Emails + Google Maps + Search Console',
    ],
    intakeChecklist: [
      '50% M-Pesa deposit cleared (KES 7,500)',
      'Client Paystack Kenya keys (Public + Secret) or Daraja API credentials',
      'Up to 30 products with SKU, stock counts, KES price & photos',
      'Admin login email/passphrase preference & shipping rules',
    ],
    costs: {
      marketingKes: 500,
      hostingDbZohoKes: 0,
      domainCoKePromoKes: 1450,
      domainStdComKes: 1450,
      opsTestingKes: 550,
    },
    defaultDomainMode: 'com',
  },
  {
    id: 7,
    code: 'T7',
    name: 'Custom M-Pesa Portal',
    track: 'B',
    trackLabel: 'Track B: Automated M-Pesa + D1',
    priceKes: 18000,
    deliveryLabel: '5 Days',
    deliveryShort: '5d',
    upgradeDeltaKes: 3000,
    upgradeSummary: 'Customer Login Accounts + Member/Client Portal + Auto-Unlock After M-Pesa (course access, digital downloads, gym/membership status, or event QR tickets) + 5 Emails & CSV Reports.',
    bestFor: 'Gyms, courses/e-books, ticketing, member clubs',
    stackSummary: 'Workers + D1 Auth & Entitlements · M-Pesa Webhook · CSV Export',
    features: [
      'Customer login accounts & member dashboard',
      'Auto-unlock entitlements immediately after M-Pesa confirmation (courses, downloads, gym status, or QR tickets)',
      '5 Branded Emails + exportable CSV sales & member reports',
      'Full /admin console & Cloudflare D1 automated backups',
    ],
    intakeChecklist: [
      '50% M-Pesa deposit cleared (KES 9,000)',
      'Client Paystack Kenya account verified + API keys ready',
      'Portal access rules (membership tiers, digital files, or ticket types)',
      '5 branded email addresses + brand assets & full content docs',
    ],
    costs: {
      marketingKes: 500,
      hostingDbZohoKes: 0,
      domainCoKePromoKes: 1450,
      domainStdComKes: 1450,
      opsTestingKes: 750,
    },
    defaultDomainMode: 'com',
  },
];

export const PIPELINE_STAGES: PipelineStage[] = [
  {
    id: 'triage',
    stageNumber: 1,
    title: 'Triage',
    whatsappLabel: 'New Lead',
    whatsappColorName: 'Amber Label',
    ruleSummary: 'Send /demo if requested, ask the 1 Routing Question, then forward Card A OR Card B.',
    tasks: [
      'Reply to Facebook Ad inquiry & send /demo link if they ask for samples',
      'Ask Routing Question: WhatsApp ordering/booking vs Automated M-Pesa STK Push?',
      'Send Card A (Tiers 1–4) OR Card B (Tiers 5–7) — never all 7 at once',
    ],
  },
  {
    id: 'lock_in',
    stageNumber: 2,
    title: 'Lock-In & Gatekeeping',
    whatsappLabel: 'Quoted -> Paid 50%',
    whatsappColorName: 'Blue -> Green Label',
    ruleSummary: 'HARD RULE: Delivery clock does NOT start until BOTH 50% M-Pesa clears AND all content/WhatsApp Docs arrive.',
    tasks: [
      'Send matching Tier Intake Checklist + Pochi la Biashara / Till details',
      'Verify 50% deposit cleared & send 5-line M-Pesa Confirmation Receipt',
      'Allocate 3-Jar split (Jar 1 Build Costs, Jar 2 KES 500 Ad Fund, Jar 3 Locked Profit)',
      'Verify all copy, prices & high-res photos (sent as WhatsApp Documents) received',
    ],
  },
  {
    id: 'building',
    stageNumber: 3,
    title: 'Rapid Build',
    whatsappLabel: 'Building',
    whatsappColorName: 'Green Label',
    ruleSummary: 'Register domain in client details, configure Cloudflare + Zoho/D1/Paystack, deploy *.workers.dev preview.',
    tasks: [
      'Register domain in client details & point Nameservers to Cloudflare',
      'Configure Zoho Mail + Web3Forms (T2+) or Cloudflare D1 + Paystack Worker Secrets (T5+)',
      'Build site, optimize images via squoosh.app, push to GitHub & deploy *.workers.dev preview',
    ],
  },
  {
    id: 'preview',
    stageNumber: 4,
    title: 'Preview & Balance',
    whatsappLabel: 'Preview Sent',
    whatsappColorName: 'Purple Label',
    ruleSummary: 'Collect remaining 50% M-Pesa balance BEFORE linking custom domain or sending Zoho/Admin logins.',
    tasks: [
      'Send live *.workers.dev preview link for client review',
      'Complete included revision round',
      'Collect final 50% M-Pesa balance before attaching custom domain',
    ],
  },
  {
    id: 'completed',
    stageNumber: 5,
    title: 'Launch & Handover',
    whatsappLabel: 'Completed',
    whatsappColorName: 'Completed Label',
    ruleSummary: 'Attach custom domain + Strict SSL, submit GSC sitemap, unlock Jar 3 profit & set 11-month renewal alert.',
    tasks: [
      'Attach custom domain (domain.co.ke/.com) + enable Strict SSL',
      'Submit sitemap.xml to Google Search Console + finalize Google Maps (T3+)',
      'Send Official Handover Summary (Zoho/Admin credentials) & ask for 2-sentence review',
      'Move Jar 3 Net Profit to personal wallet & set 11-month Year-2 renewal alert',
    ],
  },
];

export const ROUTING_QUESTION_TEMPLATE =
  `What kind of business are you setting this up for — would you like to go with the KES 3,000 Starter or see the other packages first?`;

export function buildLeadFirstReplyMessage(params: {
  clientName?: string;
  businessName?: string;
  demoUrl: string;
}): string {
  const name = params.clientName?.trim() || 'there';
  const business = params.businessName?.trim();
  const cleanDemo = (params.demoUrl || 'tulivu-wellness-demo.netlify.app').replace(
    /^https?:\/\//i,
    ''
  );
  const closingLine = business
    ? `Would you like to go with the KES 3,000 Starter for ${business}, or see the other packages first?`
    : `What kind of business are you setting this up for — would you like to go with the KES 3,000 Starter or see the other packages first?`;

  return `Hi ${name}! Once we have your business details, the whole process from build to going live takes 2 hours.

Our Starter Landing website is KES 3,000 (includes a clean 1-page site, Year 1 Kenyan .co.ke domain, Click-to-WhatsApp button, and KES 0/month hosting).

Here is a live sample of our work: https://${cleanDemo}

We also have other packages (KES 4,000 – KES 18,000) if you want branded business emails, multiple pages, Google Maps setup, a WhatsApp product catalog, or automated M-Pesa checkout.

${closingLine}`;
}

export const CARD_A_TEMPLATE = `🌐 WEBSITE PACKAGES — ZERO MONTHLY HOSTING FEES FOREVER
All packages include Year 1 Domain Name, $0 Lifetime Hosting & SSL Security.

1️⃣ STARTER LANDING — KES 3,000 (Ready in 2 Hours)
• Clean 1-Page Website (4 sections)
• .co.ke domain name
• Direct Click-to-WhatsApp button
👉 Best if you just need a credible link online fast.

2️⃣ PRO CREDIBILITY — KES 4,000 (Ready in 4 Hours)
Everything in Tier 1, PLUS:
• Full 6–8 section custom layout (.co.ke or .com)
• 1 Branded Company Email via Zoho Mail (e.g., hello@yourbusiness.com · KES 0/mo)
• Working Contact/Booking Form straight to your email
• WhatsApp Link Preview Card & Google Search Console indexing
👉 Best for consultants, clinics & services ready to ditch @gmail.com.

3️⃣ BUSINESS AUTHORITY — KES 6,000 (Ready in 8 Hours)
Everything in Tier 2, PLUS:
• Multi-Page Site (up to 4 full pages: Home, About, Services, Contact)
• Up to 3 Branded Emails (hello@, bookings@, info@)
• Custom Brand Icon (Favicon) & Local SEO Schema
• Full Google Business Profile (Google Maps listing)
👉 Best for established businesses wanting to rank locally on Google Maps.

4️⃣ WHATSAPP MINI-SHOP — KES 8,000 (Ready in 14 Hours)
Everything in Tier 3, PLUS:
• Interactive 20-Product Catalog (categories + search)
• Smart Shopping Bag that sends itemized KES orders to your WhatsApp
• M-Pesa Till/Paybill payment instructions at checkout (0% fee!)
👉 Best for shops & boutiques wanting online ordering with zero monthly Shopify fees.

💡 Only future cost: Annual domain renewal once every 12 months (~KES 1,500–1,700/yr). Branded emails run on Zoho Mail (KES 0/mo).
Which number (1, 2, 3, or 4) fits your business best?`;

export const CARD_B_TEMPLATE = `📲 AUTOMATED M-PESA & DATABASE PACKAGES
Built on Cloudflare Workers + D1 Database (KES 0/month base hosting).

5️⃣ M-PESA PAID BOOKING — KES 12,000 (Ready in 2 Days)
• Multi-page site + 3 Branded Emails + Google Maps
• Automated M-Pesa STK Push when clients book an appointment or service
• Secure Database logging every booking & M-Pesa receipt code
👉 Best for clinics, coaches, events & services taking paid deposits.

6️⃣ M-PESA E-COMMERCE STORE + ADMIN — KES 15,000 (Ready in 3 Days)
Everything in Tier 5, PLUS:
• Full Online Store (up to 30 products) with Cart + M-Pesa & Card Checkout
• Automatic stock deduction on payment
• Password-protected /admin Dashboard (add products, change prices & manage orders from your phone)
👉 Best for retail brands automating sales 24/7.

7️⃣ CUSTOM M-PESA PORTAL / MEMBERSHIPS — KES 18,000 (Ready in 5 Days)
Everything in Tier 6, PLUS:
• Customer Login & Member Account Dashboard
• Auto-Unlock after M-Pesa payment (digital downloads, course access, gym/club memberships, or event passes)
• 5 Branded Emails + Exportable Sales Reports
👉 Best for memberships, digital products, ticketing & custom portals.

📌 Transparency Note: Payment gateway (Paystack Kenya) has KES 0 monthly fee and deducts 1.5% per successful M-Pesa sale (or connects directly to your approved Safaricom Paybill/Till). Branded emails run on Zoho Mail (KES 0/mo); Google Workspace is available on request (billed directly by Google).
Which option (5, 6, or 7) matches what you are building?`;

export function formatKes(amount: number): string {
  return `KES ${Math.round(amount).toLocaleString('en-KE')}`;
}

export function normalizeKenyanPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0') && digits.length === 10) {
    return `254${digits.slice(1)}`;
  }
  if ((digits.startsWith('7') || digits.startsWith('1')) && digits.length === 9) {
    return `254${digits}`;
  }
  return digits;
}

export function getTierFinancials(
  tier: TierSpec,
  domainMode: 'co_ke' | 'com',
  customUpchargeKes = 0
) {
  const clientPrice = tier.priceKes + customUpchargeKes;
  const domainCost =
    domainMode === 'co_ke'
      ? tier.costs.domainCoKePromoKes
      : tier.costs.domainStdComKes;
  const totalCost =
    tier.costs.marketingKes +
    tier.costs.hostingDbZohoKes +
    domainCost +
    tier.costs.opsTestingKes;
  const netProfit = clientPrice - totalCost;
  const marginPct = Math.round((netProfit / clientPrice) * 100);
  const jar1HardBuild = domainCost + tier.costs.opsTestingKes;
  const jar2GrowthAd = tier.costs.marketingKes;
  const jar3NetProfit = netProfit;

  return {
    clientPrice,
    domainCost,
    totalCost,
    netProfit,
    marginPct,
    jar1HardBuild,
    jar2GrowthAd,
    jar3NetProfit,
    depositKes: Math.round(clientPrice * 0.5),
    balanceKes: clientPrice - Math.round(clientPrice * 0.5),
  };
}

export const DEFAULT_AGENCY_SETTINGS: AgencySettings = {
  agencyName: 'Fifth Element',
  pochiOrTill: 'Pochi la Biashara · +254799710655',
  agencyWhatsapp: '+254799710655',
  demoUrl: 'tulivu-wellness-demo.netlify.app',
};

export const PLAYBOOK_ASSETS = {
  heroStudio: '/src/assets/images/hero_nairobi_studio_1796301115855.jpg',
  trackAShowcase: '/src/assets/images/track_a_static_showcase_1796301116322.jpg',
  trackBShowcase: '/src/assets/images/track_b_mpesa_commerce_1796301115906.jpg',
  threeJarVault: '/src/assets/images/three_jar_vault_visual_1796301116658.jpg',
} as const;

export function getTierHours(tierId: number): number {
  const hoursMap: Record<number, number> = {
    1: 2,
    2: 4,
    3: 8,
    4: 14,
    5: 16,
    6: 24,
    7: 36,
  };
  return hoursMap[tierId] ?? 8;
}

export function buildStagePreviewMessage(params: {
  agencyName: string;
  clientName: string;
  businessName: string;
  previewUrl: string;
  balanceKes: number;
  pochiOrTill: string;
}): string {
  const preview = params.previewUrl || 'your-preview.workers.dev';
  return `✨ PREVIEW READY — ${params.businessName || params.clientName}
Hi ${params.clientName || 'there'}, your staging website is now live for review:
👉 https://${preview.replace(/^https?:\/\//, '')}

Please review all text, prices, and mobile layout and let me know any tweaks for your included revision round.
Once approved, clear the remaining 50% balance (${formatKes(
    params.balanceKes
  )}) via ${params.pochiOrTill} so we immediately link your custom domain, Strict SSL, and hand over your logins.`;
}

export function buildStageHandoverMessage(params: {
  agencyName: string;
  clientName: string;
  businessName: string;
  domainName: string;
  tierName: string;
}): string {
  const domain = params.domainName || 'yourbusiness.co.ke';
  return `🚀 OFFICIAL LAUNCH & HANDOVER — ${params.businessName || params.clientName}
Congratulations! Your ${params.tierName} website is now live with Strict SSL & Google indexing submitted:
🌐 https://${domain.replace(/^https?:\/\//, '')}

✅ Delivered:
• Custom domain connected + Cloudflare $0 lifetime base hosting
• Google Search Console sitemap submitted
• Branded emails / Admin logins sent separately

Quick favor: if you love the speed and quality, could you reply with a 2-sentence review we can share with other Kenyan founders?`;
}

export const INITIAL_DEALS: ClientDeal[] = [];

export const SAMPLE_DEALS: ClientDeal[] = [
  {
    id: 'deal-1',
    clientName: 'Dr. Wanjiku Kamau',
    businessName: 'Kilimani Dental Care',
    phone: '254722104890',
    tierId: 5,
    domainType: 'com',
    customDomainUpchargeKes: 0,
    stage: 'building',
    depositCleared: true,
    assetsReceived: true,
    previewUrl: 'kilimani-dental.workers.dev',
    domainName: 'kilimanidental.com',
    balanceCleared: false,
    paymentGateway: 'paystack',
    clockStartedAt: '2026-12-02T09:30:00Z',
    createdAt: '2026-12-01T14:10:00Z',
    renewalReminderDate: null,
    notes: 'Consultation deposit STK Push set to KES 1,000 via Paystack KE.',
    zohoEmails: 'hello@kilimanidental.com, bookings@kilimanidental.com, drwanjiku@kilimanidental.com',
    zohoAdminEmail: 'hello@kilimanidental.com',
    zohoLoginUrl: 'https://mail.zoho.com',
    zohoNotes: 'MX, SPF & DKIM verified via Cloudflare. Bookings inbox forwards copy to frontdesk.',
    emailProvider: 'zoho',
    emailUpchargeKes: 0,
  },
  {
    id: 'deal-2',
    clientName: 'Amina Hassan',
    businessName: 'Zuri Botanics Skincare',
    phone: '254733908112',
    tierId: 4,
    domainType: 'com',
    customDomainUpchargeKes: 0,
    stage: 'preview',
    depositCleared: true,
    assetsReceived: true,
    previewUrl: 'zuri-botanics.workers.dev',
    domainName: 'zuribotanics.co.ke',
    balanceCleared: false,
    paymentGateway: 'none',
    clockStartedAt: '2026-12-01T10:00:00Z',
    createdAt: '2026-11-30T16:20:00Z',
    renewalReminderDate: null,
    notes: '18 products uploaded. Waiting for final KES 4,000 balance before attaching .co.ke.',
    zohoEmails: 'hello@zuribotanics.co.ke, orders@zuribotanics.co.ke, info@zuribotanics.co.ke',
    zohoAdminEmail: 'hello@zuribotanics.co.ke',
    zohoLoginUrl: 'https://mail.zoho.com',
    zohoNotes: 'Zoho Forever Free active (3 inboxes). Temporary passwords ready for final handover.',
    emailProvider: 'zoho',
    emailUpchargeKes: 0,
  },
  {
    id: 'deal-3',
    clientName: 'Brian Ochieng',
    businessName: 'Westlands Iron Fitness',
    phone: '254711445209',
    tierId: 7,
    domainType: 'com',
    customDomainUpchargeKes: 0,
    stage: 'lock_in',
    depositCleared: true,
    assetsReceived: false,
    previewUrl: '',
    domainName: 'ironfitnesske.com',
    balanceCleared: false,
    paymentGateway: 'daraja',
    clockStartedAt: null,
    createdAt: '2026-12-03T07:15:00Z',
    renewalReminderDate: null,
    notes: '50% paid (KES 9,000). Clock paused until member tier PDF & gym photos arrive as Docs.',
    zohoEmails: 'hello@ironfitnesske.com, memberships@ironfitnesske.com, coach@ironfitnesske.com, support@ironfitnesske.com, billing@ironfitnesske.com',
    zohoAdminEmail: 'hello@ironfitnesske.com',
    zohoLoginUrl: 'https://mail.zoho.com',
    zohoNotes: '5 staff mailboxes reserved; provisioning starts once domain DNS clears.',
    emailProvider: 'zoho',
    emailUpchargeKes: 0,
  },
  {
    id: 'deal-4',
    clientName: 'Grace Muthoni',
    businessName: 'Muthoni Tax Advisors',
    phone: '254720881340',
    tierId: 3,
    domainType: 'com',
    customDomainUpchargeKes: 0,
    stage: 'completed',
    depositCleared: true,
    assetsReceived: true,
    previewUrl: 'muthoni-tax.workers.dev',
    domainName: 'muthonitax.co.ke',
    balanceCleared: true,
    paymentGateway: 'none',
    clockStartedAt: '2026-11-28T08:00:00Z',
    createdAt: '2026-11-27T13:00:00Z',
    renewalReminderDate: '2027-10-28',
    notes: 'Google Business Profile verified + 3 Zoho emails live. 11-month renewal set.',
    zohoEmails: 'hello@muthonitax.co.ke, advisory@muthonitax.co.ke, info@muthonitax.co.ke',
    zohoAdminEmail: 'hello@muthonitax.co.ke',
    zohoLoginUrl: 'https://mail.zoho.com',
    zohoNotes: 'Cloudflare MX/SPF/DKIM live. Client signed into Zoho Mail iOS app & webmail.',
    emailProvider: 'zoho',
    emailUpchargeKes: 0,
  },
  {
    id: 'deal-5',
    clientName: 'Kevin Kiprop',
    businessName: 'Rift Valley Coffee Roasters',
    phone: '254798231445',
    tierId: 6,
    domainType: 'com',
    customDomainUpchargeKes: 0,
    stage: 'triage',
    depositCleared: false,
    assetsReceived: false,
    previewUrl: '',
    domainName: '',
    balanceCleared: false,
    paymentGateway: 'paystack',
    clockStartedAt: null,
    createdAt: '2026-12-03T11:45:00Z',
    renewalReminderDate: null,
    notes: 'Asked for automated M-Pesa checkout for 25 coffee SKUs. Card B sent.',
    emailProvider: 'zoho',
    emailUpchargeKes: 0,
  },
];
