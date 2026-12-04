import dns from 'node:dns/promises';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import express, { Request, Response, NextFunction } from 'express';
import { createServer as createViteServer } from 'vite';

const PORT = Number(process.env.PORT) || 3000;
const ROOT_DIR = process.cwd();

function isPrivateOrReservedIp(ip: string): boolean {
  if (ip.startsWith('::ffff:')) {
    return isPrivateOrReservedIp(ip.slice(7));
  }
  const family = net.isIP(ip);
  if (family === 4) {
    const parts = ip.split('.').map(Number);
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) {
      return true;
    }
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
    if (a === 169 && b === 254) return true; // Link-local / cloud metadata
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 192 && b === 0) return true;
    if (a >= 224) return true; // Multicast & reserved
    return false;
  }
  if (family === 6) {
    const norm = ip.toLowerCase();
    if (norm === '::' || norm === '::1') return true;
    if (norm.startsWith('fc') || norm.startsWith('fd')) return true; // ULA fc00::/7
    if (
      norm.startsWith('fe8') ||
      norm.startsWith('fe9') ||
      norm.startsWith('fea') ||
      norm.startsWith('feb')
    ) {
      return true; // Link-local fe80::/10
    }
    return false;
  }
  return true;
}

async function assertPublicUrl(rawUrl: string): Promise<URL> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error('Invalid URL format.');
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Only http and https URLs are permitted.');
  }

  if (parsed.username || parsed.password) {
    throw new Error('Credentials inside URLs are not permitted.');
  }

  const hostname = parsed.hostname.toLowerCase();
  if (
    !hostname ||
    hostname === 'localhost' ||
    hostname.endsWith('.localhost') ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.internal') ||
    hostname === 'metadata.google.internal'
  ) {
    throw new Error('Private or local hostnames are blocked.');
  }

  if (net.isIP(hostname) !== 0) {
    if (isPrivateOrReservedIp(hostname)) {
      throw new Error('Private or reserved IP addresses are blocked.');
    }
    return parsed;
  }

  const records = await dns.lookup(hostname, { all: true });
  if (!records || records.length === 0) {
    throw new Error('Could not resolve hostname.');
  }
  for (const rec of records) {
    if (isPrivateOrReservedIp(rec.address)) {
      throw new Error('Resolved IP belongs to a private or reserved network.');
    }
  }

  return parsed;
}

async function safeFetch(
  rawUrl: string,
  extraHeaders: Record<string, string> = {}
): Promise<{ response: globalThis.Response; finalUrl: string }> {
  let currentUrl = (await assertPublicUrl(rawUrl)).toString();

  for (let hop = 0; hop < 4; hop += 1) {
    const res = await fetch(currentUrl, {
      method: 'GET',
      redirect: 'manual',
      signal: AbortSignal.timeout(12000),
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        ...extraHeaders,
      },
    });

    if (res.status >= 300 && res.status < 400) {
      const location = res.headers.get('location');
      if (!location) {
        return { response: res, finalUrl: currentUrl };
      }
      const nextResolved = new URL(location, currentUrl).toString();
      await res.body?.cancel().catch(() => {});
      currentUrl = (await assertPublicUrl(nextResolved)).toString();
      continue;
    }

    return { response: res, finalUrl: currentUrl };
  }

  throw new Error('Too many redirects.');
}

function encodeOriginB64(origin: string): string {
  return Buffer.from(origin, 'utf8').toString('base64url');
}

function decodeOriginB64(token: string): string {
  return Buffer.from(token, 'base64url').toString('utf8');
}

