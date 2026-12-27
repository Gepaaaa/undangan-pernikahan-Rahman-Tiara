const CODE_ALPHABET = '23456789abcdefghjkmnpqrstuvwxyz';
const CODE_REGEX = /^[a-zA-Z0-9_-]{6,32}$/;

const RESERVED_SEGMENTS = new Set([
  '',
  'index.html',
  'favicon.ico',
  'robots.txt',
  'assets',
  'src',
  'api',
  'audio',
]);

export interface ParsedGuest {
  displayName: string;
  slug: string;
  isPersonalized: boolean;
}

export function sanitizeSlug(input: string): string {
  return input
    .trim()
    .replace(/[^a-zA-Z0-9\s\-_]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 120);
}

export function generateRandomInviteCode(length = 8): string {
  const bytes = new Uint8Array(length);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }

  let code = '';
  for (let i = 0; i < length; i += 1) {
    code += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  }
  return code;
}

export function getInviteCodeFromLocation(): string | null {
  if (typeof window === 'undefined') return null;

  // 1. Primary: Path segment e.g. https://domain.com/k8m4x9p2
  const pathname = window.location.pathname || '/';
  const segments = pathname.split('/').filter(Boolean);
  const lastSegment = segments.length > 0 ? segments[segments.length - 1] : '';

  if (
    lastSegment &&
    !RESERVED_SEGMENTS.has(lastSegment.toLowerCase()) &&
    !lastSegment.includes('.') &&
    CODE_REGEX.test(lastSegment)
  ) {
    return lastSegment;
  }

  // 2. Fallback: Hash path e.g. #/k8m4x9p2
  const hash = window.location.hash || '';
  if (hash.startsWith('#/') && hash.length > 2) {
    const hashSeg = hash.slice(2).split('/')[0];
    if (CODE_REGEX.test(hashSeg)) {
      return hashSeg;
    }
  }

  // 3. Fallback: Query parameter e.g. ?c=k8m4x9p2 or ?code=k8m4x9p2
  const params = new URLSearchParams(window.location.search);
  const queryCode = params.get('c') || params.get('code') || params.get('to');
  if (queryCode && CODE_REGEX.test(queryCode)) {
    return queryCode;
  }

  return null;
}

export function buildInviteUrl(code: string): string {
  const origin =
    typeof window !== 'undefined'
      ? window.location.origin
      : 'https://undangan-pernikahan-rahman-tiara.vercel.app';
  const cleanCode = code.trim();
  if (!cleanCode) return `${origin}/`;
  return `${origin}/${cleanCode}`;
}
