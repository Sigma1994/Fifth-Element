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
    ['Branded Company Emails', data.brandedEmails || 'Not included in Tier 1 (Zoho Mail $0/mo tier on T2+)'],
    ['Admin / Member Portal', data.adminOrPortalUrl || (data.tier.track === 'B' ? '/admin configured' : 'Static architecture (zero backend maintenance)')],
    ['Payment Gateway Setup', data.paymentGatewayLabel],
    ['SEO & Google Indexing', data.googleServicesStatus],
    ['Domain Renewal Alert', data.renewalDate ? `${data.renewalDate} (11-month reminder · ~KES 1,500–1,700/yr)` : '11 months from launch (~KES 1,500–1,700/yr)'],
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

  // Section 4: Official Full Payment Receipt (KES)
  y = ensureSpace(62, y);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(17, 22, 51);
  doc.text('3. Official Full Payment Receipt (KES)', margin, y);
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
