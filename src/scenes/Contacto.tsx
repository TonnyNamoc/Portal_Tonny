import { useLayoutEffect, useRef, useState } from 'react'
import { Candado } from '../components/SalaEdicion'
import Monograma from '../components/Monograma'
import RollLink from '../components/RollLink'
import { CONTACTO, SECCIONES, escena } from '../lib/data'
import LogoMarquee from '../components/LogoMarquee'
import { gsap, scrollToId, MOV } from '../lib/motion'

function Copiable({ valor, etiqueta }: { valor: string; etiqueta: string }) {
  const [ok, setOk] = useState(false)
  return (
    <button
      type="button"
      className="group grid justify-items-start gap-1 border-0 bg-transparent text-left cursor-pointer text-cal"
      onClick={() => {
        navigator.clipboard?.writeText(valor).then(() => {
          setOk(true)
          setTimeout(() => setOk(false), 1600)
        })
      }}
    >
      <span className="eyebrow text-niebla">{ok ? 'Copiado' : etiqueta}</span>
      <span className="text-lg md:text-xl underline decoration-white/20 underline-offset-4 group-hover:decoration-[var(--pacifico)]">
        {valor}
      </span>
    </button>
  )
}

/** Escena 6 · noche. Cierre a pantalla completa con panel lateral flotante. */
export default function Contacto() {
  const root = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()
      mm.add(MOV(), () => {
        gsap.fromTo(
          root.current,
          { '--p': 0 },
          { '--p': 1, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'top 20%', scrub: true } }
        )
        gsap.from('.ct-letra', {
          yPercent: 110,
          duration: 1,
          ease: 'expo.out',
          stagger: 0.04,
          scrollTrigger: { trigger: root.current, start: 'top 45%' },
        })
      })
    }, root)
    return () => ctx.revert()
  }, [])

  const palabra = 'Hablemos'

  return (
    <section id="contacto" ref={root} className="mundo-noche wipe-in relative min-h-[100svh] overflow-hidden">
      <div className="grid min-h-[100svh] gap-8 gutter pb-10 pt-24 lg:pt-10 lg:grid-cols-[260px_1fr]">
        {/* Panel lateral flotante */}
        <aside className="panel-flota hidden lg:grid content-between rounded-[10px] bg-[var(--noche-2)] p-6 shadow-[0_30px_60px_rgba(0,0,0,0.4)]" style={{ background: 'var(--noche-2)' }}>
          <div className="grid gap-8">
            <Monograma size={40} />
            <nav className="grid gap-2 text-[30px]" aria-label="Pie de página">
              {SECCIONES.map((s) => (
                <RollLink
                  key={s.id}
                  href={`#${s.id}`}
                  onClick={(e) => {
                    e.preventDefault()
                    scrollToId(s.id)
                  }}
                >
                  {s.label}
                </RollLink>
              ))}
            </nav>
          </div>
          <p className="mono text-[11px] leading-relaxed text-niebla">
            © {new Date().getFullYear()} {CONTACTO.nombreCompleto}
            <Candado />
            <br />
            Hecho en Trujillo
          </p>
        </aside>

        <div className="grid content-center gap-8 lg:pl-10">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <span className="eyebrow text-niebla">Escena {escena('contacto')} · Contacto</span>
            {CONTACTO.disponible && (
              <span className="disponible">
                <i className="punto-vivo" aria-hidden="true" />
                {CONTACTO.disponibleTexto}
              </span>
            )}
          </div>
          <h2 className="display text-[clamp(72px,17vw,260px)] text-cal">
            <span className="sr-only">{palabra}</span>
            <span aria-hidden="true" className="inline-flex overflow-hidden">
              {palabra.split('').map((c, i) => (
                <span key={i} className="ct-letra inline-block">
                  {c}
                </span>
              ))}
            </span>
          </h2>
          <p className="max-w-[34ch] text-xl leading-snug text-cal md:text-2xl">
            Si tienes un proyecto, una idea o un puesto en tu equipo, cuéntame. Te respondo yo.
          </p>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-5">
            <a className="btn btn-grande" href={CONTACTO.whatsapp} target="_blank" rel="noreferrer">
              Escríbeme por WhatsApp <span aria-hidden="true">→</span>
            </a>
            <a className="enlace-linea" href={`mailto:${CONTACTO.correo}`}>
              Correo
            </a>
            <a className="enlace-linea" href={CONTACTO.cv} download>
              Descargar CV <span className="mono text-[11px] text-niebla">PDF</span>
            </a>
            <a className="enlace-linea" href={CONTACTO.linkedin} target="_blank" rel="noreferrer">
              LinkedIn <span aria-hidden="true">↗</span>
            </a>
          </div>
          <div className="grid gap-8 border-t border-white/10 pt-8 sm:grid-cols-3">
            <Copiable valor={CONTACTO.correo} etiqueta="Correo · clic para copiar" />
            <Copiable valor={CONTACTO.telefono} etiqueta="Teléfono · clic para copiar" />
            <div className="grid gap-1">
              <span className="eyebrow text-niebla">Ciudad</span>
              <span className="text-lg md:text-xl">{CONTACTO.ciudad}</span>
            </div>
          </div>
          <p className="mono text-[11px] text-niebla lg:hidden">
            © {new Date().getFullYear()} {CONTACTO.nombreCompleto}
            <Candado />
          </p>
        </div>
      </div>

      <LogoMarquee reverse className="border-t border-white/10 py-5" imgClassName="h-7 opacity-40 grayscale" />
    </section>
  )
}
