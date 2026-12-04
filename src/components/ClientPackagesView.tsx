import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  FileDown,
  ImageDown,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { CLIENT_PACKAGES, ClientPackageCardSpec } from '../data/clientPackages';
import { formatKes } from '../data/playbook';
import { AgencySettings } from '../types/playbook';
import {
  downloadPackageCardPdf,
  downloadPackageCardPng,
} from '../utils/exportPackageCard';
import { DemoScreenshotPreview } from './DemoScreenshotPreview';

interface ClientPackagesViewProps {
  settings: AgencySettings;
  onUpdateSettings: (next: AgencySettings) => void;
}

export const ClientPackagesView: React.FC<ClientPackagesViewProps> = ({
  settings,
  onUpdateSettings,
}) => {
  const [groupFilter, setGroupFilter] = useState<'all' | 'websites' | 'mpesa'>('all');
  const [downloadingPngId, setDownloadingPngId] = useState<number | null>(null);
  const [downloadingAll, setDownloadingAll] = useState(false);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const visiblePackages = useMemo(() => {
    if (groupFilter === 'all') return CLIENT_PACKAGES;
    return CLIENT_PACKAGES.filter((p) => p.trackGroup === groupFilter);
  }, [groupFilter]);

  const handleDownloadPng = async (pkg: ClientPackageCardSpec) => {
    setDownloadingPngId(pkg.tierId);
    try {
      await downloadPackageCardPng(pkg, settings);
    } finally {
      setDownloadingPngId(null);
    }
  };

  const handleDownloadAllPngs = async () => {
    if (downloadingAll) return;
    setDownloadingAll(true);
    try {
      for (const pkg of visiblePackages) {
        await downloadPackageCardPng(pkg, settings);
        await new Promise((r) => setTimeout(r, 300));
      }
    } finally {
      setDownloadingAll(false);
    }
  };

  const handleCopyClientText = async (pkg: ClientPackageCardSpec) => {
    const text = `✨ ${pkg.name.toUpperCase()} — ${formatKes(pkg.priceKes)}
${pkg.deliverySummary}
Best for: ${pkg.bestFor}

✅ What This Package Offers:
${pkg.offers.map((o) => `• ${o}`).join('\n')}

📋 Information Required From You to Start:
${pkg.clientRequirements.map((r, i) => `${i + 1}. ${r}`).join('\n')}

💡 ${pkg.clientFooterNote}
Reply on WhatsApp (${settings.agencyWhatsapp}) with your details to begin.`;

    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(pkg.tierId);
      setTimeout(() => {
        setCopiedId((cur) => (cur === pkg.tierId ? null : cur));
      }, 1800);
    } catch {
      // Clipboard fallback
    }
  };

  return (
    <div className="space-y-8">
      {/* Midnight Sapphire Hero Banner */}
      <section className="rounded-2xl border border-[#1E2759] bg-gradient-to-br from-[#0B102B] via-[#121A44] to-[#1D1E52] text-white p-7 sm:p-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2.5">
          <div className="text-xs font-medium text-amber-300">
            Client-Facing Package Cards · Zero Internal Agency Details
          </div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold tracking-tight text-white [text-wrap:balance]">
            Downloadable Client Package Brochures
          </h1>
          <p className="max-w-2xl text-sm text-indigo-100/85 leading-relaxed">
            Share clean, ready-to-send Midnight Sapphire cards showing exactly what each package includes and what details you need from the client—with no internal profit numbers, hourly yields, or agency cost notes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleDownloadAllPngs}
            disabled={downloadingAll}
            className="inline-flex items-center gap-2 rounded-lg bg-amber-400 px-5 py-2.5 text-sm font-semibold text-[#0B102B] hover:bg-amber-300 disabled:opacity-70 transition-colors whitespace-nowrap"
          >
            {downloadingAll ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Exporting {visiblePackages.length} Cards...
              </>
            ) : (
              <>
                <ImageDown className="h-4 w-4" />
                Download {groupFilter === 'all' ? 'All 7' : visiblePackages.length} Cards (PNG)
              </>
            )}
          </button>
        </div>
      </section>

      {/* Filter Ribbon */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-[#E6E9F5] p-1">
          <button
            type="button"
            onClick={() => setGroupFilter('all')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              groupFilter === 'all'
                ? 'bg-[#0D1333] text-amber-300 shadow-xs'
                : 'text-[#434C70] hover:bg-white/70 hover:text-[#0D1333]'
            }`}
          >
            All 7 Packages
          </button>
          <button
            type="button"
            onClick={() => setGroupFilter('websites')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              groupFilter === 'websites'
                ? 'bg-[#0D1333] text-amber-300 shadow-xs'
                : 'text-[#434C70] hover:bg-white/70 hover:text-[#0D1333]'
            }`}
          >
            Websites &amp; Catalogs (1–4)
          </button>
          <button
            type="button"
            onClick={() => setGroupFilter('mpesa')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              groupFilter === 'mpesa'
                ? 'bg-[#0D1333] text-amber-300 shadow-xs'
                : 'text-[#434C70] hover:bg-white/70 hover:text-[#0D1333]'
            }`}
          >
            Automated M-Pesa Systems (5–7)
          </button>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-[#525B80]">
          <Sparkles className="h-3.5 w-3.5 text-[#3B4CCA]" />
          <span>Export as high-resolution PNG image for WhatsApp or A4 PDF spec sheet</span>
        </div>
      </div>

      {/* Client-Facing Midnight Sapphire Cards Grid */}
      <div className="grid grid-cols-1 gap-7 xl:grid-cols-2 items-stretch">
        {visiblePackages.map((pkg) => (
          <article key={pkg.tierId} className="flex flex-col gap-3">
            {/* Pure Client-Facing Midnight Sapphire Card */}
            <div className="flex-1 rounded-2xl border border-[#1E2759] bg-gradient-to-b from-[#0B102B] via-[#121A44] to-[#192256] text-white overflow-hidden shadow-md flex flex-col justify-between">
              <div>
                <div className="h-1 w-full bg-amber-400" />
                <div className="p-6 sm:p-7 space-y-5">
                  {/* Card Header */}
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-indigo-400/20 pb-5">
                    <div className="space-y-1">
                      <div className="text-xs font-medium text-amber-300">
                        {pkg.categoryLabel}
                      </div>
                      <h2 className="font-editorial text-2xl sm:text-[1.75rem] font-semibold tracking-tight text-white">
                        {pkg.name}
                      </h2>
                      <p className="text-xs text-indigo-100/85">
                        {pkg.deliverySummary} · Best for: {pkg.bestFor}
                      </p>
                    </div>
                    <div className="text-left sm:text-right shrink-0">
                      <div className="font-mono tabular-nums text-2xl sm:text-[1.75rem] font-bold text-amber-300">
                        {formatKes(pkg.priceKes)}
                      </div>
                      <div className="text-[11px] font-medium text-indigo-200/85">
                        One-Time Build · Zero Monthly Fees
                      </div>
                    </div>
                  </div>

                  {/* Section 1: What This Package Offers */}
                  <div>
                    <h3 className="text-xs font-semibold tracking-wide text-indigo-200">
                      What This Package Offers
                    </h3>
                    <ul className="mt-3 space-y-2.5">
                      {pkg.offers.map((offer) => (
                        <li
                          key={offer}
                          className="flex items-start gap-2.5 text-sm text-indigo-50/95 leading-snug"
                        >
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                          <span>{offer}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Section 2: Information Required From You */}
                  <div className="border-t border-indigo-400/20 pt-5">
                    <h3 className="text-xs font-semibold tracking-wide text-indigo-200">
                      Information Required From You to Start
                    </h3>
                    <ul className="mt-3 space-y-2">
                      {pkg.clientRequirements.map((req) => (
                        <li
                          key={req}
                          className="flex items-start gap-2.5 text-xs sm:text-[13px] text-indigo-100/90 leading-relaxed"
                        >
                          <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-300" />
                          <span>{req}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Client Highlight + Branded Footer */}
              <div className="px-6 sm:px-7 pb-6 space-y-4">
                <div className="rounded-xl border border-amber-400/35 bg-amber-400/10 px-4 py-2.5 text-xs text-amber-100">
                  {pkg.clientFooterNote}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1">
                  <span className="font-editorial font-bold text-amber-300 text-sm">
                    {settings.agencyName}
                  </span>
                  <span className="font-mono text-indigo-200">
                    WhatsApp Inquiries: {settings.agencyWhatsapp}
                  </span>
                </div>
              </div>
            </div>

            {/* Download & Share Strip */}
            <div className="rounded-xl border border-[#DFE3F0] bg-white px-4 py-3 flex flex-wrap items-center justify-between gap-2.5">
              <span className="text-xs font-medium text-[#525B80]">
                {pkg.code} · {pkg.name}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopyClientText(pkg)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4DAEC] bg-[#F5F6FA] px-3 py-1.5 text-xs font-medium text-[#111633] hover:bg-[#EBEEF8] whitespace-nowrap"
                >
                  {copiedId === pkg.tierId ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-700" />
                      Copied Text
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-[#3B4CCA]" />
                      Copy Text
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => downloadPackageCardPdf(pkg, settings)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4DAEC] bg-white px-3 py-1.5 text-xs font-medium text-[#111633] hover:bg-[#F5F6FA] whitespace-nowrap"
                >
                  <FileDown className="h-3.5 w-3.5 text-[#3B4CCA]" />
                  Download PDF
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadPng(pkg)}
                  disabled={downloadingPngId === pkg.tierId}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D1333] px-3.5 py-1.5 text-xs font-semibold text-amber-300 hover:bg-[#192359] disabled:opacity-70 whitespace-nowrap"
                >
                  {downloadingPngId === pkg.tierId ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Rendering...
                    </>
                  ) : (
                    <>
                      <ImageDown className="h-3.5 w-3.5" />
                      Download Image (PNG)
                    </>
                  )}
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Live Demo Website Screenshot Showcase */}
      <DemoScreenshotPreview
        settings={settings}
        onUpdateSettings={onUpdateSettings}
        title="Live Portfolio Demo Showcase"
        subtitle="Automatically captures a fresh desktop or mobile screenshot of your Agency Settings Demo URL so you can preview or share sample work right alongside your package cards."
      />
    </div>
  );
};
