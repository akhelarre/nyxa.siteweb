export function isSafeAssetUrl(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;

  // Reject ASCII control characters that could obfuscate URL parsing
  if (/[\u0000-\u001f\u007f]/.test(trimmed)) return undefined;

  // Allow root-relative paths ("/...") while rejecting protocol-relative ("//...") or backslash tricks ("/\\...")
  if (/^\/(?![/\\])/.test(trimmed)) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:') {
      return trimmed;
    }
  } catch {
    return undefined;
  }

  return undefined;
}