function buildIframeCompatShim(prefix: string, origin: string): string {
  const safePrefix = JSON.stringify(prefix);
  const safeOrigin = JSON.stringify(origin);
  return `<script>
(function(){
  var PREFIX = ${safePrefix};
  var TARGET_ORIGIN = ${safeOrigin};
  function makeMemStorage(){
    var store = Object.create(null);
    return {
      getItem: function(k){ return Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null; },
      setItem: function(k, v){ store[String(k)] = String(v); },
      removeItem: function(k){ delete store[String(k)]; },
      clear: function(){ store = Object.create(null); },
      key: function(i){ return Object.keys(store)[i] || null; },
      get length(){ return Object.keys(store).length; }
    };
  }
  try {
    var t = '__fe_test__';
    window.localStorage.setItem(t, '1');
    window.localStorage.removeItem(t);
  } catch (e) {
    try { Object.defineProperty(window, 'localStorage', { value: makeMemStorage(), configurable: true }); } catch (_) {}
    try { Object.defineProperty(window, 'sessionStorage', { value: makeMemStorage(), configurable: true }); } catch (_) {}
  }

  function rewritePath(u){
    if (typeof u !== 'string') return u;
    if (u.startsWith(TARGET_ORIGIN + '/')) {
      return PREFIX + u.slice(TARGET_ORIGIN.length);
    }
    if (u === TARGET_ORIGIN) {
      return PREFIX + '/';
    }
    if (u.startsWith('/') && !u.startsWith('//') && !u.startsWith(PREFIX + '/') && u !== PREFIX) {
      return PREFIX + u;
    }
    return u;
  }

  try {
    var origPush = history.pushState.bind(history);
    var origReplace = history.replaceState.bind(history);
    history.pushState = function(s, t, u){ try { return origPush(s, t, u ? rewritePath(String(u)) : u); } catch (_) {} };
    history.replaceState = function(s, t, u){ try { return origReplace(s, t, u ? rewritePath(String(u)) : u); } catch (_) {} };
  } catch (_) {}

  var origFetch = window.fetch;
  if (origFetch) {
    window.fetch = function(input, init){
      if (typeof input === 'string') {
        return origFetch.call(this, rewritePath(input), init);
      }
      return origFetch.call(this, input, init);
    };
  }

  var origXhrOpen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function(method, url){
    var args = Array.prototype.slice.call(arguments);
    if (typeof url === 'string') args[1] = rewritePath(url);
    return origXhrOpen.apply(this, args);
  };

  document.addEventListener('click', function(ev){
    var target = ev.target && ev.target.closest ? ev.target.closest('a') : null;
    if (!target) return;
    var href = target.getAttribute('href');
    if (!href) return;
    if (href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return;
    if (href.startsWith(TARGET_ORIGIN + '/') || href === TARGET_ORIGIN) {
      ev.preventDefault();
      window.location.href = rewritePath(href);
      return;
    }
    if (href.startsWith('http://') || href.startsWith('https://')) {
      ev.preventDefault();
      window.open(href, '_blank', 'noopener,noreferrer');
      return;
    }
    if (href.startsWith('/') && !href.startsWith('//')) {
      ev.preventDefault();
      window.location.href = rewritePath(href);
    }
  }, true);
})();
</script>`;
}

