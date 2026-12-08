import { COLLECTION_META, getAllArchiveEntries, getCollectionRouteSlug } from '../utils/archive';

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function toIsoDate(date) {
  if (!(date instanceof Date) || isNaN(date.getTime())) return null;
  return date.toISOString().slice(0, 10);
}

function collectLocaleUrls(site, lang, entries) {
  const prefix = lang === 'en' ? `${site}/en` : site;
  const latestDate = entries.length > 0 ? toIsoDate(entries[0].data.pubDate) : null;

  const urls = [
    { loc: `${prefix}/`, lastmod: latestDate, changefreq: 'weekly', priority: '1.0' },
    { loc: `${prefix}/about/`, lastmod: null, changefreq: 'monthly', priority: '0.7' },
    { loc: `${prefix}/blog/`, lastmod: latestDate, changefreq: 'weekly', priority: '0.9' },
  ];

  for (const col of Object.keys(COLLECTION_META)) {
    const colEntries = entries.filter((e) => e.collectionName === col);
    const colLatest = colEntries.length > 0 ? toIsoDate(colEntries[0].data.pubDate) : latestDate;
    const colRoute = getCollectionRouteSlug(col);
    urls.push({
      loc: `${prefix}/${colRoute}/`,
      lastmod: colLatest,
      changefreq: 'weekly',
      priority: '0.8',
    });
  }

  for (const entry of entries) {
    urls.push({
      loc: `${site}${entry.url}`,
      lastmod: entry.data.hasExplicitDate ? toIsoDate(entry.data.pubDate) : null,
      changefreq: 'monthly',
      priority: '0.8',
    });
  }

  return urls;
}

export async function GET(context) {
  const site = (context.site?.toString() || 'https://nyxa.wtf').replace(/\/+$/, '');
  const esEntries = await getAllArchiveEntries('es');
  const enEntries = await getAllArchiveEntries('en');

  const urls = [
    ...collectLocaleUrls(site, 'es', esEntries),
    ...collectLocaleUrls(site, 'en', enEntries),
  ];

  const urlNodes = urls
    .map((u) => {
      const lines = [`  <url>`, `    <loc>${escapeXml(u.loc)}</loc>`];
      if (u.lastmod) lines.push(`    <lastmod>${u.lastmod}</lastmod>`);
      if (u.changefreq) lines.push(`    <changefreq>${u.changefreq}</changefreq>`);
      if (u.priority) lines.push(`    <priority>${u.priority}</priority>`);
      lines.push(`  </url>`);
      return lines.join('\n');
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlNodes}\n</urlset>\n`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
}
