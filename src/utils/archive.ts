import { isSafeAssetUrl } from './urlValidation';
import type { Lang } from '../i18n/ui';

export type CollectionName = 'cinema_studies' | 'essays' | 'literature';

export const COLLECTION_ROUTE_SLUG: Record<CollectionName, string> = {
  cinema_studies: 'cinema-studies',
  essays: 'essays',
  literature: 'literature',
};

export function getCollectionRouteSlug(collectionName: string): string {
  return COLLECTION_ROUTE_SLUG[collectionName as CollectionName] || collectionName;
}

export interface CollectionMeta {
  id: CollectionName;
  code: string;
  title: string;
  label: string;
  subtitle: string;
  badge: string;
}

export const COLLECTION_META_I18N: Record<Lang, Record<CollectionName, CollectionMeta>> = {
  es: {
    cinema_studies: {
      id: 'cinema_studies',
      code: '01 // CINEMA_STUDIES',
      title: 'CINEMA_STUDIES',
      label: 'Estudios de Cine & Medios',
      subtitle: 'Teoría de la imagen, crítica medial, cátedras, análisis cinematográfico y cine-sensación.',
      badge: 'ARCHIVO DE IMAGEN, MONTAJE & CÁTEDRA',
    },
    essays: {
      id: 'essays',
      code: '02 // ESSAYS',
      title: 'ESSAYS',
      label: 'Ensayos & Pensamiento',
      subtitle: 'Ensayos de filosofía, política, lengua híbrida, ciberespacio y pensamiento situado.',
      badge: 'PENSAMIENTO SITUADO, FILOSOFÍA & CIBERESPACIO',
    },
    literature: {
      id: 'literature',
      code: '03 // LITERATURE',
      title: 'LITERATURE',
      label: 'Literatura & Crónicas',
      subtitle: 'Narrativa, crónicas de Fosas Negras, memoria histórica y prosa experimental.',
      badge: 'NARRATIVA, POESÍA & CRÓNICAS DE FOSAS NEGRAS',
    },
  },
  en: {
    cinema_studies: {
      id: 'cinema_studies',
      code: '01 // CINEMA_STUDIES',
      title: 'CINEMA_STUDIES',
      label: 'Cinema & Media Studies',
      subtitle: 'Image theory, media criticism, lectures, film analysis, and cine-sensation.',
      badge: 'IMAGE ARCHIVE, MONTAGE & LECTURES',
    },
    essays: {
      id: 'essays',
      code: '02 // ESSAYS',
      title: 'ESSAYS',
      label: 'Essays & Thought',
      subtitle: 'Essays on philosophy, politics, hybrid language, cyberspace, and situated thought.',
      badge: 'SITUATED THOUGHT, PHILOSOPHY & CYBERSPACE',
    },
    literature: {
      id: 'literature',
      code: '03 // LITERATURE',
      title: 'LITERATURE',
      label: 'Literature & Chronicles',
      subtitle: 'Fiction, Fosas Negras chronicles, historical memory, and experimental prose.',
      badge: 'FICTION, POETRY & FOSAS NEGRAS CHRONICLES',
    },
  },
};

export const COLLECTION_META: Record<CollectionName, CollectionMeta> = COLLECTION_META_I18N.es;

export function getCollectionMeta(lang: Lang): Record<CollectionName, CollectionMeta> {
  return COLLECTION_META_I18N[lang] || COLLECTION_META_I18N.es;
}

