# NYXA.WTF // SYS.33 ARCHIVE

Portal personal bilingüe (`es` / `en`) y archivo de **estudios de cine (`/cinema-studies/`)**, **ensayos (`/essays/`)** y **literatura (`/literature/`)** desarrollado por **N. Victoria Arenas (Nyxa NV)**.

Construido con **Astro 7** (`output: "static"`), **i18n nativo**, **Content Collections**, **CSS nativo**, **WebGL vanilla** (shader 3D estilo PS2 BIOS reactivo al cursor y al tema cromático) y **CSP estricto SHA-256**.

> **Nota de repositorio**: Este repositorio contiene exclusivamente el código de diseño web y arquitectura en Astro. El contenido editorial (`src/content/`) está excluido en `.gitignore` y se gestiona de forma local.

---

## Características Principales

- **Bilingüe nativo (`es` / `en`)**:
  - Rutas principales en `/` (español) y `/en/` (inglés) con `prefixDefaultLocale: false`.
  - Diccionario tipado de interfaz en `src/i18n/ui.ts`.
  - Detección automática de idioma del navegador (`public/lang-detect.js`) con persistencia de preferencia manual en `localStorage` (`nyxa_lang_pref`) y exclusión de bots/crawlers.
  - Emparejamiento bidireccional ES ↔ EN mediante `pairKey` y soporte de slugs traducidos en inglés (`urlSlug`).
- **SEO & Datos Estructurados**:
  - Etiquetas bidireccionales `hreflang` (`es`, `en`, `x-default`), `canonical` autorreferencial y `<meta name="description">`.
  - Esquemas JSON-LD (`BlogPosting`, `Person`, `BreadcrumbList`) y lecturas relacionadas en el mismo idioma en cada entrada.
  - Rutas limpias (`/cinema-studies/`, `/essays/`, `/literature/`), `sitemap.xml` dinámico, `robots.txt` y `noindex, follow` en archivos de etiquetas (`/tags/*`).
- **Seguridad & CSP**:
  - Política de seguridad de contenido (`SHA-256`, `default-src 'self'`) configurada en `astro.config.mjs`.
  - Sanitización de HTML en Markdown (`src/utils/satteriStripUnsafeHtml.mjs`) y validación de URLs de assets (`src/utils/urlValidation.ts`).
  - Scripts de cliente aislados en `public/` (`theme.js`, `lang-detect.js`).

---

## Arquitectura del Proyecto

```text
public/
├── lang-detect.js                # Detección de idioma del navegador (ES/EN) compatible con CSP
├── theme.js                      # Persistencia y alternancia de tema Claro / Oscuro
├── robots.txt                    # Directivas de rastreo y referencia a sitemap.xml
└── .well-known/                  # Metadatos públicos del dominio
src/
├── content.config.ts             # Esquema Zod para colecciones ES y EN
├── i18n/
│   └── ui.ts                     # Diccionario de interfaz y helpers de rutas localizadas
├── utils/
│   ├── archive.ts                # Indexación ES/EN, emparejamiento de slugs y lecturas relacionadas
│   ├── satteriStripUnsafeHtml.mjs# Sanitizador HAST para Markdown
│   └── urlValidation.ts          # Validación segura de URLs de imágenes/assets
├── components/
│   ├── BlogPost.astro            # Tarjeta de entrada con colección, fecha y extracto
│   ├── Footer.astro              # Estado del sistema, redes (IG, GitHub, YouTube, Are.na, LinkedIn) y RSS
│   ├── Header.astro              # Cabecera reticular, selector ES/EN, tema y menú responsive
│   ├── ShaderCanvas.astro        # Lienzo WebGL 3D (estética PS2 BIOS + dithering 16-bit)
│   ├── Social.astro              # Enlaces externos seguros (rel="noopener noreferrer")
│   └── ThemeIcon.astro           # Botón de tema cromático
├── layouts/
│   ├── AboutLayout.astro         # Ficha técnica, experiencia profesional, formación y manifiesto
│   ├── BaseLayout.astro          # HTML base, hreflang, canonical, meta description y ShaderCanvas
│   ├── BlogLayout.astro          # Contenedor de archivo general
│   ├── CollectionLayout.astro    # Vista por colección con buscador y contador
│   └── MarkdownPostLayout.astro  # Marco de lectura, JSON-LD, lecturas relacionadas y paginador
├── pages/
│   ├── index.astro               # PORTAL // 00 (ES)
│   ├── about.astro               # MANIFESTO // EL IRIS + perfil profesional (ES)
│   ├── blog.astro                # Archivo general con filtros CSS por colección
│   ├── 404.astro                 # Página de error personalizada (noindex, nofollow)
│   ├── [collection]/
│   │   ├── index.astro           # /cinema-studies/, /essays/, /literature/
│   │   └── [slug].astro          # Renderizado de entradas ES
│   ├── tags/                     # Índices de etiquetas (noindex, follow)
│   ├── en/                       # Espejo completo en inglés (/en/...)
│   ├── rss.xml.js                # Feed RSS autogenerado
│   └── sitemap.xml.js            # Sitemap XML bilingüe (excluye páginas noindex)
└── styles/
    └── global.css                # Variables de tema, superficie de lectura (--bg-reading) y grilla
```

---

## Desarrollo Local

Requiere **Node.js `>= 22.12.0`**.

```bash
# Instalar dependencias
npm install

# Servidor de desarrollo
npm run dev

# Build estático de producción (genera dist/)
npm run build

# Previsualizar build local
npm run preview
```

---

## Estructura Local de Contenido (Excluida de Git)

Para compilar contenido localmente, coloca archivos `.md` en:

- **Español**: `src/content/{cinema_studies,essays,literature}/<archivo>.md`
- **Inglés**: `src/content/en/{cinema_studies,essays,literature}/<mismo-archivo>.md`

Campos opcionales útiles en el frontmatter de traducciones al inglés:
- `urlSlug`: define un slug traducido para la URL en `/en/...` manteniendo el emparejamiento automático `hreflang` con su par en español.
- `translationKey`: vincula manualmente versiones ES y EN si usan nombres de archivo distintos.
