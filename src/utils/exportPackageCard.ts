import { jsPDF } from 'jspdf';
import { ClientPackageCardSpec } from '../data/clientPackages';
import { formatKes } from '../data/playbook';
import { AgencySettings } from '../types/playbook';

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export async function downloadPackageCardPng(
  pkg: ClientPackageCardSpec,
  settings: AgencySettings
): Promise<void> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed with fallback fonts
    }
  }

  const scale = 2;
  const width = 960;
  const padX = 52;
  const padY = 48;
  const contentW = width - padX * 2;
  const bulletIndent = 30;
  const lineH = 26;

  // Measure layout using a temporary context
  const measureCanvas = document.createElement('canvas');
  const mctx = measureCanvas.getContext('2d');
  if (!mctx) return;

  mctx.font = '500 18px "Plus Jakarta Sans", system-ui, sans-serif';
  const offerBlocks = pkg.offers.map((item) =>
    wrapLines(mctx, item, contentW - bulletIndent)
  );
  mctx.font = '400 17px "Plus Jakarta Sans", system-ui, sans-serif';
  const reqBlocks = pkg.clientRequirements.map((item) =>
    wrapLines(mctx, item, contentW - bulletIndent)
  );
  mctx.font = '500 15px "Plus Jakarta Sans", system-ui, sans-serif';
  const footerLines = wrapLines(mctx, pkg.clientFooterNote, contentW - 36);

  // Compute exact height dynamically
  const headerBlockH = 128;
  const offersTitleH = 38;
  const offersListH = offerBlocks.reduce(
    (sum, lines) => sum + lines.length * lineH + 10,
    0
  );
  const reqTitleH = 38;
  const reqListH = reqBlocks.reduce(
    (sum, lines) => sum + lines.length * lineH + 10,
    0
  );
  const footerBoxH = footerLines.length * 22 + 30;
  const bottomBarH = 56;
  const height =
    padY +
    headerBlockH +
    28 +
    offersTitleH +
    offersListH +
    24 +
    28 +
    reqTitleH +
    reqListH +
    26 +
    footerBoxH +
    bottomBarH +
    padY;

  const canvas = document.createElement('canvas');
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.scale(scale, scale);

  // Outer card Midnight Sapphire gradient background
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, '#0B102B');
  bgGrad.addColorStop(0.55, '#121A44');
  bgGrad.addColorStop(1, '#192256');
  drawRoundedRect(ctx, 0, 0, width, height, 24);
  ctx.fillStyle = bgGrad;
  ctx.fill();

  // Subtle gold top accent bar
  ctx.save();
  drawRoundedRect(ctx, 0, 0, width, height, 24);
  ctx.clip();
  ctx.fillStyle = '#FBBF24';
  ctx.fillRect(0, 0, width, 5);
  ctx.restore();

  // Subtle border
  drawRoundedRect(ctx, 1, 1, width - 2, height - 2, 23);
  ctx.strokeStyle = 'rgba(129, 140, 248, 0.28)';
  ctx.lineWidth = 2;
  ctx.stroke();

  let y = padY + 12;

  // Eyebrow
  ctx.fillStyle = '#FBBF24';
  ctx.font = '600 15px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(pkg.categoryLabel, padX, y);

  // Right price
  ctx.textAlign = 'right';
  ctx.fillStyle = '#FBBF24';
  ctx.font = '700 36px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillText(formatKes(pkg.priceKes), width - padX, y + 26);
  ctx.fillStyle = '#C7D2FE';
  ctx.font = '500 14px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('One-Time Build · Zero Monthly Fees', width - padX, y + 52);
  ctx.textAlign = 'left';

  // Package Title
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 36px "Fraunces", Georgia, serif';
  ctx.fillText(pkg.name, padX, y + 42);

  // Delivery & Best For subtitle (split onto two clean lines to never collide with price)
  ctx.fillStyle = '#E0E7FF';
  ctx.font = '500 15px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(pkg.deliverySummary, padX, y + 72);
  ctx.fillStyle = '#A5B4FC';
  ctx.font = '400 14px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`Best for: ${pkg.bestFor}`, padX, y + 96);

  y += headerBlockH;

  // Divider 1
  ctx.strokeStyle = 'rgba(129, 140, 248, 0.22)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padX, y);
  ctx.lineTo(width - padX, y);
  ctx.stroke();
  y += 32;

  // Section 1: What This Package Offers
  ctx.fillStyle = '#C7D2FE';
  ctx.font = '700 16px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('What This Package Offers', padX, y);
  y += 34;

  offerBlocks.forEach((lines) => {
    // Gold checkmark
    ctx.fillStyle = '#FBBF24';
    ctx.font = '700 18px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('✓', padX, y);

    ctx.fillStyle = '#F8FAFC';
    ctx.font = '500 18px "Plus Jakarta Sans", system-ui, sans-serif';
    lines.forEach((line, idx) => {
      ctx.fillText(line, padX + bulletIndent, y + idx * lineH);
    });
    y += lines.length * lineH + 10;
  });

  y += 14;

  // Divider 2
  ctx.strokeStyle = 'rgba(129, 140, 248, 0.22)';
  ctx.beginPath();
  ctx.moveTo(padX, y);
  ctx.lineTo(width - padX, y);
  ctx.stroke();
  y += 32;

  // Section 2: Information Required From You
  ctx.fillStyle = '#C7D2FE';
  ctx.font = '700 16px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Information Required From You to Start', padX, y);
  y += 34;

  reqBlocks.forEach((lines) => {
    // Teal arrow
    ctx.fillStyle = '#5EEAD4';
    ctx.font = '700 17px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('→', padX, y);

    ctx.fillStyle = '#E0E7FF';
    ctx.font = '400 17px "Plus Jakarta Sans", system-ui, sans-serif';
    lines.forEach((line, idx) => {
      ctx.fillText(line, padX + bulletIndent, y + idx * lineH);
    });
    y += lines.length * lineH + 10;
  });

  y += 16;

  // Clean Highlight Box
  drawRoundedRect(ctx, padX, y, contentW, footerBoxH, 12);
  ctx.fillStyle = 'rgba(251, 191, 36, 0.10)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.35)';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = '#FDE68A';
  ctx.font = '500 15px "Plus Jakarta Sans", system-ui, sans-serif';
  footerLines.forEach((line, idx) => {
    ctx.fillText(line, padX + 18, y + 25 + idx * 22);
  });

  y += footerBoxH + 34;

  // Clean Agency Footer
  ctx.fillStyle = '#FBBF24';
  ctx.font = '700 16px "Fraunces", Georgia, serif';
  ctx.fillText(settings.agencyName || 'Fifth Element', padX, y);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#C7D2FE';
  ctx.font = '500 14px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillText(
    `WhatsApp Inquiries: ${settings.agencyWhatsapp}`,
    width - padX,
    y
  );
  ctx.textAlign = 'left';

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/png', 1)
  );
  if (!blob) return;

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const slug = pkg.name.replace(/[^a-zA-Z0-9]+/g, '_');
  link.href = url;
  link.download = `${(settings.agencyName || 'Fifth_Element').replace(/\s+/g, '_')}_${pkg.code}_${slug}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function downloadPackageCardPdf(
  pkg: ClientPackageCardSpec,
  settings: AgencySettings
): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = 210;
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;

  // Midnight Sapphire Header Banner
  doc.setFillColor(11, 16, 43);
  doc.rect(0, 0, pageWidth, 44, 'F');
  doc.setFillColor(245, 158, 11);
  doc.rect(0, 44, pageWidth, 1.5, 'F');

  doc.setTextColor(251, 191, 36);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text(pkg.categoryLabel.toUpperCase(), margin, 14);

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text(pkg.name, margin, 25);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(224, 231, 255);
  doc.text(pkg.deliverySummary, margin, 34);

  // Price right-aligned
  doc.setTextColor(251, 191, 36);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text(formatKes(pkg.priceKes), pageWidth - margin, 24, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(199, 210, 254);
  doc.text('One-Time Build · Zero Monthly Fees', pageWidth - margin, 33, {
    align: 'right',
  });

  let y = 58;

  // Ideal For Summary
  doc.setFillColor(245, 246, 250);
  doc.setDrawColor(223, 227, 240);
  doc.roundedRect(margin, y, contentWidth, 16, 2, 2, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(59, 76, 202);
  doc.text('DESIGNED FOR:', margin + 4, y + 6.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(17, 22, 51);
  doc.text(pkg.bestFor, margin + 4, y + 12.5);
  y += 26;

  // Section 1: What This Package Offers
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(17, 22, 51);
  doc.text('1. What This Package Offers', margin, y);
  y += 7;

  pkg.offers.forEach((item) => {
    const lines = doc.splitTextToSize(`•  ${item}`, contentWidth - 4);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(42, 50, 86);
    doc.text(lines, margin + 2, y);
    y += lines.length * 5.2 + 2.5;
  });

  y += 8;

  // Section 2: Information Required From You
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(17, 22, 51);
  doc.text('2. Information Required From You to Start', margin, y);
  y += 7;

  pkg.clientRequirements.forEach((item, idx) => {
    const lines = doc.splitTextToSize(`${idx + 1}.  ${item}`, contentWidth - 4);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(42, 50, 86);
    doc.text(lines, margin + 2, y);
    y += lines.length * 5.2 + 2.5;
  });

  y += 10;

  // Client Highlight Callout
  const noteLines = doc.splitTextToSize(pkg.clientFooterNote, contentWidth - 10);
  const boxH = noteLines.length * 5 + 8;
  doc.setFillColor(255, 251, 235);
  doc.setDrawColor(253, 230, 138);
  doc.roundedRect(margin, y, contentWidth, boxH, 2, 2, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(120, 53, 15);
  doc.text(noteLines, margin + 5, y + 6.5);
  y += boxH + 14;

  // Footer Contact
  doc.setDrawColor(223, 227, 240);
  doc.line(margin, y, pageWidth - margin, y);
  y += 7;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(17, 22, 51);
  doc.text(settings.agencyName || 'Fifth Element', margin, y);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(67, 76, 112);
  doc.text(
    `Ready to start? Message us on WhatsApp: ${settings.agencyWhatsapp}`,
    margin,
    y + 5.5
  );

  const slug = pkg.name.replace(/[^a-zA-Z0-9]+/g, '_');
  doc.save(
    `${(settings.agencyName || 'Fifth_Element').replace(/\s+/g, '_')}_${pkg.code}_${slug}.pdf`
  );
}
