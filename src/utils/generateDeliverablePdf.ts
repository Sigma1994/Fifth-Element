import { jsPDF } from 'jspdf';
import { formatKes } from '../data/playbook';
import { TierSpec } from '../types/playbook';

export interface DeliverablePdfPayload {
  receiptNumber: string;
  issueDate: string;
  agencyName: string;
  agencyWhatsapp: string;
  pochiOrTill: string;
  clientName: string;
  businessName: string;
  clientPhone: string;
  tier: TierSpec;
  totalAgreedKes: number;
  depositAmountKes: number;
  depositMpesaRef: string;
  depositDate: string;
  balanceAmountKes: number;
  balanceMpesaRef: string;
  balanceDate: string;
  liveDomain: string;
  stagingUrl: string;
  brandedEmails: string;
  adminOrPortalUrl: string;
  paymentGatewayLabel: string;
  googleServicesStatus: string;
  renewalDate: string;
  systemNotes: string;
  emailGuideProvider: 'none' | 'zoho' | 'google_workspace' | 'gmail_routing';
  zohoAdminEmail: string;
  zohoLoginUrl: string;
  zohoCredentialNote: string;
  zohoDnsStatus: string;
}

export function generateDeliverablePdf(data: DeliverablePdfPayload): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;

  const ensureSpace = (neededMm: number, currentY: number): number => {
    if (currentY + neededMm <= pageHeight - 18) {
      return currentY;
    }
    doc.addPage();
    return 18;
  };

  // Header Banner (Midnight Sapphire #0B102B)
  doc.setFillColor(11, 16, 43);
  doc.rect(0, 0, pageWidth, 36, 'F');

  // Champagne Gold Bottom Trim
  doc.setFillColor(245, 158, 11);
  doc.rect(0, 36, pageWidth, 1.4, 'F');

  doc.setTextColor(251, 191, 36);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('OFFICIAL SYSTEM DELIVERABLE & FULL PAYMENT RECEIPT', margin, 11);

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text(data.agencyName || 'Fifth Element', margin, 21);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(199, 210, 254);
  doc.text(
    `WhatsApp & M-Pesa: ${data.agencyWhatsapp}  |  ${data.pochiOrTill}`,
    margin,
    29
  );

  // Right side Receipt Meta inside header
  doc.setTextColor(251, 191, 36);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text(`Ref: ${data.receiptNumber}`, pageWidth - margin, 14, { align: 'right' });

  const headerTotalPaid = data.depositAmountKes + data.balanceAmountKes;
  const headerRemaining = Math.max(0, data.totalAgreedKes - headerTotalPaid);
  const headerStatus =
    headerTotalPaid === 0
      ? 'Status: PENDING PAYMENT'
      : headerRemaining === 0
      ? 'Status: PAID IN FULL'
      : 'Status: PARTIAL PAYMENT';

  doc.setTextColor(224, 231, 255);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`Issued: ${data.issueDate}`, pageWidth - margin, 21, { align: 'right' });
  doc.text(headerStatus, pageWidth - margin, 28, { align: 'right' });

  let y = 46;

  // Section 1: Client & Package Summary Box
  doc.setFillColor(245, 246, 250);
  doc.setDrawColor(223, 227, 240);
  doc.roundedRect(margin, y, contentWidth, 30, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(59, 76, 202);
  doc.text('CLIENT & ENGAGEMENT SUMMARY', margin + 4, y + 6);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(17, 22, 51);
  doc.text(data.businessName || 'Client Business', margin + 4, y + 13);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(67, 76, 112);
  doc.text(`Contact: ${data.clientName || '—'}`, margin + 4, y + 19);
  doc.text(`WhatsApp: ${data.clientPhone || '—'}`, margin + 4, y + 25);

  const rightColX = margin + contentWidth / 2 + 4;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(17, 22, 51);
  doc.text(
    `Tier ${data.tier.id}: ${data.tier.name}`,
    rightColX,
    y + 13
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(67, 76, 112);
  doc.text(
    `Track ${data.tier.track}  ·  SLA: ${data.tier.deliveryLabel}`,
    rightColX,
    y + 19
  );
  doc.text(
    `Base Infrastructure: KES 0/month (Cloudflare)`,
    rightColX,
    y + 25
  );

  y += 38;

  // Section 2: Delivered System Architecture & Credentials
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(17, 22, 51);
  doc.text('1. Delivered System Architecture & Access Details', margin, y);
  y += 4;

  const specRows: [string, string][] = [
    ['Live Website URL', data.liveDomain ? `https://${data.liveDomain.replace(/^https?:\/\//, '')} (Strict SSL Active)` : 'Custom domain pending DNS propagation'],
    ['Cloudflare Preview URL', data.stagingUrl ? `https://${data.stagingUrl.replace(/^https?:\/\//, '')}` : 'Deployed on Cloudflare Workers/Pages'],
    ['Technology Stack', data.tier.stackSummary],
    ['Branded Company Emails', data.brandedEmails || 'Not included in Tier 1 (Zoho Mail KES 0/mo on T2+)'],
    ['Admin / Member Portal', data.adminOrPortalUrl || (data.tier.track === 'B' ? '/admin configured' : 'Static architecture (zero backend maintenance)')],
    ['Payment Gateway Setup', data.paymentGatewayLabel],
    ['SEO & Google Indexing', data.googleServicesStatus],
    ['Domain Renewal Alert', data.renewalDate ? `${data.renewalDate} (11-month reminder · ~KES 1,500-1,700/yr)` : '11 months from launch (~KES 1,500-1,700/yr)'],
  ];

  doc.setDrawColor(223, 227, 240);
  specRows.forEach(([label, value], idx) => {
    y = ensureSpace(10, y);
    const rowHeight = 8.5;
    if (idx % 2 === 0) {
      doc.setFillColor(249, 250, 253);
    } else {
      doc.setFillColor(255, 255, 255);
    }
    doc.rect(margin, y, contentWidth, rowHeight, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(59, 76, 202);
    doc.text(label, margin + 3, y + 5.7);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(17, 22, 51);
    const clipped = doc.splitTextToSize(value, contentWidth - 56);
    doc.text(clipped[0] || '', margin + 52, y + 5.7);

    y += rowHeight;
  });

  y += 8;

  // Section 3: Scope & Deliverables Included
  y = ensureSpace(40, y);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(17, 22, 51);
  doc.text('2. System Features & Deliverables Completed', margin, y);
  y += 6;

  data.tier.features.forEach((feat) => {
    const lines = doc.splitTextToSize(`•  ${feat}`, contentWidth - 4);
    y = ensureSpace(lines.length * 5 + 2, y);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(42, 50, 86);
    doc.text(lines, margin + 2, y);
    y += lines.length * 4.8 + 1.5;
  });

  if (data.systemNotes.trim()) {
    y += 2;
    const noteLines = doc.splitTextToSize(
      `Handover & Configuration Notes: ${data.systemNotes.trim()}`,
      contentWidth - 8
    );
    const boxH = noteLines.length * 4.6 + 6;
    y = ensureSpace(boxH + 4, y);
    doc.setFillColor(255, 251, 235);
    doc.setDrawColor(253, 230, 138);
    doc.roundedRect(margin, y, contentWidth, boxH, 1.5, 1.5, 'FD');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(120, 53, 15);
    doc.text(noteLines, margin + 4, y + 5);
    y += boxH + 4;
  } else {
    y += 4;
  }

  // Section 4 (Optional): Branded Email Client Setup & Usage Guide
  const hasEmailGuide = data.emailGuideProvider !== 'none';
  const receiptSectionNum = hasEmailGuide ? 4 : 3;

  if (hasEmailGuide) {
    y = ensureSpace(74, y);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(17, 22, 51);

    const sectionTitle =
      data.emailGuideProvider === 'google_workspace'
        ? '3. Google Workspace (Gmail) Access & Billing Guide'
        : data.emailGuideProvider === 'gmail_routing'
        ? '3. Branded Email -> Gmail Routing Guide (KES 0/Month)'
        : '3. Zoho Mail Client Access & Usage Guide (KES 0/Month)';
    doc.text(sectionTitle, margin, y);
    y += 4.5;

    const emailMetaRows: [string, string][] =
      data.emailGuideProvider === 'google_workspace'
        ? [
            ['Workspace Email(s)', data.brandedEmails || 'hello@yourdomain.co.ke'],
            ['Google Admin Login', data.zohoAdminEmail || 'Same as primary Workspace inbox'],
            ['Gmail Login URL', `${data.zohoLoginUrl || 'https://mail.google.com'} (Workspace Admin: admin.google.com)`],
            ['Mobile App', 'Gmail App (Google Play / Apple App Store)'],
            ['Password & Login', data.zohoCredentialNote || 'Initial password sent via WhatsApp - change on first login'],
            ['Billing & DNS Health', data.zohoDnsStatus || 'Client-billed Google Workspace (~$6-$7/user/mo) · MX, SPF & DKIM active'],
          ]
        : data.emailGuideProvider === 'gmail_routing'
        ? [
            ['Branded Alias(es)', data.brandedEmails || 'hello@yourdomain.co.ke'],
            ['Target Gmail Inbox', data.zohoAdminEmail || 'Client personal @gmail.com'],
            ['Inbox Login URL', `${data.zohoLoginUrl || 'https://mail.google.com'} (Use regular Gmail)`],
            ['Mobile App (Free)', 'Gmail App on Android / iOS'],
            ['Access Rule', data.zohoCredentialNote || 'Incoming mail forwards automatically to your Gmail'],
            ['Plan & DNS Health', data.zohoDnsStatus || 'Cloudflare Email Routing (KES 0/mo) · MX, SPF & DKIM active'],
          ]
        : [
            ['Branded Email(s)', data.brandedEmails || 'hello@yourdomain.co.ke'],
            ['Super Admin Login', data.zohoAdminEmail || 'Same as primary branded inbox'],
            ['Webmail Login URL', `${data.zohoLoginUrl || 'https://mail.zoho.com'} (Bookmark for PC/Browser)`],
            ['Mobile App (Free)', 'Download "Zoho Mail" on Google Play or Apple App Store'],
            ['Password & Login', data.zohoCredentialNote || 'Sent via WhatsApp - change on first login'],
            ['Plan & DNS Health', data.zohoDnsStatus || 'Zoho Forever Free (KES 0/mo) · MX, SPF & DKIM active'],
          ];

    doc.setDrawColor(223, 227, 240);
    emailMetaRows.forEach(([label, val], idx) => {
      y = ensureSpace(9, y);
      const rowH = 8;
      if (idx % 2 === 0) {
        doc.setFillColor(238, 240, 250);
      } else {
        doc.setFillColor(255, 255, 255);
      }
      doc.rect(margin, y, contentWidth, rowH, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.2);
      doc.setTextColor(59, 76, 202);
      doc.text(label, margin + 3, y + 5.4);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.2);
      doc.setTextColor(17, 22, 51);
      const line = doc.splitTextToSize(val, contentWidth - 48);
      doc.text(line[0] || '', margin + 45, y + 5.4);
      y += rowH;
    });

    y += 4.5;

    const guideSteps =
      data.emailGuideProvider === 'google_workspace'
        ? [
            `1. First Sign-In & 2-Step Security: Open ${data.zohoLoginUrl || 'https://mail.google.com'} or the Gmail app. Sign in with your branded email and initial password, then change your password and enable 2-Step Verification.`,
            '2. Client Billing Responsibility (Important): Your Google Workspace subscription (~USD $6-$7/user/month) is billed directly by Google to your own payment method at admin.google.com -> Billing. Keeping a valid card on file prevents inbox suspension.',
            '3. Team Management & Signatures: Add or suspend staff mailboxes inside admin.google.com -> Directory -> Users. Set your company signature in Gmail Settings -> See all settings.',
            '4. DNS Protection: Do not alter or delete your Cloudflare MX, SPF, or DKIM DNS records, as these keep your emails out of customer Spam folders.',
          ]
        : data.emailGuideProvider === 'gmail_routing'
        ? [
            `1. Checking Mail in Gmail: All emails sent to your branded address(es) forward straight into your Gmail inbox (${data.zohoAdminEmail || 'your @gmail.com'}). Check ${data.zohoLoginUrl || 'https://mail.google.com'} or the Gmail app as normal.`,
            '2. Cost Rule (KES 0/Month): Cloudflare Email Routing carries zero monthly fees for receiving mail at your custom domain.',
            '3. Replying From Your Branded Address: By default, replies come from your @gmail.com address unless "Send mail as" SMTP is configured in Gmail Settings -> Accounts and Import.',
            '4. DNS Protection: Leave Cloudflare Email Routing MX and TXT records unchanged so incoming inquiries always arrive without delay.',
          ]
        : [
            `1. First Sign-In & Password Change: Open ${data.zohoLoginUrl || 'https://mail.zoho.com'} or the Zoho Mail app. Sign in with your new branded email address and initial password, then immediately open Profile -> My Account -> Security -> Change Password and enable 2FA.`,
            '2. Free Plan Access Rule (Important): Zoho Forever Free (KES 0/month, 5GB per inbox) works via Webmail and the official Zoho Mail Mobile App. External IMAP/POP apps like Outlook require a paid Zoho upgrade, so use Webmail or the Zoho Mail app.',
            '3. Website Leads & Signatures: Inquiries from your website form deliver directly to your Zoho inbox. Add your business signature under Zoho Settings -> Signatures and always reply from Zoho so clients see your official domain.',
            '4. Admin & DNS Protection: Manage team passwords at mailadmin.zoho.com. Do not edit or delete your Cloudflare MX, SPF, or DKIM DNS records, as these keep your outgoing emails out of customer Spam folders.',
          ];

    guideSteps.forEach((stepText) => {
      const wrapped = doc.splitTextToSize(stepText, contentWidth - 6);
      const boxStepH = wrapped.length * 4.2 + 2;
      y = ensureSpace(boxStepH + 1, y);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.2);
      doc.setTextColor(42, 50, 86);
      doc.text(wrapped, margin + 2, y);
      y += boxStepH;
    });

    y += 5;
  }

  // Section 5: Official Full Payment Receipt (KES)
  y = ensureSpace(62, y);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(17, 22, 51);
  doc.text(`${receiptSectionNum}. Official Full Payment Receipt (KES)`, margin, y);
  y += 4;

  // Table header
  doc.setFillColor(11, 16, 43);
  doc.rect(margin, y, contentWidth, 8.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(251, 191, 36);
  doc.text('Payment Milestone', margin + 3, y + 5.7);
  doc.text('M-Pesa Code / Channel', margin + 74, y + 5.7);
  doc.text('Date', margin + 128, y + 5.7);
  doc.text('Amount', pageWidth - margin - 3, y + 5.7, { align: 'right' });
  y += 8.5;

  const paymentRows: [string, string, string, string][] = [
    [
      `50% Upfront Deposit (Tier ${data.tier.id})`,
      data.depositMpesaRef || 'Verified via M-Pesa',
      data.depositDate || data.issueDate,
      formatKes(data.depositAmountKes),
    ],
    [
      '50% Final Balance on Preview',
      data.balanceMpesaRef || 'Verified via M-Pesa',
      data.balanceDate || data.issueDate,
      formatKes(data.balanceAmountKes),
    ],
  ];

  doc.setDrawColor(223, 227, 240);
  paymentRows.forEach(([milestone, ref, date, amount]) => {
    doc.setFillColor(255, 255, 255);
    doc.rect(margin, y, contentWidth, 9, 'FD');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(17, 22, 51);
    doc.text(milestone, margin + 3, y + 6);
    doc.setTextColor(67, 76, 112);
    doc.text(ref, margin + 74, y + 6);
    doc.text(date, margin + 128, y + 6);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(17, 22, 51);
    doc.text(amount, pageWidth - margin - 3, y + 6, { align: 'right' });
    y += 9;
  });

  // Total Paid Row
  const totalPaid = data.depositAmountKes + data.balanceAmountKes;
  const remaining = Math.max(0, data.totalAgreedKes - totalPaid);

  doc.setFillColor(236, 253, 245);
  doc.setDrawColor(167, 243, 208);
  doc.rect(margin, y, contentWidth, 10.5, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(6, 95, 70);
  doc.text(
    remaining === 0
      ? `TOTAL PAID IN FULL  (Balance Due: KES 0)`
      : `TOTAL PAID TO DATE  (Remaining Balance: ${formatKes(remaining)})`,
    margin + 3,
    y + 6.8
  );
  doc.text(formatKes(totalPaid), pageWidth - margin - 3, y + 6.8, {
    align: 'right',
  });
  y += 16;

  // Section 5: Sign-off & Ongoing Care
  y = ensureSpace(24, y);
  doc.setDrawColor(223, 227, 240);
  doc.line(margin, y, pageWidth - margin, y);
  y += 6;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(17, 22, 51);
  doc.text(
    `Authorized Handover — ${data.agencyName}  |  ${data.pochiOrTill}`,
    margin,
    y
  );
  y += 4.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(91, 100, 137);
  doc.text(
    `Thank you for building with ${data.agencyName}. Your Cloudflare base hosting remains KES 0/month; only annual domain renewal applies (~KES 1,500–1,700/yr). For support, message WhatsApp ${data.agencyWhatsapp}.`,
    margin,
    y,
    { maxWidth: contentWidth }
  );

  const safeSlug = (data.businessName || data.clientName || 'Client')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
  doc.save(`${data.agencyName.replace(/\s+/g, '_')}_Deliverable_${safeSlug}.pdf`);
}
