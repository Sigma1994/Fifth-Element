import React, { useEffect, useState } from 'react';
import {
  ExternalLink,
  Globe,
  ImageDown,
  Loader2,
  Monitor,
  RefreshCw,
  Smartphone,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import { AgencySettings } from '../types/playbook';

interface DemoScreenshotPreviewProps {
  settings: AgencySettings;
  onUpdateSettings?: (next: AgencySettings) => void;
  title?: string;
  subtitle?: string;
  compact?: boolean;
}

interface CachedSnapshot {
  imageUrl: string;
  pageTitle?: string;
  pageDescription?: string;
  cachedAt: number;
}

const SNAP_CACHE_TTL_MS = 1000 * 60 * 60 * 24;

export function normalizeDemoHref(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return 'https://tulivu-wellness-demo.netlify.app/';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function buildThumFallbackUrl(
  targetUrl: string,
  viewport: 'desktop' | 'mobile'
): string {
  if (viewport === 'mobile') {
    return `https://image.thum.io/get/width/420/crop/820/noanimate/${targetUrl}`;
  }
  return `https://image.thum.io/get/width/1280/crop/800/noanimate/${targetUrl}`;
}

export const DemoScreenshotPreview: React.FC<DemoScreenshotPreviewProps> = ({
  settings,
  onUpdateSettings,
  title = 'Live Demo Website Snapshot',
  subtitle = 'Automatically rendered from your Agency Settings Demo URL via screenshot API — any URL change updates this live preview.',
  compact = false,
}) => {
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [debouncedUrl, setDebouncedUrl] = useState<string>(() =>
    normalizeDemoHref(settings.demoUrl)
  );
  const [draftUrl, setDraftUrl] = useState<string>(settings.demoUrl);
  const [forceRefreshNonce, setForceRefreshNonce] = useState<number>(0);

  const [snapshotUrl, setSnapshotUrl] = useState<string>('');
  const [siteTitle, setSiteTitle] = useState<string>('');
  const [siteDesc, setSiteDesc] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [downloading, setDownloading] = useState<boolean>(false);
  const [downloadNote, setDownloadNote] = useState<string>('');
  const [usedFallback, setUsedFallback] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<boolean>(false);

  useEffect(() => {
    setDraftUrl(settings.demoUrl);
    const timer = setTimeout(() => {
      setDebouncedUrl(normalizeDemoHref(settings.demoUrl));
    }, 600);
    return () => clearTimeout(timer);
  }, [settings.demoUrl]);

  useEffect(() => {
    let cancelled = false;
    const cacheKey = `fifthelement_snap_v1_${viewport}_${debouncedUrl}`;

    const fetchSnapshot = async () => {
      setLoading(true);
      setLoadError(false);
      setUsedFallback(false);

      if (forceRefreshNonce === 0) {
        try {
          const cachedRaw = localStorage.getItem(cacheKey);
          if (cachedRaw) {
            const cached: CachedSnapshot = JSON.parse(cachedRaw);
            if (
              cached.imageUrl &&
              Date.now() - cached.cachedAt < SNAP_CACHE_TTL_MS
            ) {
              if (!cancelled) {
                setSnapshotUrl(cached.imageUrl);
                setSiteTitle(cached.pageTitle || '');
                setSiteDesc(cached.pageDescription || '');
              }
              return;
            }
          }
        } catch {
          // Ignore storage errors
        }
      }

      const params = new URLSearchParams({
        url: debouncedUrl,
        screenshot: 'true',
      });
      if (viewport === 'desktop') {
        params.set('viewport.width', '1280');
        params.set('viewport.height', '800');
      } else {
        params.set('viewport.width', '390');
        params.set('viewport.height', '844');
        params.set('viewport.isMobile', 'true');
      }
      if (forceRefreshNonce > 0) {
        params.set('force', 'true');
      }

      try {
        const res = await fetch(`https://api.microlink.io/?${params.toString()}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        const imgUrl: string | undefined = json?.data?.screenshot?.url;
        if (!imgUrl) throw new Error('Missing screenshot URL');

        const pageTitle: string = json?.data?.title || '';
        const pageDescription: string = json?.data?.description || '';

        try {
          localStorage.setItem(
            cacheKey,
            JSON.stringify({
              imageUrl: imgUrl,
              pageTitle,
              pageDescription,
              cachedAt: Date.now(),
            } satisfies CachedSnapshot)
          );
        } catch {
          // Ignore quota errors
        }

        if (!cancelled) {
          setSnapshotUrl(imgUrl);
          setSiteTitle(pageTitle);
          setSiteDesc(pageDescription);
        }
      } catch {
        if (!cancelled) {
          setUsedFallback(true);
          setSnapshotUrl(buildThumFallbackUrl(debouncedUrl, viewport));
        }
      }
    };

    fetchSnapshot();
    return () => {
      cancelled = true;
    };
  }, [debouncedUrl, viewport, forceRefreshNonce]);

  const handleApplyUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draftUrl.trim() || 'tulivu-wellness-demo.netlify.app';
    if (onUpdateSettings) {
      onUpdateSettings({ ...settings, demoUrl: cleaned });
    }
    setDebouncedUrl(normalizeDemoHref(cleaned));
  };

  const handleRefresh = () => {
    setLoadError(false);
    setDownloadNote('');
    setForceRefreshNonce((n) => n + 1);
  };

  const handleDownloadScreenshot = async () => {
    if (downloading || loadError) return;
    setDownloading(true);
    setDownloadNote('');

    const embedParams = new URLSearchParams({
      url: debouncedUrl,
      screenshot: 'true',
      meta: 'false',
      embed: 'screenshot.url',
    });
    if (viewport === 'desktop') {
      embedParams.set('viewport.width', '1280');
      embedParams.set('viewport.height', '800');
    } else {
      embedParams.set('viewport.width', '390');
      embedParams.set('viewport.height', '844');
      embedParams.set('viewport.isMobile', 'true');
    }

    const candidates = usedFallback
      ? [buildThumFallbackUrl(debouncedUrl, viewport)]
      : [
          `https://api.microlink.io/?${embedParams.toString()}`,
          buildThumFallbackUrl(debouncedUrl, viewport),
        ];

    let downloadedBlob: Blob | null = null;
    for (const candidateUrl of candidates) {
      try {
        const res = await fetch(candidateUrl);
        if (res.ok) {
          const blob = await res.blob();
          if (blob.size > 0) {
            downloadedBlob = blob;
            break;
          }
        }
      } catch {
        // Try next candidate
      }
    }

    if (downloadedBlob) {
      const objectUrl = URL.createObjectURL(downloadedBlob);
      const link = document.createElement('a');
      const hostSlug = debouncedUrl
        .replace(/^https?:\/\//i, '')
        .replace(/[^a-zA-Z0-9.-]+/g, '_')
        .replace(/^_|_$/g, '');
      const agencySlug = (settings.agencyName || 'Fifth_Element').replace(/\s+/g, '_');
      link.href = objectUrl;
      link.download = `${agencySlug}_Demo_${hostSlug || 'site'}_${viewport}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
    } else {
      setDownloadNote('Could not download snapshot right now. Try Refresh Snapshot.');
    }

    setDownloading(false);
  };

  return (
    <section className="rounded-2xl border border-[#DFE3F0] bg-white overflow-hidden">
      {/* Header Bar */}
      <div className="border-b border-[#EBEEF6] bg-[#F9FAFD] px-6 py-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#3B4CCA]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Automatic Live Demo Preview · Synced With Agency Settings</span>
          </div>
          <h2 className="font-editorial text-xl font-semibold text-[#111633]">
            {title}
          </h2>
          {!compact && (
            <p className="text-xs text-[#525B80] max-w-2xl leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* Desktop / Mobile Toggle */}
          <div className="inline-flex items-center rounded-lg bg-[#E6E9F5] p-1">
            <button
              type="button"
              onClick={() => setViewport('desktop')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                viewport === 'desktop'
                  ? 'bg-[#0D1333] text-amber-300 shadow-xs'
                  : 'text-[#525B80] hover:text-[#0D1333]'
              }`}
            >
              <Monitor className="h-3.5 w-3.5" />
              Desktop
            </button>
            <button
              type="button"
              onClick={() => setViewport('mobile')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                viewport === 'mobile'
                  ? 'bg-[#0D1333] text-amber-300 shadow-xs'
                  : 'text-[#525B80] hover:text-[#0D1333]'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" />
              Mobile
            </button>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4DAEC] bg-white px-3 py-2 text-xs font-semibold text-[#111633] hover:bg-[#F5F6FA] whitespace-nowrap"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-[#3B4CCA] ${loading ? 'animate-spin' : ''}`} />
            Refresh Snapshot
          </button>

          <button
            type="button"
            onClick={handleDownloadScreenshot}
            disabled={downloading || loading || loadError}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D1333] px-3.5 py-2 text-xs font-semibold text-amber-300 hover:bg-[#192359] disabled:opacity-60 whitespace-nowrap"
          >
            {downloading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Downloading...
              </>
            ) : (
              <>
                <ImageDown className="h-3.5 w-3.5" />
                Download PNG
              </>
            )}
          </button>

          <a
            href={debouncedUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4DAEC] bg-white px-3 py-2 text-xs font-semibold text-[#111633] hover:bg-[#F5F6FA] whitespace-nowrap"
          >
            <ExternalLink className="h-3.5 w-3.5 text-[#3B4CCA]" />
            Open Live Site
          </a>
        </div>
      </div>

      {downloadNote && (
        <div className="border-b border-amber-200 bg-amber-50 px-6 py-2 text-xs font-medium text-amber-900">
          {downloadNote}
        </div>
      )}

      {/* Inline Demo URL Switcher (updates Agency Settings directly) */}
      {onUpdateSettings && (
        <form
          onSubmit={handleApplyUrl}
          className="border-b border-[#EBEEF6] bg-white px-6 py-3.5 flex flex-col gap-2.5 sm:flex-row sm:items-center"
        >
          <label
            htmlFor="demo-url-quick-input"
            className="text-xs font-semibold text-[#2A3256] whitespace-nowrap flex items-center gap-1.5"
          >
            <Globe className="h-3.5 w-3.5 text-[#3B4CCA]" />
            Demo Website URL:
          </label>
          <input
            id="demo-url-quick-input"
            type="text"
            value={draftUrl}
            onChange={(e) => setDraftUrl(e.target.value)}
            placeholder="https://tulivu-wellness-demo.netlify.app/"
            className="flex-1 rounded-lg border border-[#D4DAEC] bg-[#F5F6FA] px-3 py-1.5 font-mono text-xs text-[#111633] focus:border-[#3B4CCA] focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-lg border border-[#3B4CCA] bg-[#EEF0FA] px-3.5 py-1.5 text-xs font-semibold text-[#0D1333] hover:bg-[#DFE3F8] whitespace-nowrap"
          >
            Update Demo Snapshot
          </button>
        </form>
      )}

      {/* Browser / Mobile Frame Stage */}
      <div className="bg-[#0B102B] p-5 sm:p-8 flex flex-col items-center justify-center gap-4">
        <div
          className={`w-full transition-all duration-300 rounded-xl border border-indigo-400/25 bg-[#121A44] overflow-hidden shadow-2xl ${
            viewport === 'mobile' ? 'max-w-[360px]' : 'max-w-5xl'
          }`}
        >
          {/* Mock Browser Address Chrome */}
          <div className="flex items-center justify-between gap-3 bg-[#090D24] px-4 py-2.5 border-b border-indigo-400/20">
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-300/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
            </div>
            <div className="flex-1 truncate rounded-md border border-indigo-400/20 bg-[#141D4B] px-3 py-1 text-center font-mono text-[11px] text-indigo-100">
              {debouncedUrl}
            </div>
            <a
              href={debouncedUrl}
              target="_blank"
              rel="noreferrer"
              className="text-[11px] font-medium text-amber-300 hover:text-amber-200 whitespace-nowrap shrink-0"
            >
              Visit Site
            </a>
          </div>

          {/* Preview Viewport (Pure Screenshot Image — zero iframe blocking) */}
          <div
            className={`relative w-full bg-[#0E1538] ${
              viewport === 'mobile'
                ? 'aspect-[390/700]'
                : compact
                ? 'aspect-[16/9]'
                : 'aspect-[16/10]'
            }`}
          >
            {loading && !loadError && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center bg-[#0E1538] z-10">
                <RefreshCw className="h-6 w-6 animate-spin text-amber-300" />
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-white">
                    Capturing live {viewport} snapshot...
                  </div>
                  <div className="font-mono text-[11px] text-indigo-200/75">
                    {debouncedUrl}
                  </div>
                </div>
              </div>
            )}

            {loadError ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center bg-[#0E1538]">
                <AlertCircle className="h-7 w-7 text-amber-300" />
                <div className="space-y-1 max-w-md">
                  <div className="text-sm font-semibold text-white">
                    Could not capture screenshot right now
                  </div>
                  <p className="text-xs text-indigo-200/80 leading-relaxed">
                    Verify the demo URL is publicly reachable or click Open Live Site to view it in a new browser tab.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleRefresh}
                    className="rounded-lg border border-indigo-400/35 bg-indigo-950/70 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-900"
                  >
                    Retry Snapshot
                  </button>
                  <a
                    href={debouncedUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-lg bg-amber-400 px-3.5 py-2 text-xs font-semibold text-[#0B102B] hover:bg-amber-300"
                  >
                    Open Live Site
                  </a>
                </div>
              </div>
            ) : snapshotUrl ? (
              <img
                key={snapshotUrl}
                src={snapshotUrl}
                alt={`Live website preview of ${debouncedUrl}`}
                onLoad={() => {
                  setLoading(false);
                  setLoadError(false);
                }}
                onError={() => {
                  if (!usedFallback) {
                    setUsedFallback(true);
                    setSnapshotUrl(buildThumFallbackUrl(debouncedUrl, viewport));
                  } else {
                    setLoading(false);
                    setLoadError(true);
                  }
                }}
                className="h-full w-full object-cover object-top"
              />
            ) : null}
          </div>
        </div>

        {(siteTitle || siteDesc) && !loadError && (
          <div className="w-full max-w-5xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-indigo-200/85 px-1">
            <div>
              {siteTitle && (
                <span className="font-semibold text-white">{siteTitle}</span>
              )}
              {siteDesc && (
                <span className="text-indigo-200/75"> — {siteDesc}</span>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
