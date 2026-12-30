// Sincroniza las calculadoras desde el repo público souzacontador/dsouza-app:
//   - descarga cada <slug>/index.html (autocontenido) a public/calculadoras/<slug>/index.html
//   - inyecta SOLO metadatos y navegación (nunca toca la lógica ni los resultados):
//       · <link rel="canonical"> al sitio
//       · lang="es-MX", viewport, description, Open Graph y Twitter — solo si faltan
//       · barra superior de regreso a /calculadoras + script de refuerzo en runtime
//         (ver scripts/lib/site-inject.mjs: estas páginas reconstruyen el documento al cargar)
//   - genera src/data/calculadoras.json con el título/descripción que el propio
//     repo usa en su página menú (index.html raíz) — nada se inventa.
//   - las marcadas `premium` van a public/calculadoras-premium/ y a su propio
//     manifiesto, src/data/calculadorasPremium.json
// Uso: npm run calculadoras   → luego commit + push.
//      npm run calculadoras -- <slug>   procesa solo esa; las demás no se tocan.
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { SITE_URL } from '../src/data/site.js'
import { injectStaticBar, injectRuntimeEnsure } from './lib/site-inject.mjs'

const RAW = 'https://raw.githubusercontent.com/souzacontador/dsouza-app/main'
const root = join(dirname(fileURLToPath(import.meta.url)), '..')

// Textos tomados literalmente de las tarjetas del menú raíz de dsouza-app.
// Para agregar una calculadora nueva: súbela a dsouza-app en su carpeta y
// añade aquí su slug + los textos de su tarjeta.
const CALCULADORAS = [
  {
    slug: 'iva-retenciones',
    title: 'Calculadora de IVA y Retenciones',
    description:
      'Desglose de IVA, retención de ⅔ de IVA e ISR por régimen fiscal y tipo de operación. Cálculo desde el gasto o desde el monto pagado.',
    icon: 'calculator',
  },
  {
    slug: 'equivalencias-dlls',
    title: 'Equivalencias en Dólares (USD)',
    description:
      'Tipo de cambio USD/MXN aplicable a cada día de 2026, con conversión de montos, gráfica de evolución y cierres mensuales.',
    icon: 'currency',
  },
  {
    slug: 'asimilados-salarios',
    title: 'Calculadora de ISR · Asimilados a salarios',
    description:
      'Retención de ISR sobre percepciones asimiladas a salarios conforme al Anexo 8 de la RMF 2026. Cálculo directo, inverso y proyección anual.',
    icon: 'calculator',
  },
  // Calculadora de nómina: vive en el repo souzacontador/dsouza-nomina-2026 (app
  // Vite/React, no es un HTML suelto). Se publica desde su build de un solo archivo
  // (`npx vite build -c vite.config.singlefile.ts` → dist-single/index.html):
  //   NOMINA_2026_DIST=<ruta a dist-single/index.html> npm run calculadoras
  // Sin esa variable se conserva el archivo ya publicado en public/.
  // `fuente` registra de qué commit del repo de origen salió el HTML publicado:
  // actualizarlo cada vez que se republique.
  {
    slug: 'nomina-2026',
    title: 'Calculadora Nómina 2026 y Carga Social',
    description:
      'ISR por salarios (Anexo 8 RMF 2026), subsidio para el empleo, cuotas IMSS e INFONAVIT y tiempo extra. Incluye aguinaldo y PTU, finiquito y liquidación, ISR anual y SBC variable.',
    icon: 'calculator',
    local: { env: 'NOMINA_2026_DIST', fuente: 'souzacontador/dsouza-nomina-2026@c9a4e01' },
    ocultarBarraAlImprimir: true,
  },
  // Aguinaldo: su fuente vive en este mismo repo (content/calculadoras/) y se
  // republica en cada ejecución. Texto de la tarjeta dictado por el titular.
  {
    slug: 'aguinaldo-2026',
    title: 'Calculadora de aguinaldo 2026 e ISR',
    description:
      'Calcule el aguinaldo completo o proporcional y estime la retención de ISR con el método opcional del artículo 174 del Reglamento de la Ley del ISR. El cálculo se realiza sin aplicar el subsidio para el empleo. Calcule un caso individual o cargue una plantilla de hasta 500 trabajadores. Descargue los resultados en Excel, PDF o CSV.',
    icon: 'calculator',
    local: { archivo: 'content/calculadoras/aguinaldo-2026.html' },
    ocultarBarraAlImprimir: true,
  },
  // Clasificador de claves SAT: se genera en el proyecto CLAVESAT con
  // `python HERRAMIENTAS/generar_web.py` (4 MB: incluye los catálogos del SAT).
  //   CLAVES_SAT_HTML=<ruta a WEB/claves-sat.html> npm run calculadoras -- claves-sat
  // Sin esa variable se conserva el archivo ya publicado en public/.
  {
    slug: 'claves-sat',
    premium: true,
    title: 'Clasificador de claves SAT · CFDI 4.0',
    description:
      'Encuentra y valida la clave de producto o servicio, la unidad y la descripción de tu factura con el catálogo del SAT. Revisa un concepto o una lista de hasta 500.',
    icon: 'sparkles',
    local: { env: 'CLAVES_SAT_HTML', fuente: 'proyecto CLAVESAT, catálogos del SAT del 18/12/2026' },
    ocultarBarraAlImprimir: true,
  },
  // IVA al 7% RESICO 2027: su fuente vive en este mismo repo (content/calculadoras/).
  // El estímulo del 8% vence el 31-12-2027 (DOF 28-12-2026). Revisar el requisito del aviso cuando salga el Anexo 2 de la RMF 2027.
  {
    slug: 'iva-7-resico-2027',
    premium: true,
    title: 'IVA al 7% RESICO 2027: ¿le conviene?',
    description:
      'Compare mes a mes el IVA de su régimen contra la opción de pagar 7% en 2027, también si aplica el estímulo fronterizo del 8%. Para personas físicas y morales en RESICO.',
    icon: 'calculator',
    local: { archivo: 'content/calculadoras/iva-7-resico-2027.html' },
    ocultarBarraAlImprimir: true,
  },
]

