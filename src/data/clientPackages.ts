export interface ClientPackageCardSpec {
  tierId: number;
  code: string;
  trackGroup: 'websites' | 'mpesa';
  categoryLabel: string;
  name: string;
  priceKes: number;
  deliverySummary: string;
  bestFor: string;
  offers: string[];
  clientRequirements: string[];
  clientFooterNote: string;
}

export const CLIENT_PACKAGES: ClientPackageCardSpec[] = [
  {
    tierId: 1,
    code: 'T1',
    trackGroup: 'websites',
    categoryLabel: 'Package 01 · Fast Business Website',
    name: 'Starter Landing',
    priceKes: 3000,
    deliverySummary: 'Ready in 2 Hours · KES 0/mo Base Hosting',
    bestFor: 'Solo professionals, freelancers & quick online presence',
    offers: [
      'Clean 1-page website with 4 focused sections',
      'Year 1 .co.ke domain name registration included',
      'KES 0/month Cloudflare static hosting & Strict SSL security',
      'Direct Click-to-WhatsApp CTA button for instant leads',
    ],
    clientRequirements: [
      'Business name & 2 preferred .co.ke domain choices',
      'Active WhatsApp number for incoming customer inquiries',
      'Short bio & 3–4 key service or product highlights',
      '2–4 clean photos (sent as WhatsApp Documents for sharp quality)',
    ],
    clientFooterNote: 'Zero monthly hosting fees · Only annual domain renewal applies once per year (~KES 1,500–1,700/yr)',
  },
  {
    tierId: 2,
    code: 'T2',
    trackGroup: 'websites',
    categoryLabel: 'Package 02 · Business Credibility Website',
    name: 'Pro Credibility',
    priceKes: 4000,
    deliverySummary: 'Ready in 4 Hours · KES 0/mo Hosting & Email',
    bestFor: 'Consultants, therapists, salons & service brands',
    offers: [
      'Full 6–8 section custom single-page website design',
      'Year 1 .co.ke or .com domain registration + KES 0/mo Cloudflare SSL hosting',
      '1 Branded Company Email via Zoho Mail (hello@yourbusiness.com · KES 0/mo)',
      'Working Contact / Booking inquiry form routed straight to your inbox',
      'WhatsApp link preview card & Google Search Console indexing',
    ],
    clientRequirements: [
      'Business name & preferred .co.ke or .com domain choices',
      'Desired email prefix (e.g. hello@) & contact details',
      'Service descriptions, prices & short company profile',
      'Logo (if available) & 5+ high-resolution photos (sent as WhatsApp Documents)',
    ],
    clientFooterNote: 'Zero monthly hosting or Zoho Mail fees · Only annual domain renewal applies once per year',
  },
  {
    tierId: 3,
    code: 'T3',
    trackGroup: 'websites',
    categoryLabel: 'Package 03 · Multi-Page Authority Website',
    name: 'Business Authority',
    priceKes: 6000,
    deliverySummary: 'Ready in 8 Hours · 4 Pages + Google Maps',
    bestFor: 'Clinics, law & accounting firms, schools & SMEs',
    offers: [
      'Up to 4 full website pages (Home, About, Services, Contact)',
      'Year 1 domain registration + KES 0/mo Cloudflare SSL hosting',
      'Up to 3 Branded Emails via Zoho Mail (hello@, bookings@, info@ · KES 0/mo)',
      'Custom website brand icon (Favicon) & local SEO structured data',
      'Complete Google Business Profile (Google Maps listing) setup',
    ],
    clientRequirements: [
      'Preferred domain name & 3 staff email prefixes',
      'High-resolution Logo file (PNG/SVG) for header & browser icon',
      'Text, services & prices for all 4 pages + 6+ high-res photos',
      'Physical pin location, opening hours & phone number for Google Maps',
    ],
    clientFooterNote: 'Zero monthly hosting or Zoho Mail fees · Includes local Google Maps visibility',
  },
  {
    tierId: 4,
    code: 'T4',
    trackGroup: 'websites',
    categoryLabel: 'Package 04 · WhatsApp E-Catalog',
    name: 'WhatsApp Mini-Shop',
    priceKes: 8000,
    deliverySummary: 'Ready in 14 Hours · 20-Product Cart to WhatsApp',
    bestFor: 'Boutiques, skincare shops, bakeries & retail vendors',
    offers: [
      'Interactive 20-product catalog with category tabs & live search',
      'Smart shopping bag sending itemized KES orders directly to WhatsApp',
      'M-Pesa Till / Paybill payment instructions at checkout (0% transaction fee)',
      'Full 4-page brand layout, 3 Zoho Mail inboxes & Google Maps setup',
      'Year 1 domain registration + KES 0/mo Cloudflare SSL hosting',
    ],
    clientRequirements: [
      'Preferred domain name, logo & 3 email prefixes',
      'Up to 20 products (Item Name, Category, KES Price & clear photo each)',
      'M-Pesa Till or Paybill number + Account Name for checkout display',
      'Delivery zones, flat delivery rates & Google Maps pin location',
    ],
    clientFooterNote: '0% per-order website fee · Orders land itemized on your WhatsApp',
  },
  {
    tierId: 5,
    code: 'T5',
    trackGroup: 'mpesa',
    categoryLabel: 'Package 05 · Automated M-Pesa Booking System',
    name: 'M-Pesa Paid Booking',
    priceKes: 12000,
    deliverySummary: 'Ready in 2 Days · Live M-Pesa STK Push',
    bestFor: 'Clinics, coaches, events, tutors & tour operators',
    offers: [
      'Multi-page website, 3 Branded Zoho Emails (KES 0/mo) & Google Maps',
      'Automated M-Pesa STK Push prompt on service or appointment checkout',
      'Cloud database automatically storing paid bookings & M-Pesa receipt codes',
      'Password-protected staff view for tracking confirmed paid bookings',
      'Year 1 domain + KES 0/mo Cloudflare Workers & database base tier',
    ],
    clientRequirements: [
      'Preferred domain name, logo, 3 email prefixes & Google Maps details',
      'List of bookable services, durations & deposit or full KES prices',
      'Direct M-Pesa settlement setup (Paystack Kenya KYC or active Safaricom Paybill/Till)',
      'All service text & high-resolution photos (sent as WhatsApp Documents)',
    ],
    clientFooterNote: 'Payments settle directly into your own bank or M-Pesa account · KES 0/mo base hosting',
  },
  {
    tierId: 6,
    code: 'T6',
    trackGroup: 'mpesa',
    categoryLabel: 'Package 06 · Full Online Store + Admin',
    name: 'M-Pesa Store + Admin',
    priceKes: 15000,
    deliverySummary: 'Ready in 3 Days · 30 Products + Self-Service Admin',
    bestFor: 'Retail brands automating M-Pesa & card sales 24/7',
    offers: [
      'Full e-commerce store (up to 30 products) with Cart, M-Pesa STK & Card checkout',
      'Automatic stock deduction verified immediately upon payment',
      'Mobile-friendly /admin dashboard to add products, edit prices & fulfill orders',
      '3 Branded Zoho Emails (KES 0/mo), Google Maps & Search Console indexing',
      'Year 1 domain + KES 0/mo Cloudflare base hosting & Strict SSL',
    ],
    clientRequirements: [
      'Preferred domain name, logo, 3 email prefixes & shipping fee rules',
      'Up to 30 products with name, category, stock quantity, KES price & photos',
      'Direct M-Pesa settlement setup (Paystack Kenya KYC or Safaricom Daraja credentials)',
      'Preferred /admin dashboard login email & password',
    ],
    clientFooterNote: 'Manage inventory & prices from your phone anytime · Zero monthly Shopify fees',
  },
  {
    tierId: 7,
    code: 'T7',
    trackGroup: 'mpesa',
    categoryLabel: 'Package 07 · Custom M-Pesa Portal',
    name: 'Custom M-Pesa Portal',
    priceKes: 18000,
    deliverySummary: 'Ready in 5 Days · Member Logins + Auto-Unlock',
    bestFor: 'Gyms, online courses, e-books, ticketing & member clubs',
    offers: [
      'Customer login accounts & personalized member dashboard',
      'Automatic access unlock after M-Pesa payment (courses, downloads, memberships, QR tickets)',
      'Full /admin console + exportable CSV sales & member reports',
      '5 Branded Zoho Emails (KES 0/mo), Google Maps & automated cloud backups',
      'Year 1 domain + KES 0/mo Cloudflare base hosting & Strict SSL',
    ],
    clientRequirements: [
      'Preferred domain name, logo & up to 5 staff email prefixes',
      'Portal access rules (membership tiers, course/download files, or ticket types + KES prices)',
      'Direct M-Pesa settlement setup (Paystack Kenya KYC or Safaricom Daraja credentials)',
      'Brand text, portal welcome message & high-res media (WhatsApp Documents)',
    ],
    clientFooterNote: 'Automated 24/7 member fulfillment on M-Pesa confirmation · KES 0/mo base hosting',
  },
];
