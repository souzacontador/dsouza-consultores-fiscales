import { track } from '@vercel/analytics'
import Seo from '../components/Seo'
import Hero from '../components/sections/Hero'
import { Section, SectionHeader } from '../components/ui'
import { IconArrowRight, IconSparkles } from '../components/Icons'
import herramientas from '../data/calculadorasPremium.json'

// Herramientas premium: HTML autocontenidos en public/calculadoras-premium/<slug>/
// (ver scripts/sync-calculadoras.mjs). Son de acceso abierto.
export default function CalculadorasPremium() {
  return (
    <>
      <Seo path="/calculadoras-premium" />
      <Hero
        eyebrow="Calculadoras premium"
        title="Herramientas premium para tus facturas y tu IVA"
        subtitle="Revisa tus facturas antes de timbrar y compara tus opciones de IVA para 2027. Elige una herramienta para comenzar."
        secondary={{ label: 'Ver calculadoras fiscales', to: '/calculadoras' }}
        ctaLabel="Resuelve tus dudas por WhatsApp"
      />

      <Section bg="base" id="herramientas">
        <SectionHeader
          eyebrow="Herramientas disponibles"
          title="Elige una herramienta"
          subtitle="Se abre a pantalla completa en una pestaña nueva."
        />

        <ul className="mx-auto mt-12 grid max-w-2xl gap-6">
          {herramientas.map((h) => (
            <li key={h.slug}>
              <a
                href={h.path}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => track('calculadora_open', { calculadora: h.slug })}
                aria-label={`Abrir ${h.title} (abre en pestaña nueva)`}
                className="card group flex h-full flex-col transition-shadow hover:shadow-card-hover focus-visible:ring-2 focus-visible:ring-primary"
              >
                <span className="grid h-12 w-12 place-items-center rounded-md bg-primary/10 text-primary-dark">
                  <IconSparkles className="h-6 w-6" />
                </span>
                <h3 className="mt-5 font-heading text-lg font-semibold leading-snug text-secondary group-hover:text-primary-dark">
                  {h.title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{h.description}</p>
                <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-secondary">
                  Abrir herramienta
                  <IconArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </a>
            </li>
          ))}
        </ul>

        <p className="mx-auto mt-8 max-w-2xl text-center text-sm text-muted">
          Herramienta de apoyo: no sustituye la asesoría de tu Contador.
        </p>
      </Section>
    </>
  )
}