const SECCIONES = {
  calculadoras: { href: `${SITE_URL}/calculadoras`, label: 'Volver a Calculadoras' },
  'calculadoras-premium': { href: `${SITE_URL}/calculadoras-premium`, label: 'Volver a Calculadoras premium' },
}
const SOLO = process.argv[2]
if (SOLO && !CALCULADORAS.some((c) => c.slug === SOLO)) throw new Error(`No existe la calculadora "${SOLO}"`)
const esc = (s) => String(s).replaceAll('&', '&amp;').replaceAll('"', '&quot;')
const has = (html, re) => re.test(html)

function injectHead(html, c, url) {
  const inserts = []
  if (!has(html, /<meta\s[^>]*name=["']?viewport/i)) {
    inserts.push('<meta name="viewport" content="width=device-width, initial-scale=1.0">')
  }
  if (!has(html, /<meta\s[^>]*name=["']?description/i)) {
    inserts.push(`<meta name="description" content="${esc(c.description)}">`)
  }
  if (!has(html, /<meta\s[^>]*property=["']?og:title/i)) {
    const pageTitle = (html.match(/<title>([\s\S]*?)<\/title>/i) || [null, c.title])[1].trim()
    inserts.push(
      '<meta property="og:type" content="website">',
      '<meta property="og:site_name" content="DSouza Consultores Fiscales">',
      '<meta property="og:locale" content="es_MX">',
      `<meta property="og:title" content="${esc(pageTitle)}">`,
      `<meta property="og:description" content="${esc(c.description)}">`,
      `<meta property="og:url" content="${url}">`,
      `<meta property="og:image" content="${SITE_URL}/og-image.png">`,
      '<meta name="twitter:card" content="summary_large_image">'
    )
  }
  if (!has(html, /rel=["']canonical["']/i)) {
    inserts.push(`<link rel="canonical" href="${url}">`)
  }
  if (!inserts.length) return html
  return html.replace(/<\/head>/i, `${inserts.join('\n')}\n</head>`)
}

// La barra de regreso es solo de navegación: no debe salir en el PDF/impresión.
function injectPrintHide(html) {
  if (html.includes('id="dsz-print-hide"')) return html
  return html.replace(
    /<\/head>/i,
    '<style id="dsz-print-hide">@media print{#dsz-site-bar{display:none!important}}</style>\n</head>'
  )
}

function injectLang(html) {
  return html.replace(/<html(\s[^>]*)?>/i, (tag, attrs = '') =>
    /\blang=/i.test(tag) ? tag : `<html lang="es-MX"${attrs || ''}>`
  )
}

// Los bundles de Vite traen cadenas como "<body>" o "</head>" dentro del JS inline
// (p. ej. SheetJS) que los helpers de inyección tomarían por las etiquetas reales.
// Se enmascaran en la parte previa al </head> real, se inyecta y se restauran.
function conEtiquetasEnmascaradas(html, fn) {
  const i = html.lastIndexOf('</head>')
  if (i < 0) return fn(html)
  // Marcadores @@DSZ-...@@ : no aparecen en los bundles.
  const PARES = [
    ['</head>', '@@DSZ-HC@@'],
    ['<body', '@@DSZ-BO@@'],
    ['</body>', '@@DSZ-BC@@'],
  ]
  if (PARES.some(([, m]) => html.includes(m))) throw new Error('El HTML ya contiene un marcador @@DSZ-')
  const mask = (t) => PARES.reduce((x, [orig, m]) => x.replaceAll(orig, m), t)
  const unmask = (t) => PARES.reduce((x, [orig, m]) => x.replaceAll(m, orig), t)
  return unmask(fn(mask(html.slice(0, i)) + html.slice(i)))
}

const lf = (t) => t.replace(/\r\n/g, '\n')
const manifests = { calculadoras: [], 'calculadoras-premium': [] }
for (const c of CALCULADORAS) {
  const seccion = c.premium ? 'calculadoras-premium' : 'calculadoras'
  const back = SECCIONES[seccion]
  const dir = join(root, 'public', seccion, c.slug)
  const file = join(dir, 'index.html')
  const url = `${SITE_URL}/${seccion}/${c.slug}/`
  let html

  const envVar = c.local?.env
  // Origen local: un archivo de este repo (`archivo`) o la ruta que da la variable de entorno.
  const origen = c.local?.archivo ? join(root, c.local.archivo) : process.env[envVar]
  if ((c.local && !origen) || (SOLO && c.slug !== SOLO)) {
    if (!existsSync(file)) throw new Error(`Falta ${file}` + (envVar ? `; define ${envVar} con el build de ${c.slug}` : ''))
    html = lf(readFileSync(file, 'utf8')) // ya procesado en una ejecución previa
  } else {
    if (c.local) {
      html = readFileSync(origen, 'utf8')
      console.log(`  fuente: ${c.local.fuente || c.local.archivo}`)
    } else {
      const res = await fetch(`${RAW}/${c.slug}/index.html`)
      if (!res.ok) throw new Error(`No se pudo descargar ${c.slug}: HTTP ${res.status}`)
      html = await res.text()
    }
    const procesar = (h) => {
      h = injectLang(h)
      h = injectHead(h, c, url)
      if (c.ocultarBarraAlImprimir) h = injectPrintHide(h)
      h = injectStaticBar(h, back)
      return injectRuntimeEnsure(h, { canonical: url, back, description: c.description })
    }
    html = c.local ? conEtiquetasEnmascaradas(html, procesar) : procesar(html)
    mkdirSync(dir, { recursive: true })
    // Evita diffs falsos: git normaliza CRLF/LF; solo se escribe si el contenido cambió.
    if (!existsSync(file) || lf(readFileSync(file, 'utf8')) !== lf(html)) writeFileSync(file, html)
  }

  const pageTitle = (html.match(/<title>([\s\S]*?)<\/title>/i) || [null, null])[1]?.trim() || null
  const { local, ocultarBarraAlImprimir, premium, ...meta } = c
  manifests[seccion].push({ ...meta, path: `/${seccion}/${c.slug}/`, pageTitle, sizeKB: Math.round(html.length / 1024) })
  console.log(`✓ ${c.slug} (${Math.round(html.length / 1024)} KB)`)
}

for (const [archivo, lista] of [
  ['calculadoras.json', manifests.calculadoras],
  ['calculadorasPremium.json', manifests['calculadoras-premium']],
]) {
  writeFileSync(join(root, 'src', 'data', archivo), JSON.stringify(lista, null, 2) + '\n')
  console.log(`OK → ${lista.length} en src/data/${archivo}`)
}
