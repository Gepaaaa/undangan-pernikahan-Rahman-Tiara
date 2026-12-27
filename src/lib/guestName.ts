const LOWERCASE_WORDS = new Set(['dan', 'di', 'ke', 'dari', 'bin', 'binti', 'al']);
const HONORIFIC_MAP: Record<string, string> = {
  bpk: 'Bpk.',
  bapak: 'Bapak',
  ibu: 'Ibu',
  dr: 'dr.',
  drg: 'drg.',
  ir: 'Ir.',
  prof: 'Prof.',
  h: 'H.',
  hj: 'Hj.',
  kh: 'KH.',
  kel: 'Kel.',
  keluarga: 'Keluarga',
  sdr: 'Sdr.',
  sdri: 'Sdri.',
};

const RESERVED_SEGMENTS = new Set([
  '',
  'index.html',
  'favicon.ico',
  'robots.txt',
  'assets',
  'src',
  'api',
]);

export interface ParsedGuest {
  displayName: string;
  slug: string;
  isPersonalized: boolean;
}

export function formatSlugToName(raw: string): string {
  let decoded = raw;
  try {
    decoded = decodeURIComponent(raw);
  } catch {
    decoded = raw;
  }

  const cleaned = decoded
    .replace(/[-_+]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) return '';

  return cleaned
    .split(' ')
    .map((word, idx) => {
      const bare = word.toLowerCase().replace(/\.+$/, '');
      if (HONORIFIC_MAP[bare]) {
        return HONORIFIC_MAP[bare];
      }
      if (idx > 0 && LOWERCASE_WORDS.has(bare)) {
        return bare;
      }
      if (word === '&') return '&';
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(' ');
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

export function getGuestFromLocation(): ParsedGuest {
  if (typeof window === 'undefined') {
    return {
      displayName: 'Tamu Undangan',
      slug: '',
      isPersonalized: false,
    };
  }

  // 1. Primary: Path segment e.g. https://link.com/Hendra-irawan
  const pathname = window.location.pathname || '/';
  const segments = pathname.split('/').filter(Boolean);
  const lastSegment = segments.length > 0 ? segments[segments.length - 1] : '';

  if (
    lastSegment &&
    !RESERVED_SEGMENTS.has(lastSegment.toLowerCase()) &&
    !lastSegment.includes('.')
  ) {
    const displayName = formatSlugToName(lastSegment);
    if (displayName) {
      return {
        displayName,
        slug: sanitizeSlug(lastSegment),
        isPersonalized: true,
      };
    }
  }

  // 2. Fallback: Hash path e.g. #/Hendra-irawan
  const hash = window.location.hash || '';
  if (hash.startsWith('#/') && hash.length > 2) {
    const hashSeg = hash.slice(2).split('/')[0];
    const displayName = formatSlugToName(hashSeg);
    if (displayName) {
      return {
        displayName,
        slug: sanitizeSlug(hashSeg),
        isPersonalized: true,
      };
    }
  }

  // 3. Fallback: Query parameter e.g. ?to=Hendra-irawan
  const params = new URLSearchParams(window.location.search);
  const queryName = params.get('to') || params.get('nama') || params.get('guest');
  if (queryName) {
    const displayName = formatSlugToName(queryName);
    if (displayName) {
      return {
        displayName,
        slug: sanitizeSlug(queryName),
        isPersonalized: true,
      };
    }
  }

  return {
    displayName: 'Tamu Undangan',
    slug: '',
    isPersonalized: false,
  };
}

export function buildGuestInviteUrl(guestName: string): string {
  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://undangan.id';
  const slug = sanitizeSlug(guestName);
  if (!slug) return `${origin}/`;
  return `${origin}/${slug}`;
}