function rewriteHtmlForProxy(html: string, origin: string, originB64: string): string {
  const prefix = `/demo-frame/${originB64}`;
  // Remove host deploy/HUD helper scripts (like Netlify preview HUD)
  let out = html.replace(
    /<script\b[^>]*\bsrc=["']\/\.netlify\/scripts\/[^"']*["'][^>]*>\s*<\/script>/gi,
    ''
  );
  // Rewrite root-relative HTML asset & link attributes (href="/...", src="/...", action="/...")
  out = out.replace(
    /\b(href|src|action|poster)=(["'])\/(?!\/)([^"']*)\2/gi,
    `$1=$2${prefix}/$3$2`
  );
  // Rewrite root-relative srcset candidates
  out = out.replace(
    /\bsrcset=(["'])([^"']+)\1/gi,
    (_m, quote, val: string) => {
      const updated = val
        .split(',')
        .map((part) => {
          const trimmed = part.trim();
          if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
            return `${prefix}${trimmed}`;
          }
          return trimmed;
        })
        .join(', ');
      return `srcset=${quote}${updated}${quote}`;
    }
  );
  // Strip crossorigin attribute on rewritten module scripts/stylesheets so same-origin/opaque-origin load works cleanly
  out = out.replace(/<(script|link)\b([^>]*)>/gi, (full, tag: string, attrs: string) => {
    if (!attrs.includes(prefix)) return full;
    const cleanedAttrs = attrs.replace(/\s+crossorigin(?:=(["'])[^"']*\1)?/gi, '');
    return `<${tag}${cleanedAttrs}>`;
  });

  const shim = buildIframeCompatShim(prefix, origin);
  if (/<head\b[^>]*>/i.test(out)) {
    out = out.replace(/<head\b[^>]*>/i, (match) => `${match}\n${shim}`);
  } else {
    out = `${shim}\n${out}`;
  }
  return out;
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&#x27;/gi, "'")
    .replace(/&ndash;/gi, '–')
    .replace(/&mdash;/gi, '—')
    .replace(/\s+/g, ' ')
    .trim();
}

function rewriteCssForProxy(css: string, prefix: string): string {
  return css.replace(/url\(\s*(["']?)\/(?!\/)([^)"']+)\1\s*\)/gi, `url($1${prefix}/$2$1)`);
}

interface ScreenshotCacheEntry {
  buffer: Buffer;
  contentType: string;
  fetchedAt: number;
}

const screenshotCache = new Map<string, ScreenshotCacheEntry>();
const SCREENSHOT_TTL_MS = 1000 * 60 * 60;

async function proxyTargetUrl(
  req: Request,
  res: Response,
  origin: string,
  originB64: string,
  targetUrl: string
) {
  const { response: upstream } = await safeFetch(targetUrl, {
    Accept: req.headers.accept || '*/*',
  });

  const contentType = (upstream.headers.get('content-type') || 'application/octet-stream').toLowerCase();
  const prefix = `/demo-frame/${originB64}`;

  res.status(upstream.status);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 'no-store');

  if (contentType.includes('text/html')) {
    const html = await upstream.text();
    const rewritten = rewriteHtmlForProxy(html, origin, originB64);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(rewritten);
    return;
  }

  if (contentType.includes('text/css')) {
    const css = await upstream.text();
    res.setHeader('Content-Type', 'text/css; charset=utf-8');
    res.send(rewriteCssForProxy(css, prefix));
    return;
  }

  const rawBuf = Buffer.from(await upstream.arrayBuffer());
  res.setHeader('Content-Type', upstream.headers.get('content-type') || 'application/octet-stream');
  res.send(rawBuf);
}

async function startServer() {
  const app = express();

  // 1. Server-side site metadata & reachability check
  app.get('/api/demo-meta', async (req: Request, res: Response) => {
    const rawUrl = typeof req.query.url === 'string' ? req.query.url : '';
    if (!rawUrl) {
      res.status(400).json({ ok: false, error: 'Missing url query parameter.' });
      return;
    }

    try {
      const { response: upstream, finalUrl } = await safeFetch(rawUrl, {
        Accept: 'text/html,application/xhtml+xml,*/*',
      });
      const ct = (upstream.headers.get('content-type') || '').toLowerCase();
      let title = '';
      let description = '';

      if (ct.includes('text/html')) {
        const html = (await upstream.text()).slice(0, 40000);
        const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
        if (titleMatch) title = decodeHtmlEntities(titleMatch[1]);
        const descMatch =
          html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i) ||
          html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']description["']/i);
        if (descMatch) description = decodeHtmlEntities(descMatch[1]);
      } else {
        await upstream.body?.cancel().catch(() => {});
      }

      const parsedFinal = new URL(finalUrl);
      const originB64 = encodeOriginB64(parsedFinal.origin);
      const framePath = `/demo-frame/${originB64}${parsedFinal.pathname}${parsedFinal.search}`;
      res.json({
        ok: upstream.ok,
        status: upstream.status,
        finalUrl,
        originB64,
        framePath,
        title,
        description,
      });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Unable to reach demo URL.',
      });
    }
  });

  // 2. Server-side screenshot capture & PNG endpoint (same-origin for instant download)
  app.get('/api/demo-screenshot', async (req: Request, res: Response) => {
    const rawUrl = typeof req.query.url === 'string' ? req.query.url : '';
    const viewport = req.query.viewport === 'mobile' ? 'mobile' : 'desktop';
    const force = req.query.force === '1' || req.query.force === 'true';

    if (!rawUrl) {
      res.status(400).json({ error: 'Missing url parameter.' });
      return;
    }

    let validUrl: string;
    try {
      validUrl = (await assertPublicUrl(rawUrl)).toString();
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Invalid demo URL.',
      });
      return;
    }

    const cacheKey = `${viewport}:${validUrl}`;
    if (!force) {
      const cached = screenshotCache.get(cacheKey);
      if (cached && Date.now() - cached.fetchedAt < SCREENSHOT_TTL_MS) {
        res.setHeader('Content-Type', cached.contentType);
        res.setHeader('Cache-Control', 'public, max-age=300');
        res.send(cached.buffer);
        return;
      }
    }

    const microlinkParams = new URLSearchParams({
      url: validUrl,
      screenshot: 'true',
      meta: 'false',
      embed: 'screenshot.url',
    });
    if (viewport === 'desktop') {
      microlinkParams.set('viewport.width', '1280');
      microlinkParams.set('viewport.height', '800');
    } else {
      microlinkParams.set('viewport.width', '390');
      microlinkParams.set('viewport.height', '844');
      microlinkParams.set('viewport.isMobile', 'true');
    }
    if (force) {
      microlinkParams.set('force', 'true');
    }

    const thumUrl =
      viewport === 'mobile'
        ? `https://image.thum.io/get/width/420/crop/820/noanimate/${validUrl}`
        : `https://image.thum.io/get/width/1280/crop/800/noanimate/${validUrl}`;

    const candidates = [
      `https://api.microlink.io/?${microlinkParams.toString()}`,
      thumUrl,
    ];

    for (const endpoint of candidates) {
      try {
        const imgRes = await fetch(endpoint, {
          signal: AbortSignal.timeout(18000),
          headers: {
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          },
        });
        if (!imgRes.ok) continue;
        const ct = (imgRes.headers.get('content-type') || '').toLowerCase();
        if (!ct.startsWith('image/')) continue;

        const buffer = Buffer.from(await imgRes.arrayBuffer());
        if (buffer.length < 1500) continue;

        if (screenshotCache.size >= 30) {
          const oldestKey = screenshotCache.keys().next().value;
          if (oldestKey) screenshotCache.delete(oldestKey);
        }
        screenshotCache.set(cacheKey, {
          buffer,
          contentType: ct,
          fetchedAt: Date.now(),
        });

        res.setHeader('Content-Type', ct);
        res.setHeader('Cache-Control', force ? 'no-store' : 'public, max-age=300');
        res.send(buffer);
        return;
      } catch {
        // Try next screenshot provider
      }
    }

    res.status(502).json({ error: 'Unable to capture screenshot for this URL.' });
  });

  // 3. Interactive Proxy Route (/demo-frame/:originB64/*)
  app.use('/demo-frame/:originB64', async (req: Request, res: Response) => {
    const token = String(req.params.originB64 || '');
    if (!token || !/^[A-Za-z0-9_-]+$/.test(token)) {
      res.status(400).send('Invalid preview origin.');
      return;
    }

    let origin: string;
    try {
      const decoded = decodeOriginB64(token);
      origin = (await assertPublicUrl(decoded)).origin;
    } catch {
      res.status(400).send('Preview URL blocked or invalid.');
      return;
    }

    const prefix = `/demo-frame/${token}`;
    if (req.originalUrl === prefix) {
      res.redirect(302, `${prefix}/`);
      return;
    }
    const subPath = req.originalUrl.startsWith(prefix)
      ? req.originalUrl.slice(prefix.length) || '/'
      : '/';
    const targetUrl = `${origin}${subPath.startsWith('/') ? subPath : `/${subPath}`}`;

    try {
      await proxyTargetUrl(req, res, origin, token, targetUrl);
    } catch {
      res
        .status(502)
        .send('Could not load interactive preview for this website.');
    }
  });

  // 4. Referer-aware passthrough for dynamic JS asset imports inside the iframe
  app.use(async (req: Request, res: Response, next: NextFunction) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      next();
      return;
    }
    if (
      req.path === '/' ||
      req.path.startsWith('/api/') ||
      req.path.startsWith('/demo-frame/') ||
      req.path.startsWith('/@vite') ||
      req.path.startsWith('/@react-refresh') ||
      req.path.startsWith('/node_modules/')
    ) {
      next();
      return;
    }

    const referer = req.headers.referer || '';
    const refMatch = referer.match(/\/demo-frame\/([A-Za-z0-9_-]+)/);
    if (!refMatch) {
      next();
      return;
    }

    // Never shadow real local project assets
    const relPath = req.path.replace(/^\/+/, '');
    const publicDir = path.resolve(ROOT_DIR, 'public');
    const resolvedPublic = path.resolve(publicDir, relPath);
    const srcDir = path.resolve(ROOT_DIR, 'src');
    const resolvedSrc = path.resolve(srcDir, relPath.replace(/^src\//, ''));

    if (
      (resolvedPublic.startsWith(publicDir + path.sep) && fs.existsSync(resolvedPublic)) ||
      (resolvedSrc.startsWith(srcDir + path.sep) && fs.existsSync(resolvedSrc))
    ) {
      next();
      return;
    }

    const token = refMatch[1];
    try {
      const origin = (await assertPublicUrl(decodeOriginB64(token))).origin;
      const targetUrl = `${origin}${req.originalUrl}`;
      await proxyTargetUrl(req, res, origin, token, targetUrl);
    } catch {
      next();
    }
  });

  const distDir = path.resolve(ROOT_DIR, 'dist');
  const distIndex = path.resolve(distDir, 'index.html');
  const isDev = process.env.NODE_ENV !== 'production';

  if (isDev) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(distIndex);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Fifth Element server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
