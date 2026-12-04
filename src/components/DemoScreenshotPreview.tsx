import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ExternalLink,
  Globe,
  ImageDown,
  Loader2,
  Monitor,
  MousePointerClick,
  Plus,
  RefreshCw,
  Smartphone,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { AgencySettings } from '../types/playbook';

interface DemoScreenshotPreviewProps {
  settings: AgencySettings;
  onUpdateSettings?: (next: AgencySettings) => void;
  title?: string;
  subtitle?: string;
  compact?: boolean;
}

interface SavedDemoSite {
  url: string;
  label: string;
}

const SAVED_DEMOS_KEY = 'fifthelement_saved_demos_v1';

export function normalizeDemoHref(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return 'https://tulivu-wellness-demo.netlify.app/';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function getHostnameLabel(fullUrl: string): string {
  try {
    return new URL(fullUrl).hostname.replace(/^www\./i, '');
  } catch {
    return fullUrl;
  }
}

export const DemoScreenshotPreview: React.FC<DemoScreenshotPreviewProps> = ({
  settings,
  onUpdateSettings,
  title = 'Live Demo Website Preview & Interactive Showcase',
  subtitle = 'Add any demo website URL, switch between saved sample sites, capture downloadable PNG screenshots, or browse interactively right inside the preview frame.',
  compact = false,
}) => {
  const [savedDemos, setSavedDemos] = useState<SavedDemoSite[]>(() => {
    const initialHref = normalizeDemoHref(settings.demoUrl);
    const defaults: SavedDemoSite[] = [
      { url: initialHref, label: getHostnameLabel(initialHref) },
    ];
    try {
      const raw = localStorage.getItem(SAVED_DEMOS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Fallback to default
    }
    return defaults;
  });

  const [renderMode, setRenderMode] = useState<'screenshot' | 'interactive'>('screenshot');
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [activeUrl, setActiveUrl] = useState<string>(() =>
    normalizeDemoHref(settings.demoUrl)
  );
  const [newUrlInput, setNewUrlInput] = useState<string>('');
  const [refreshNonce, setRefreshNonce] = useState<number>(0);

  const [siteTitle, setSiteTitle] = useState<string>('');
  const [siteDesc, setSiteDesc] = useState<string>('');
  const [framePath, setFramePath] = useState<string>('');
  const [checkingMeta, setCheckingMeta] = useState<boolean>(false);
  const [metaError, setMetaError] = useState<string>('');

  const [imgLoading, setImgLoading] = useState<boolean>(true);
  const [imgError, setImgError] = useState<boolean>(false);
  const [downloading, setDownloading] = useState<boolean>(false);
  const [downloadNote, setDownloadNote] = useState<string>('');
  const [addingUrl, setAddingUrl] = useState<boolean>(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_DEMOS_KEY, JSON.stringify(savedDemos));
    } catch {
      // Storage fallback
    }
  }, [savedDemos]);

  // Sync if Agency Settings demoUrl is changed from elsewhere
  useEffect(() => {
    const normalized = normalizeDemoHref(settings.demoUrl);
    const timer = setTimeout(() => {
      setActiveUrl(normalized);
    }, 500);
    return () => clearTimeout(timer);
  }, [settings.demoUrl]);

  // Fetch metadata & interactive proxy path whenever activeUrl changes
  useEffect(() => {
    let cancelled = false;
    const loadMeta = async () => {
      setCheckingMeta(true);
      setMetaError('');
      setImgLoading(true);
      setImgError(false);

      try {
        const res = await fetch(
          `/api/demo-meta?url=${encodeURIComponent(activeUrl)}`
        );
        const data = await res.json();
        if (cancelled) return;

        if (!res.ok || !data?.framePath) {
          setMetaError(data?.error || 'Could not verify this URL.');
          setFramePath('');
        } else {
          setSiteTitle(data.title || '');
          setSiteDesc(data.description || '');
          setFramePath(data.framePath);

          const resolvedHref = data.finalUrl || activeUrl;
          setSavedDemos((prev) =>
            prev.map((item) =>
              item.url === activeUrl || item.url === resolvedHref
                ? {
                    url: item.url,
                    label:
                      (data.title && data.title.split('|')[0].trim().slice(0, 32)) ||
                      getHostnameLabel(item.url),
                  }
                : item
            )
          );
        }
      } catch {
        if (!cancelled) {
          setMetaError('Could not reach preview server for this URL.');
          setFramePath('');
        }
      } finally {
        if (!cancelled) setCheckingMeta(false);
      }
    };

    loadMeta();
    return () => {
      cancelled = true;
    };
  }, [activeUrl]);

  const screenshotSrc = useMemo(() => {
    const params = new URLSearchParams({
      url: activeUrl,
      viewport,
    });
    if (refreshNonce > 0) {
      params.set('force', '1');
      params.set('_r', String(refreshNonce));
    }
    return `/api/demo-screenshot?${params.toString()}`;
  }, [activeUrl, viewport, refreshNonce]);

  const selectDemoSite = (rawOrNormalized: string) => {
    const normalized = normalizeDemoHref(rawOrNormalized);
    setDownloadNote('');
    if (normalized.replace(/\/+$/, '') === activeUrl.replace(/\/+$/, '')) {
      return;
    }
    setActiveUrl(normalized);
    setImgLoading(true);
    setImgError(false);
    if (onUpdateSettings) {
      onUpdateSettings({
        ...settings,
        demoUrl: normalized.replace(/^https?:\/\//i, ''),
      });
    }
  };

  useEffect(() => {
    if (renderMode === 'screenshot' && imgRef.current?.complete) {
      if (imgRef.current.naturalWidth > 0) {
        setImgLoading(false);
        setImgError(false);
      }
    }
  }, [renderMode, screenshotSrc]);

  const handleAddDemoUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    const raw = newUrlInput.trim();
    if (!raw || addingUrl) return;
    const normalized = normalizeDemoHref(raw);
    setMetaError('');
    setDownloadNote('');
    setAddingUrl(true);

    try {
      const checkRes = await fetch(
        `/api/demo-meta?url=${encodeURIComponent(normalized)}`
      );
      const checkData = await checkRes.json();
      if (!checkRes.ok || !checkData?.framePath) {
        setMetaError(checkData?.error || 'Could not reach or validate that demo URL.');
        return;
      }

      const finalUrl = checkData.finalUrl || normalized;
      const label =
        (checkData.title && checkData.title.split('|')[0].trim().slice(0, 32)) ||
        getHostnameLabel(finalUrl);

      setSavedDemos((prev) => {
        const exists = prev.some(
          (d) =>
            d.url.replace(/\/+$/, '') === finalUrl.replace(/\/+$/, '') ||
            d.url.replace(/\/+$/, '') === normalized.replace(/\/+$/, '')
        );
        if (exists) return prev;
        return [...prev, { url: finalUrl, label }];
      });

      setNewUrlInput('');
      setSiteTitle(checkData.title || '');
      setSiteDesc(checkData.description || '');
      setFramePath(checkData.framePath);
      selectDemoSite(finalUrl);
    } catch {
      setMetaError('Could not validate that demo URL right now.');
    } finally {
      setAddingUrl(false);
    }
  };

  const handleRemoveDemoUrl = (targetUrl: string) => {
    setSavedDemos((prev) => {
      const next = prev.filter((d) => d.url !== targetUrl);
      if (next.length === 0) return prev;
      if (activeUrl === targetUrl) {
        selectDemoSite(next[0].url);
      }
      return next;
    });
  };

  const handleRefresh = () => {
    setImgLoading(true);
    setImgError(false);
    setDownloadNote('');
    setRefreshNonce((n) => n + 1);
  };

  const handleDownloadScreenshot = async () => {
    if (downloading || imgError) return;
    setDownloading(true);
    setDownloadNote('');
    try {
      const res = await fetch(screenshotSrc);
      if (!res.ok) throw new Error('Download failed');
      const blob = await res.blob();
      if (blob.size === 0) throw new Error('Empty image');

      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const hostSlug = activeUrl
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
    } catch {
      setDownloadNote('Could not download snapshot right now. Try Refresh.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <section className="rounded-2xl border border-[#DFE3F0] bg-white overflow-hidden">
      {/* Header Bar */}
      <div className="border-b border-[#EBEEF6] bg-[#F9FAFD] px-6 py-5 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#3B4CCA]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Multi-Site Demo Showcase · Screenshot &amp; Interactive Mode</span>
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
          {/* Snapshot vs Interactive Switch */}
          <div className="inline-flex items-center rounded-lg bg-[#E6E9F5] p-1">
            <button
              type="button"
              onClick={() => setRenderMode('screenshot')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                renderMode === 'screenshot'
                  ? 'bg-[#0D1333] text-amber-300 shadow-xs'
                  : 'text-[#525B80] hover:text-[#0D1333]'
              }`}
            >
              <ImageDown className="h-3.5 w-3.5" />
              Snapshot
            </button>
            <button
              type="button"
              onClick={() => setRenderMode('interactive')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                renderMode === 'interactive'
                  ? 'bg-[#0D1333] text-amber-300 shadow-xs'
                  : 'text-[#525B80] hover:text-[#0D1333]'
              }`}
            >
              <MousePointerClick className="h-3.5 w-3.5" />
              Interactive
            </button>
          </div>

          {/* Desktop / Mobile Viewport Toggle */}
          <div className="inline-flex items-center rounded-lg bg-[#E6E9F5] p-1">
            <button
              type="button"
              onClick={() => {
                if (viewport === 'desktop') return;
                setViewport('desktop');
                if (renderMode === 'screenshot') {
                  setImgLoading(true);
                  setImgError(false);
                }
              }}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                viewport === 'desktop'
                  ? 'bg-white text-[#0D1333] shadow-xs'
                  : 'text-[#525B80] hover:text-[#0D1333]'
              }`}
            >
              <Monitor className="h-3.5 w-3.5" />
              Desktop
            </button>
            <button
              type="button"
              onClick={() => {
                if (viewport === 'mobile') return;
                setViewport('mobile');
                if (renderMode === 'screenshot') {
                  setImgLoading(true);
                  setImgError(false);
                }
              }}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                viewport === 'mobile'
                  ? 'bg-white text-[#0D1333] shadow-xs'
                  : 'text-[#525B80] hover:text-[#0D1333]'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" />
              Mobile
            </button>
          </div>

          {renderMode === 'screenshot' && (
            <>
              <button
                type="button"
                onClick={handleRefresh}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4DAEC] bg-white px-3 py-2 text-xs font-semibold text-[#111633] hover:bg-[#F5F6FA] whitespace-nowrap"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 text-[#3B4CCA] ${imgLoading ? 'animate-spin' : ''}`}
                />
                Refresh
              </button>
              <button
                type="button"
                onClick={handleDownloadScreenshot}
                disabled={downloading || imgLoading || imgError}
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
            </>
          )}

          <a
            href={activeUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4DAEC] bg-white px-3 py-2 text-xs font-semibold text-[#111633] hover:bg-[#F5F6FA] whitespace-nowrap"
          >
            <ExternalLink className="h-3.5 w-3.5 text-[#3B4CCA]" />
            Open Live Site
          </a>
        </div>
      </div>

      {/* Add Another Demo URL + Saved Websites Switcher */}
      <div className="border-b border-[#EBEEF6] bg-white px-6 py-4 space-y-3">
        <form
          onSubmit={handleAddDemoUrl}
          className="flex flex-col gap-2.5 sm:flex-row sm:items-center"
        >
          <label
            htmlFor="add-demo-url-input"
            className="text-xs font-semibold text-[#2A3256] whitespace-nowrap flex items-center gap-1.5"
          >
            <Globe className="h-3.5 w-3.5 text-[#3B4CCA]" />
            Add Demo Website URL:
          </label>
          <input
            id="add-demo-url-input"
            type="text"
            value={newUrlInput}
            onChange={(e) => setNewUrlInput(e.target.value)}
            placeholder="Paste any website URL (e.g. https://your-demo-site.netlify.app)"
            className="flex-1 rounded-lg border border-[#D4DAEC] bg-[#F5F6FA] px-3 py-2 font-mono text-xs text-[#111633] focus:border-[#3B4CCA] focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            disabled={addingUrl}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#3B4CCA] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2F3DB0] disabled:opacity-60 whitespace-nowrap"
          >
            {addingUrl ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Checking URL...
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" />
                Add &amp; Preview
              </>
            )}
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-medium text-[#5B6489]">
            Saved Demo Sites:
          </span>
          {savedDemos.map((site) => {
            const isSelected =
              site.url.replace(/\/+$/, '') === activeUrl.replace(/\/+$/, '');
            return (
              <div
                key={site.url}
                className={`inline-flex items-center rounded-lg border text-xs transition-colors ${
                  isSelected
                    ? 'border-[#3B4CCA] bg-[#EEF0FA] text-[#0D1333] font-semibold'
                    : 'border-[#D4DAEC] bg-[#F9FAFD] text-[#434C70] hover:bg-[#F1F3FA]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => selectDemoSite(site.url)}
                  className="px-2.5 py-1 text-left truncate max-w-[220px]"
                  title={site.url}
                >
                  {site.label || getHostnameLabel(site.url)}
                </button>
                {savedDemos.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveDemoUrl(site.url)}
                    aria-label={`Remove ${site.label}`}
                    className="pr-2 pl-1 py-1 text-[#7A83A8] hover:text-rose-600"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {(metaError || downloadNote) && (
        <div className="border-b border-amber-200 bg-amber-50 px-6 py-2.5 text-xs font-medium text-amber-900">
          {metaError || downloadNote}
        </div>
      )}

      {/* Browser / Mobile Frame Stage */}
      <div className="bg-[#0B102B] p-5 sm:p-8 flex flex-col items-center justify-center gap-4">
        <div
          className={`w-full transition-all duration-300 rounded-xl border border-indigo-400/25 bg-[#121A44] overflow-hidden shadow-2xl ${
            viewport === 'mobile' ? 'max-w-[380px]' : 'max-w-5xl'
          }`}
        >
          {/* Mock Browser Chrome */}
          <div className="flex items-center justify-between gap-3 bg-[#090D24] px-4 py-2.5 border-b border-indigo-400/20">
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-300/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
            </div>
            <div className="flex-1 truncate rounded-md border border-indigo-400/20 bg-[#141D4B] px-3 py-1 text-center font-mono text-[11px] text-indigo-100">
              {activeUrl}
            </div>
            <span className="font-mono text-[10px] font-semibold text-amber-300 whitespace-nowrap shrink-0">
              {renderMode === 'interactive' ? 'LIVE INTERACTIVE' : 'PNG SNAPSHOT'}
            </span>
          </div>

          {/* Preview Viewport */}
          <div
            className={`relative w-full bg-[#0E1538] ${
              viewport === 'mobile'
                ? 'h-[660px]'
                : compact
                ? 'aspect-[16/9]'
                : 'h-[620px]'
            }`}
          >
            {renderMode === 'interactive' ? (
              checkingMeta ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center bg-[#0E1538]">
                  <RefreshCw className="h-6 w-6 animate-spin text-amber-300" />
                  <div className="text-xs font-semibold text-white">
                    Connecting interactive preview...
                  </div>
                </div>
              ) : framePath ? (
                <iframe
                  key={`${framePath}_${viewport}`}
                  src={framePath}
                  title={`Interactive live preview of ${activeUrl}`}
                  className="h-full w-full bg-white border-0"
                  sandbox="allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox"
                />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center bg-[#0E1538]">
                  <AlertCircle className="h-7 w-7 text-amber-300" />
                  <div className="text-sm font-semibold text-white">
                    {metaError || 'Interactive preview unavailable for this URL'}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setRenderMode('screenshot')}
                      className="rounded-lg border border-indigo-400/35 bg-indigo-950/70 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-900"
                    >
                      View PNG Snapshot
                    </button>
                    <a
                      href={activeUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-lg bg-amber-400 px-3.5 py-2 text-xs font-semibold text-[#0B102B] hover:bg-amber-300"
                    >
                      Open Live Site
                    </a>
                  </div>
                </div>
              )
            ) : (
              <>
                {imgLoading && !imgError && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center bg-[#0E1538] z-10">
                    <RefreshCw className="h-6 w-6 animate-spin text-amber-300" />
                    <div className="space-y-1">
                      <div className="text-xs font-semibold text-white">
                        Capturing {viewport} snapshot...
                      </div>
                      <div className="font-mono text-[11px] text-indigo-200/75">
                        {activeUrl}
                      </div>
                    </div>
                  </div>
                )}

                {imgError ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center bg-[#0E1538]">
                    <AlertCircle className="h-7 w-7 text-amber-300" />
                    <div className="space-y-1 max-w-md">
                      <div className="text-sm font-semibold text-white">
                        Could not capture screenshot right now
                      </div>
                      <p className="text-xs text-indigo-200/80 leading-relaxed">
                        Switch to Interactive mode to browse the live site directly, or click Refresh.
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
                      <button
                        type="button"
                        onClick={() => setRenderMode('interactive')}
                        className="rounded-lg bg-amber-400 px-3.5 py-2 text-xs font-semibold text-[#0B102B] hover:bg-amber-300"
                      >
                        Switch to Interactive
                      </button>
                    </div>
                  </div>
                ) : (
                  <img
                    ref={imgRef}
                    key={screenshotSrc}
                    src={screenshotSrc}
                    alt={`Website preview of ${activeUrl}`}
                    onLoad={() => {
                      setImgLoading(false);
                      setImgError(false);
                    }}
                    onError={() => {
                      setImgLoading(false);
                      setImgError(true);
                    }}
                    className="h-full w-full object-cover object-top"
                  />
                )}
              </>
            )}
          </div>
        </div>

        {(siteTitle || siteDesc) && (
          <div className="w-full max-w-5xl text-xs text-indigo-200/85 px-1">
            {siteTitle && <span className="font-semibold text-white">{siteTitle}</span>}
            {siteDesc && <span className="text-indigo-200/75"> — {siteDesc}</span>}
          </div>
        )}
      </div>
    </section>
  );
};
