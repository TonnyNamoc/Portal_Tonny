import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import BloquesTransicion from '../components/BloquesTransicion'
import Panel from '../components/Panel'
import { CERTIFICADOS, escena } from '../lib/data'
import { gsap, prefersReducedMotion, ScrollTrigger, MOV, MODO } from '../lib/motion'

// La rueda repite los certificados para llenar el círculo
const VUELTAS = 2
const RANURAS = CERTIFICADOS.length * VUELTAS
const PASO = 360 / RANURAS
const BASE = -3.5 // grados por segundo cuando gira sola (una tarjeta cada ~13 s)
// En Cine las tarjetas se mantienen derechas mientras giran, para que ninguna quede de cabeza
const DERECHAS = MODO !== 'gala'
// En Gala el círculo es un poco más pequeño y sereno
const RADIO_MAX = MODO === 'gala' ? 330 : 420

/**
 * Escena 6 · noche. Los certificados forman un círculo completo alrededor de un disco con los
 * datos del que está arriba. Gira sola, se acelera con el scroll y se puede arrastrar; se detiene con
 * el mouse encima. La marca ▲ señala el certificado que está arriba. Un clic lo abre en grande.
 */
export default function Certificados() {
  const root = useRef<HTMLElement>(null)
  const escenario = useRef<HTMLDivElement>(null)
  const rueda = useRef<HTMLDivElement>(null)
  const dial = useRef<HTMLDivElement>(null)
  const [activo, setActivo] = useState(0)
  // Certificado abierto en grande, o null
  const [ver, setVer] = useState<number | null>(null)
  const totalHoras = CERTIFICADOS.reduce((t, c) => t + c.horas, 0)

  // Estado de la rueda fuera de React para no re-renderizar en cada cuadro
  const giro = useRef({ angulo: 0, vel: BASE, arrastrando: false, movido: 0, visible: false, auto: true, encima: false, abierto: false, ranura: -1, aplicar: () => {} })
  giro.current.abierto = ver !== null

  // Medidas según el ancho de pantalla
  useLayoutEffect(() => {
    const medir = () => {
      const vw = window.innerWidth
      const el = escenario.current!
      // El diámetro más una tarjeta tiene que caber entero en la pantalla, junto con los botones
      const prop = vw < 640 ? 0.56 : 0.62
      const R = Math.min((vw - 32) / (2 + prop), (window.innerHeight * 0.75) / (2 + prop * (612 / 792)), RADIO_MAX)
      const cw = R * prop
      const ch = cw * (612 / 792)
      const alto = 2 * R + ch + 48
      el.style.setProperty('--R', `${R}px`)
      el.style.setProperty('--cw', `${cw}px`)
      el.style.setProperty('--ch', `${ch}px`)
      el.style.height = `${alto}px`
      el.style.setProperty('--cy', `${alto / 2}px`)
    }
    medir()
    window.addEventListener('resize', medir)
    return () => window.removeEventListener('resize', medir)
  }, [])

  // Animación: gira sola, acelera con el scroll, arrastre con inercia
  useEffect(() => {
    const g = giro.current
    const quieto = prefersReducedMotion()
    if (quieto) g.vel = 0
    g.auto = !quieto

    const aplicar = () => {
      rueda.current!.style.transform = `rotate(${g.angulo}deg)`
      if (DERECHAS) rueda.current!.style.setProperty('--giro', `${g.angulo}deg`)
      dial.current!.style.transform = `rotate(${-g.angulo * 0.5}deg)`
      const ranura = ((Math.round(-g.angulo / PASO) % RANURAS) + RANURAS) % RANURAS
      if (ranura !== g.ranura) {
        // La tarjeta de arriba queda marcada para poder resaltarla
        rueda.current!.children[g.ranura]?.classList.remove('es-activa')
        rueda.current!.children[ranura]?.classList.add('es-activa')
        g.ranura = ranura
      }
      const i = ranura % CERTIFICADOS.length
      setActivo((a) => (a === i ? a : i))
    }
    g.aplicar = aplicar

    const tick = (_t: number, dt: number) => {
      if (!g.visible || g.arrastrando || g.abierto) return
      const s = Math.min(dt, 50) / 1000
      // la velocidad vuelve poco a poco a la de crucero
      const objetivo = g.auto && !g.encima ? BASE : 0
      g.vel += (objetivo - g.vel) * Math.min(1, s * 2.5)
      g.angulo += g.vel * s
      aplicar()
    }
    gsap.ticker.add(tick)

    const st = ScrollTrigger.create({
      trigger: escenario.current,
      start: 'top bottom',
      end: 'bottom top',
      onToggle: (self) => (g.visible = self.isActive),
      onUpdate: (self) => {
        if (quieto || g.abierto) return
        g.vel = gsap.utils.clamp(-20, 20, g.vel - self.getVelocity() * 0.004)
      },
    })

    // Arrastre con mouse o dedo
    const el = escenario.current!
    let x0 = 0
    let y0 = 0
    let px = 0
    let py = 0
    let tUltimo = 0
    const down = (e: PointerEvent) => {
      g.arrastrando = true
      g.movido = 0
      x0 = px = e.clientX
      y0 = py = e.clientY
      tUltimo = performance.now()
    }
    const move = (e: PointerEvent) => {
      if (!g.arrastrando) return
      const ahora = performance.now()
      // El giro sigue al dedo alrededor del centro, también en la mitad de abajo
      const caja = el.getBoundingClientRect()
      const R = parseFloat(el.style.getPropertyValue('--R')) || 300
      const rx = px - (caja.left + caja.width / 2)
      const ry = py - (caja.top + caja.height / 2)
      const r2 = Math.max(rx * rx + ry * ry, (R * 0.5) ** 2)
      const dAng = ((rx * (e.clientY - py) - ry * (e.clientX - px)) / r2) * (180 / Math.PI)
      g.angulo += dAng
      g.vel = gsap.utils.clamp(-30, 30, (dAng / Math.max(1, ahora - tUltimo)) * 1000)
      g.movido = Math.max(g.movido, Math.hypot(e.clientX - x0, e.clientY - y0))
      px = e.clientX
      py = e.clientY
      tUltimo = ahora
      aplicar()
    }
    const up = () => {
      g.arrastrando = false
    }
    // Con el mouse encima la rueda se detiene para poder leer
    const entra = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') g.encima = true
    }
    const sale = () => {
      g.encima = false
    }
    el.addEventListener('pointerenter', entra)
    el.addEventListener('pointerleave', sale)
    el.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    aplicar()

    return () => {
      gsap.ticker.remove(tick)
      st.kill()
      el.removeEventListener('pointerenter', entra)
      el.removeEventListener('pointerleave', sale)
      el.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
    }
  }, [])

  // Entrada del título
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()
      mm.add(MOV(), () => {
        gsap.from('.cert-linea', {
          yPercent: 110,
          duration: 1,
          ease: 'expo.out',
          stagger: 0.08,
          scrollTrigger: { trigger: root.current, start: 'top 70%' },
        })
        gsap.fromTo(rueda.current, { '--abre': 0 }, {
          '--abre': 1,
          duration: 1.6,
          ease: 'expo.out',
          scrollTrigger: { trigger: escenario.current, start: 'top 80%' },
        })
      })
    }, root)
    return () => ctx.revert()
  }, [])

  // Botones: avanza o retrocede una tarjeta
  const saltar = (dir: 1 | -1) => {
    const g = giro.current
    const destino = (Math.round(g.angulo / PASO) - dir) * PASO
    g.arrastrando = true
    gsap.to(g, {
      angulo: destino,
      duration: 1.2,
      ease: 'power3.inOut',
      onUpdate: () => g.aplicar(),
      onComplete: () => {
        g.arrastrando = false
        g.vel = 0
      },
    })
  }

  const c = CERTIFICADOS[activo]
  const v = ver === null ? null : CERTIFICADOS[ver]
  const textoDial = `CERTIFICADOS · ${totalHoras} HORAS · PLATZI · SIGO APRENDIENDO · `

  return (
    <>
    <BloquesTransicion hacia="noche" />
    <section id="certificados" ref={root} className="mundo-noche relative overflow-hidden pt-28 md:pt-40">
      <div className="mx-auto grid max-w-[1400px] items-end gap-8 gutter lg:grid-cols-[1fr_auto]">
        <div className="grid gap-6">
          <span className="eyebrow text-niebla">Escena {escena('certificados')} · Certificados</span>
          <h2 className="display text-[clamp(64px,10vw,160px)] leading-[0.85] text-cal">
            <span className="block overflow-hidden">
              <span className="cert-linea block">Sigo</span>
            </span>
            <span className="block overflow-hidden">
              <span className="cert-linea block" style={{ color: 'var(--pacifico)' }}>
                aprendiendo
              </span>
            </span>
          </h2>
        </div>
        <dl className="grid grid-cols-2 gap-8 lg:text-right">
          <div className="grid gap-1">
            <dt className="eyebrow text-niebla">Cursos</dt>
            <dd className="display text-[64px] text-cal tabular-nums">{String(CERTIFICADOS.length).padStart(2, '0')}</dd>
          </div>
          <div className="grid gap-1">
            <dt className="eyebrow text-niebla">Horas</dt>
            <dd className="display text-[64px] text-cal tabular-nums">{totalHoras}</dd>
          </div>
        </dl>
      </div>

      {/* Lista accesible (la rueda es decorativa para lectores de pantalla) */}
      <ul className="sr-only">
        {CERTIFICADOS.map((x) => (
          <li key={x.pdf}>
            <a href={x.pdf} target="_blank" rel="noreferrer">
              {x.titulo}, {x.emisor}, {x.fecha}, {x.horas} horas
            </a>
          </li>
        ))}
      </ul>

      {/* Escenario de la rueda */}
      <div ref={escenario} className="cert-escenario relative mt-10 touch-pan-y select-none overflow-hidden cursor-grab active:cursor-grabbing" aria-hidden="true">
        {/* Rueda completa: el centro queda al medio del escenario */}
        <div className="absolute left-1/2" style={{ top: 'var(--cy)' }}>
          <div ref={rueda} className="cert-rueda absolute left-0 top-0" style={{ ['--abre' as string]: 1 }}>
            {Array.from({ length: RANURAS }, (_, i) => {
              const x = CERTIFICADOS[i % CERTIFICADOS.length]
              return (
                <a
                  key={i}
                  href={x.pdf}
                  target="_blank"
                  rel="noreferrer"
                  tabIndex={-1}
                  draggable={false}
                  onClick={(e) => {
                    e.preventDefault()
                    if (giro.current.movido <= 6) setVer(i % CERTIFICADOS.length)
                  }}
                  className="cert-carta absolute block overflow-hidden rounded-[12px] bg-white shadow-[0_24px_50px_rgba(0,0,0,0.5)]"
                  style={{
                    width: 'var(--cw)',
                    height: 'var(--ch)',
                    left: 'calc(var(--cw) / -2)',
                    top: 'calc(var(--ch) / -2)',
                    transform: `rotate(calc(${i * PASO}deg * var(--abre))) translateY(calc(var(--R) * -1)) ${DERECHAS ? `rotate(calc(${-i * PASO}deg * var(--abre) - var(--giro, 0deg))) ` : ''}scale(var(--crece))`,
                  }}
                >
                  <img src={x.img} alt="" draggable={false} loading="lazy" className="pointer-events-none h-full w-full object-cover" />
                </a>
              )
            })}
          </div>

          {/* Dial con texto circular */}
          <div
            className="cert-dial absolute rounded-full"
            style={{
              width: 'calc(var(--R) * 1.22)',
              height: 'calc(var(--R) * 1.22)',
              left: 'calc(var(--R) * -0.61)',
              top: 'calc(var(--R) * -0.61)',
              background: 'radial-gradient(circle at 50% 30%, var(--dial-luz, #222a37), var(--noche-2) 60%)',
            }}
          >
            <div ref={dial} className="absolute inset-0">
              <svg viewBox="0 0 200 200" className="h-full w-full">
                <defs>
                  <path id="cert-circulo" d="M100,100 m-84,0 a84,84 0 1,1 168,0 a84,84 0 1,1 -168,0" />
                </defs>
                <text className="mono" fill="rgba(140,147,163,0.55)" fontSize="6.2">
                  <textPath href="#cert-circulo" textLength="527" lengthAdjust="spacing">
                    {textoDial.repeat(2)}
                  </textPath>
                </text>
                <circle cx="100" cy="100" r="74" fill="none" stroke="rgba(243,238,230,0.06)" />
              </svg>
            </div>
          </div>
        </div>

        {/* Marca ▲ y datos del certificado de arriba */}
        <div className="cert-info pointer-events-none absolute left-1/2 z-10 grid justify-items-center gap-2 text-center">
          <span className="cert-marca text-[11px]" style={{ color: 'var(--totora)' }}>
            ▲
          </span>
          <p key={activo} className="cert-titulo display leading-none text-cal">
            {c.titulo}
          </p>
          <p className="cert-datos mono text-[11px] uppercase tracking-[0.14em] text-niebla">
            {c.fecha} · {c.horas} h
          </p>
        </div>
      </div>

      {/* Controles */}
      <div className="cert-controles relative z-10 flex items-center justify-center gap-4 gutter pb-24 pt-6 md:pb-32">
        <button type="button" className="btn btn-ghost text-cal max-sm:hidden" onClick={() => saltar(-1)} aria-label="Certificado anterior">
          ←
        </button>
        <button type="button" className="btn" onClick={() => setVer(activo)}>
          Ver certificado
        </button>
        <button type="button" className="btn btn-ghost text-cal max-sm:hidden" onClick={() => saltar(1)} aria-label="Certificado siguiente">
          →
        </button>
      </div>

      <Panel abierto={v !== null} alCerrar={() => setVer(null)} etiqueta={v ? `Certificado: ${v.titulo}` : 'Certificado'} variante="centro">
        {v && ver !== null && (
          <div key={ver} className="caso grid gap-5">
            <img src={v.img} alt={`Certificado de ${v.titulo}, ${v.emisor}`} className="cert-grande" />
            <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-end">
              <div className="grid gap-2">
                <h3 className="display text-[clamp(28px,3.4vw,44px)] leading-[0.95] text-cal">{v.titulo}</h3>
                <p className="mono text-[11px] uppercase tracking-[0.14em] text-niebla">
                  {v.emisor} · {v.modalidad} · {v.fecha} · {v.horas} h
                </p>
              </div>
              <a className="btn justify-self-start" href={v.pdf} target="_blank" rel="noreferrer">
                Abrir PDF <span aria-hidden="true">↗</span>
              </a>
            </div>
            <nav className="flex items-center justify-between gap-4 border-t border-white/10 pt-4" aria-label="Otros certificados">
              <button type="button" className="caso-nav" onClick={() => setVer((ver - 1 + CERTIFICADOS.length) % CERTIFICADOS.length)}>
                <span aria-hidden="true">←</span> Anterior
              </button>
              <span className="mono text-xs text-niebla">
                {String(ver + 1).padStart(2, '0')} / {String(CERTIFICADOS.length).padStart(2, '0')}
              </span>
              <button type="button" className="caso-nav text-right" onClick={() => setVer((ver + 1) % CERTIFICADOS.length)}>
                Siguiente <span aria-hidden="true">→</span>
              </button>
            </nav>
          </div>
        )}
      </Panel>
    </section>
    </>
  )
}
