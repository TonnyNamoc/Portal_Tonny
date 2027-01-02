import { useLayoutEffect, useRef } from 'react'
import { scrollToId } from '../lib/motion'

const FOTO = '/img/tonny.webp'
const MASCARA = '/img/lentes-mascara.png'

// Medidas en píxeles de la foto original (1122 × 1402)
const IMG = { w: 1122, h: 1402 }
// Recorte de la máscara de los lentes dentro de la foto
const LENTES = { x: 372, y: 412, w: 369, h: 131 }

/** Escena 1 en modo Gala · la silueta quieta delante del nombre, con un destello dorado en los lentes. */
export default function HeroGala() {
  const root = useRef<HTMLElement>(null)

  // La máscara de los lentes sigue el tamaño de la foto
  useLayoutEffect(() => {
    const sec = root.current!
    const foto = sec.querySelector<HTMLElement>('.hero-foto')!
    const lente = sec.querySelector<HTMLElement>('.hero-lente')!
    const colocar = () => {
      const r = foto.getBoundingClientRect()
      const base = sec.getBoundingClientRect()
      const k = r.width / IMG.w
      lente.style.setProperty('--mw', `${LENTES.w * k}px`)
      lente.style.setProperty('--mh', `${LENTES.h * k}px`)
      lente.style.setProperty('--mx', `${r.left - base.left + LENTES.x * k}px`)
      lente.style.setProperty('--my', `${r.top - base.top + LENTES.y * k}px`)
    }
    colocar()
    window.addEventListener('resize', colocar)
    return () => window.removeEventListener('resize', colocar)
  }, [])

  return (
    <section id="inicio" ref={root} className="mundo-noche relative h-[100svh] min-h-[560px] overflow-hidden">
      {/* Nombre detrás de la foto */}
      <h1 className="display absolute inset-x-0 top-[30%] text-center leading-[0.8] text-cal text-[19vw] max-sm:top-[24%] max-sm:text-[33vw]">
        <span className="sr-only">Tonny Namoc, desarrollador web y de software</span>
        <span aria-hidden="true" className="flex justify-center gap-[0.12em] max-sm:flex-col max-sm:gap-0">
          {['Tonny', 'Namoc'].map((p) => (
            <span key={p} className="inline-flex justify-center overflow-hidden">
              {p.split('').map((c, i) => (
                <span key={i} className="hero-letra inline-block">
                  {c}
                </span>
              ))}
            </span>
          ))}
        </span>
      </h1>

      {/* Foto recortada, anclada abajo */}
      <img
        src={FOTO}
        alt="Silueta de Tonny Namoc con lentes oscuros"
        className="hero-foto pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 h-[88svh] w-auto max-w-none select-none max-sm:h-[72svh]"
        style={{ aspectRatio: `${IMG.w} / ${IMG.h}` }}
        fetchPriority="high"
        draggable={false}
      />

      {/* Cristal negro con destello, recortado con la forma de los lentes */}
      <div
        className="hero-lente pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          WebkitMaskImage: `url(${MASCARA})`,
          maskImage: `url(${MASCARA})`,
          WebkitMaskRepeat: 'no-repeat',
          maskRepeat: 'no-repeat',
          WebkitMaskSize: 'var(--mw) var(--mh)',
          maskSize: 'var(--mw) var(--mh)',
          WebkitMaskPosition: 'var(--mx) var(--my)',
          maskPosition: 'var(--mx) var(--my)',
        }}
      />

      {/* El oficio sobre la silueta */}
      <p className="hero-rol pointer-events-none absolute inset-x-0 z-[6] hidden justify-items-center gap-4 text-center" aria-hidden="true">
        <span className="hero-rol-linea block h-px w-14" />
        <span className="display">Desarrollador de software</span>
      </p>

      {/* Textos satélite */}
      <p className="hero-side eyebrow absolute left-0 top-[96px] max-w-[360px] gutter text-niebla normal-case tracking-[0.06em] leading-relaxed">
        Desarrollador de software egresado de TECSUP. Convierto procesos reales de negocio en soluciones web y de datos.
      </p>
      <p className="hero-side eyebrow absolute right-0 top-[96px] hidden md:block gutter text-right text-niebla">
        Trujillo, Perú
        <br />
        8.11° S · 79.03° O
      </p>

      <button
        className="scroll-hint-wrap absolute bottom-6 right-0 z-30 gutter flex items-center gap-2 eyebrow text-cal bg-transparent border-0 cursor-pointer"
        onClick={() => scrollToId('perfil')}
      >
        Scroll <span className="scroll-hint inline-block">↓</span>
      </button>
    </section>
  )
}