export function toSlug(input: string): string {
  return (
    input
      .replace(/\.md$/i, '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'entry'
  );
}

function formatTitleFromPath(filePath: string): string {
  const base = filePath.split('/').pop() || ' Sin título';
  return base.replace(/\.md$/i, '').replace(/^!\s*/, '').trim();
}

function extractExcerpt(raw: string | undefined): string {
  if (!raw) return '';
  const withoutFm = raw.replace(/^---[\s\S]*?---\s*/, '');
  const clean = withoutFm
    .replace(/^#+\s+.*/gm, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, target, alias) => alias || target)
    .replace(/\[![A-Z]+\]/g, '')
    .replace(/^\s*-\s*\[[ xX]\]\s*/gm, '')
    .replace(/[*_~`>#-]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!clean) return '';
  if (clean.length <= 155) return clean;
  const sliced = clean.slice(0, 152);
  const lastSpace = sliced.lastIndexOf(' ');
  return (lastSpace > 90 ? sliced.slice(0, lastSpace) : sliced).replace(/[,;:\s]+$/, '') + '…';
}

function normalizeImage(val: any): { url: string; alt: string } | undefined {
  if (!val) return undefined;
  if (typeof val === 'string') {
    const safeUrl = isSafeAssetUrl(val);
    return safeUrl ? { url: safeUrl, alt: '' } : undefined;
  }
  if (typeof val === 'object' && val.url) {
    const safeUrl = isSafeAssetUrl(String(val.url));
    return safeUrl ? { url: safeUrl, alt: String(val.alt || '') } : undefined;
  }
  return undefined;
}

export async function getAllArchiveEntries(lang: Lang = 'es') {
  // Carga directa vía Vite import.meta.glob para que funcione en caliente en `astro dev`
  // sin depender de reiniciar el servidor ni del caché de data-store.
  const modules = import.meta.glob('../content/**/*.md', { eager: true }) as Record<string, any>;

  const rawEntries = Object.entries(modules)
    .map(([filePath, mod]) => {
      const normalizedPath = filePath.replace(/\\/g, '/');
      const match = normalizedPath.match(
        /\/content\/(?:(en)\/)?(cinema_studies|essays|literature)\/([^/]+)\.md$/i
      );
      if (!match) return null;

      const folderLang: Lang = match[1]?.toLowerCase() === 'en' ? 'en' : 'es';
      const collectionName = match[2] as CollectionName;
      const collectionSlug = getCollectionRouteSlug(collectionName);
      const fileName = match[3];
      const fm = mod.frontmatter || {};
      const entryLang: Lang = fm.lang === 'en' || fm.lang === 'es' ? fm.lang : folderLang;
      const pairKey = `${collectionName}:${toSlug(fm.translationKey ? String(fm.translationKey) : fileName)}`;
      const slug = toSlug(fm.urlSlug ? String(fm.urlSlug) : fm.slug ? String(fm.slug) : fileName);

      const title = fm.title ? String(fm.title) : formatTitleFromPath(normalizedPath);
      const rawDate = fm.pubDate || fm.date || fm.created;
      const parsedDate = rawDate ? new Date(rawDate) : new Date('2025-01-01');
      const pubDate = !isNaN(parsedDate.getTime()) ? parsedDate : new Date('2025-01-01');
      const hasExplicitDate = Boolean(rawDate && !isNaN(parsedDate.getTime()));

      const rawBody = typeof mod.rawContent === 'function' ? mod.rawContent() : '';
      const description = fm.description ? String(fm.description) : extractExcerpt(rawBody);

      const tags: string[] = Array.isArray(fm.tags)
        ? fm.tags.filter(Boolean).map((t: any) => String(t))
        : fm.tags
          ? [String(fm.tags)]
          : [];

      const author = Array.isArray(fm.author)
        ? fm.author.filter(Boolean).join(', ')
        : fm.author
          ? String(fm.author)
          : 'Nyxa NV';

      const image = normalizeImage(fm.image);

      return {
        id: slug,
        pairKey,
        slugParam: slug,
        filePath: normalizedPath,
        collectionName,
        collectionSlug,
        entryLang,
        url: entryLang === 'en' ? `/en/${collectionSlug}/${slug}/` : `/${collectionSlug}/${slug}/`,
        esUrl: `/${collectionSlug}/${slug}/`,
        enUrl: `/en/${collectionSlug}/${slug}/`,
        Content: mod.Content,
        data: {
          title,
          author,
          pubDate,
          hasExplicitDate,
          description,
          tags,
          image,
          collection: collectionName,
          lang: entryLang,
        },
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  // Build bidirectional ES <-> EN URL map by pairKey
  const pairUrls = new Map<string, { esUrl?: string; enUrl?: string }>();
  for (const entry of rawEntries) {
    const pair = pairUrls.get(entry.pairKey) || {};
    if (entry.entryLang === 'es') {
      pair.esUrl = `/${entry.collectionSlug}/${entry.slugParam}/`;
    } else {
      pair.enUrl = `/en/${entry.collectionSlug}/${entry.slugParam}/`;
    }
    pairUrls.set(entry.pairKey, pair);
  }

  // Group by pairKey and resolve preferred locale with fallback
  const grouped = new Map<string, (typeof rawEntries)[number]>();

  for (const entry of rawEntries) {
    const key = entry.pairKey;
    const existing = grouped.get(key);
    const pair = pairUrls.get(key) || {};
    const fallbackEsUrl = `/${entry.collectionSlug}/${entry.slugParam}/`;
    const fallbackEnUrl = `/en/${entry.collectionSlug}/${entry.slugParam}/`;
    const resolvedEsUrl = pair.esUrl || fallbackEsUrl;
    const resolvedEnUrl = pair.enUrl || fallbackEnUrl;

    if (lang === 'es') {
      if (entry.entryLang === 'es') {
        grouped.set(key, {
          ...entry,
          url: resolvedEsUrl,
          esUrl: resolvedEsUrl,
          enUrl: resolvedEnUrl,
        });
      } else if (!existing) {
        grouped.set(key, {
          ...entry,
          url: resolvedEsUrl,
          esUrl: resolvedEsUrl,
          enUrl: resolvedEnUrl,
        });
      }
    } else {
      if (entry.entryLang === 'en') {
        grouped.set(key, {
          ...entry,
          url: resolvedEnUrl,
          esUrl: resolvedEsUrl,
          enUrl: resolvedEnUrl,
        });
      } else if (!existing) {
        grouped.set(key, {
          ...entry,
          url: resolvedEnUrl,
          esUrl: resolvedEsUrl,
          enUrl: resolvedEnUrl,
        });
      }
    }
  }

  return Array.from(grouped.values()).sort((a, b) => {
    const diff = b.data.pubDate.valueOf() - a.data.pubDate.valueOf();
    if (diff !== 0) return diff;
    return a.data.title.localeCompare(b.data.title, lang);
  });
}

export async function getCollectionEntries(collectionName: CollectionName, lang: Lang = 'es') {
  const all = await getAllArchiveEntries(lang);
  return all.filter((entry) => entry.collectionName === collectionName);
}

export function getRelatedEntries(
  current: { pairKey: string; collectionName: CollectionName; data: { tags?: string[] } },
  allEntries: Array<{
    pairKey: string;
    url: string;
    collectionName: CollectionName;
    data: { title: string; description?: string; pubDate: Date; tags?: string[] };
  }>,
  limit = 4
) {
  const currentTags = new Set((current.data.tags || []).map((t) => t.toLowerCase()));
  return allEntries
    .filter((candidate) => candidate.pairKey !== current.pairKey)
    .map((candidate) => {
      const candTags = (candidate.data.tags || []).map((t) => t.toLowerCase());
      let score = candidate.collectionName === current.collectionName ? 2 : 0;
      for (const tag of candTags) {
        if (currentTags.has(tag)) score += 3;
      }
      return { candidate, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return b.candidate.data.pubDate.valueOf() - a.candidate.data.pubDate.valueOf();
    })
    .slice(0, limit)
    .map(({ candidate }) => ({
      url: candidate.url,
      title: candidate.data.title,
      collection: candidate.collectionName,
      description: candidate.data.description || '',
    }));
}
