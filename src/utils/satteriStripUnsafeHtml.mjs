const DANGEROUS_TAGS = new Set([
  'script',
  'iframe',
  'object',
  'embed',
  'applet',
  'base',
  'meta',
  'link',
  'style',
  'form',
  'noscript',
  'template',
  'svg',
  'math',
  'plaintext',
  'xmp',
]);

const URL_ATTRS = new Set([
  'href',
  'src',
  'action',
  'formaction',
  'poster',
  'cite',
  'data',
  'xlinkhref',
  'srcset',
  'ping',
  'background',
]);

const DANGEROUS_RAW_TAG_RE =
  /<\s*\/?\s*(?:script|iframe|object|embed|applet|base|meta|link|style|form|noscript|template|svg|math|plaintext|xmp)\b/i;
const DANGEROUS_RAW_ATTR_RE =
  /(?:\bon[a-z]+\s*=|\b(?:style|srcdoc)\s*=|(?:javascript|vbscript|data)\s*:)/i;
const SAFE_BR_RE = /^\s*<\s*br\s*\/?\s*>\s*$/i;

function isSingleCandidateSafe(raw, allowMailto) {
  // Strip ASCII whitespace and control characters to defeat obfuscated schemes like "java\tscript:"
  const normalized = raw.replace(/[\u0000-\u0020\u007f]+/g, '');
  if (!normalized) return false;

  // Reject protocol-relative and backslash-prefixed URLs
  if (
    normalized.startsWith('//') ||
    normalized.startsWith('/\\') ||
    normalized.startsWith('\\')
  ) {
    return false;
  }

  // Allow explicit safe relative prefixes
  if (
    normalized.startsWith('/') ||
    normalized.startsWith('./') ||
    normalized.startsWith('../') ||
    normalized.startsWith('#') ||
    normalized.startsWith('?')
  ) {
    return true;
  }

  // Check for explicit scheme before path/query/fragment delimiters
  const schemeMatch = normalized.match(/^([a-z][a-z0-9+.-]*):/i);
  if (!schemeMatch) {
    // Relative path without a scheme
    return true;
  }

  const scheme = schemeMatch[1].toLowerCase();
  if (scheme === 'https' || scheme === 'http') return true;
  if (allowMailto && scheme === 'mailto') return true;
  return false;
}

function isSafeUrl(rawValue, allowMailto) {
  if (typeof rawValue !== 'string') return false;
  const trimmed = rawValue.trim();
  if (!trimmed) return false;

  if (!isSingleCandidateSafe(trimmed, allowMailto)) return false;

  try {
    const decoded = decodeURIComponent(trimmed);
    if (decoded !== trimmed && !isSingleCandidateSafe(decoded, allowMailto)) {
      return false;
    }
  } catch {
    // Malformed percent-encoding in scheme area: still check stripped %XX control bytes
    const noPctCtrl = trimmed.replace(/%(?:0[0-9a-f]|1[0-9a-f]|7f)/gi, '');
    if (!isSingleCandidateSafe(noPctCtrl, allowMailto)) return false;
  }

  return true;
}

function isSafeSrcSet(rawValue) {
  if (typeof rawValue !== 'string') return false;
  const candidates = rawValue
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);
  if (candidates.length === 0) return false;
  return candidates.every((candidate) => {
    const urlToken = candidate.split(/\s+/)[0];
    return isSafeUrl(urlToken, false);
  });
}

function isSafeUrlList(rawValue) {
  if (typeof rawValue !== 'string') return false;
  const tokens = rawValue
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (tokens.length === 0) return false;
  return tokens.every((token) => isSafeUrl(token, false));
}

export const satteriStripUnsafeHtml = {
  name: 'satteri-strip-unsafe-html',
  element: {
    filter: [],
    visit(node, ctx) {
      const tag = String(node.tagName || '').toLowerCase();
      if (DANGEROUS_TAGS.has(tag)) {
        ctx.removeNode(node);
        return;
      }

      const props = node.properties;
      if (!props || typeof props !== 'object') return;

      for (const [key, value] of Object.entries(props)) {
        const lower = key.toLowerCase();
        if (lower.startsWith('on') || lower === 'style' || lower === 'srcdoc') {
          ctx.setProperty(node, key, null);
          continue;
        }

        if (URL_ATTRS.has(lower)) {
          const allowMailto = tag === 'a' && lower === 'href';
          const valid =
            lower === 'srcset'
              ? isSafeSrcSet(Array.isArray(value) ? value.join(', ') : String(value ?? ''))
              : lower === 'ping'
                ? isSafeUrlList(Array.isArray(value) ? value.join(' ') : String(value ?? ''))
                : isSafeUrl(String(value ?? ''), allowMailto);
          if (!valid) {
            ctx.setProperty(node, key, null);
          }
        }
      }
    },
  },
  raw(node, ctx) {
    const value = typeof node.value === 'string' ? node.value : '';
    if (!value || SAFE_BR_RE.test(value)) return;
    if (DANGEROUS_RAW_TAG_RE.test(value) || DANGEROUS_RAW_ATTR_RE.test(value)) {
      ctx.removeNode(node);
    }
  },
};
