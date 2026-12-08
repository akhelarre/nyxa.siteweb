import { getRelativeLocaleUrl } from 'astro:i18n';

export const languages = {
  es: 'Español',
  en: 'English',
} as const;

export const defaultLang = 'es' as const;
export type Lang = keyof typeof languages;

export function getLangFromLocale(locale?: string): Lang {
  return locale === 'en' ? 'en' : 'es';
}

export function stripLocalePrefix(pathname: string): string {
  const clean = pathname.replace(/^\/en(?=\/|$)/, '') || '/';
  return clean.startsWith('/') ? clean : `/${clean}`;
}

export function getLocalizedPath(targetLang: Lang, pathname: string): string {
  const basePath = stripLocalePrefix(pathname).replace(/^\/+/, '');
  return getRelativeLocaleUrl(targetLang, basePath);
}

export const ui = {
  es: {
    'header.sysId': 'SYS.33 // DISEÑADORA VIRTUAL',
    'header.menuAria': 'Alternar menú',
    'header.langSwitchAria': 'Cambiar idioma a English',
    'header.langSwitchText': '[EN]',
    'nav.home': '/INDEX',
    'nav.blog': '/BLOG_ARCHIVE',
    'nav.about': '/MANIFESTO',
    'nav.tags': '/TAGS',
    'about.disciplineLabel': 'DISCIPLINA:',
    'about.disciplineValue': 'Cineasta & Análisis de Sistemas',
    'blog.title': 'ARCHIVO GENERAL DE PUBLICACIONES',
    'blog.searchPlaceholder': 'Filtrar por título o contenido...',
    'blog.searchAria': 'Filtrar publicaciones por título o descripción',
    'blog.subtitlePrefix': 'Selecciona una colección para filtrar los nodos o explora el archivo completo',
    'blog.texts': 'textos',
    'blog.filterAria': 'Filtrar por colección',
    'blog.allNodes': 'ARCHIVO COMPLETO',
    'col.switchAria': 'Cambiar de colección',
    'col.all': 'TODOS',
    'col.searchPrefix': 'Buscar en',
    'col.searchAriaPrefix': 'Buscar textos en',
    'col.indexedSingle': 'TEXTO INDEXADO',
    'col.indexedPlural': 'TEXTOS INDEXADOS',
    'tags.heading': 'ÍNDICE DE ETIQUETAS',
    'tags.subtitle': 'Nodos semánticos y clasificación de archivos del sistema.',
    'tags.nodePrefix': 'NODO:',
    'tags.indexedUnder': 'Archivos indexados bajo la etiqueta',
    'tags.viewAll': '[VER TODOS LOS TAGS]',
    'post.returnAria': 'Retorno al archivo',
    'post.backArchive': '← [VOLVER A /ARCHIVE]',
    'post.navAria': 'Navegación entre entradas',
    'post.prevEntry': '← [ENTRADA ANTERIOR]',
    'post.startArchive': '[INICIO DEL ARCHIVO]',
    'post.noPrev': 'No hay entradas previas',
    'post.centralIndex': '[ÍNDICE CENTRAL]',
    'post.nextEntry': '[SIGUIENTE ENTRADA] →',
    'post.endArchive': '[FIN DEL ARCHIVO]',
    'post.lastTransmission': 'Última transmisión registrada',
    '404.heading': 'RUTA NO ENCONTRADA',
    '404.body': 'El nodo solicitado no existe en este archivo o ha sido reubicado dentro de la matriz de publicaciones.',
    '404.returnAria': 'Rutas de retorno',
    '404.backHome': '[VOLVER A /INDEX]',
    '404.exploreArchive': '[EXPLORAR /ARCHIVE]',
  },
  en: {
    'header.sysId': 'SYS.33 // VIRTUAL DESIGNER',
    'header.menuAria': 'Toggle menu',
    'header.langSwitchAria': 'Switch language to Español',
    'header.langSwitchText': '[ES]',
    'nav.home': '/INDEX',
    'nav.blog': '/BLOG_ARCHIVE',
    'nav.about': '/MANIFESTO',
    'nav.tags': '/TAGS',
    'about.disciplineLabel': 'DISCIPLINE:',
    'about.disciplineValue': 'Filmmaker & Systems Analysis',
    'blog.title': 'GENERAL PUBLICATIONS ARCHIVE',
    'blog.searchPlaceholder': 'Filter by title or content...',
    'blog.searchAria': 'Filter publications by title or description',
    'blog.subtitlePrefix': 'Select a collection to filter nodes or explore the full archive',
    'blog.texts': 'texts',
    'blog.filterAria': 'Filter by collection',
    'blog.allNodes': 'FULL ARCHIVE',
    'col.switchAria': 'Switch collection',
    'col.all': 'ALL',
    'col.searchPrefix': 'Search in',
    'col.searchAriaPrefix': 'Search texts in',
    'col.indexedSingle': 'INDEXED TEXT',
    'col.indexedPlural': 'INDEXED TEXTS',
    'tags.heading': 'TAG INDEX',
    'tags.subtitle': 'Semantic nodes and system archive classification.',
    'tags.nodePrefix': 'NODE:',
    'tags.indexedUnder': 'Files indexed under tag',
    'tags.viewAll': '[VIEW ALL TAGS]',
    'post.returnAria': 'Return to archive',
    'post.backArchive': '← [BACK TO /ARCHIVE]',
    'post.navAria': 'Post navigation',
    'post.prevEntry': '← [PREVIOUS ENTRY]',
    'post.startArchive': '[ARCHIVE START]',
    'post.noPrev': 'No previous entries',
    'post.centralIndex': '[CENTRAL INDEX]',
    'post.nextEntry': '[NEXT ENTRY] →',
    'post.endArchive': '[ARCHIVE END]',
    'post.lastTransmission': 'Latest recorded transmission',
    '404.heading': 'ROUTE NOT FOUND',
    '404.body': 'The requested node does not exist in this archive or has been relocated within the publications matrix.',
    '404.returnAria': 'Return routes',
    '404.backHome': '[BACK TO /INDEX]',
    '404.exploreArchive': '[EXPLORE /ARCHIVE]',
  },
} as const;

export function useTranslations(lang: Lang) {
  return function t(key: keyof (typeof ui)[typeof defaultLang]) {
    return ui[lang][key] || ui[defaultLang][key];
  };
}
