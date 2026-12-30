import { useLayoutEffect, useRef } from 'react'
import Edificio from '../inmobiliarias/Edificio'
import Pisos from '../inmobiliarias/Pisos'
import { escena } from '../lib/data'
import { gsap, MOV, prefersReducedMotion, ScrollTrigger } from '../lib/motion'
import '../inmobiliarias/portada3d.css'

const ENLACE = '/recorrido/index.html?volver=/'

/** Capas del edificio, de abajo hacia arriba. Todas comparten el mismo encuadre. */
const CAPAS = [
  { id: 'piso-1', piso: 1, archivo: 'capa-piso-1' },
  { id: 'piso-2', piso: 2, archivo: 'capa-piso-2' },
  { id: 'piso-3', piso: 3, archivo: 'capa-piso-3' },
  { id: 'techo', piso: null, archivo: 'edificio-techo' },
]

/** Espacio reservado para el encabezado y el botón final, en px. */
const ARRIBA = 72
const ABAJO = 104

/** A dónde va cada capa al separarse, en % de su tamaño (`alto` es lo que ocupa el conjunto abierto): en escalera en pantallas anchas y en columna en celular. */
const DESTINO = {
  ancho: { escala: 0.8, alto: 0.7, x: [-76, 0, 76, 76], y: [-7, 0, 8, -34] },
  movil: { escala: 0.98, alto: 1.48, x: [0, 0, 0, 0], y: [31, 0, -30, -66] },
}

/**
 * Escena 3 · el edificio sale por detrás del título. Con el scroll el azul se enciende como un resplandor, el edificio
 * pasa delante de la letra, la letra se va y los pisos se separan para dejar ver el interior. Al final el azul se
 * apaga hasta el tono de la noche, para que la escena siguiente continúe sin corte.
 * Sin movimiento (modo Gala o animaciones reducidas) queda la portada quieta.
 */
export default function Recorridos() {
  const root = useRef<HTMLElement>(null)
  const quieto = prefersReducedMotion()

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()
      const montar = (d: (typeof DESTINO)['ancho']) => {
        // La pila arranca justo encima del edificio del fondo, para que el cambio no se note
        const alinear = () => {
          const fondo = root.current!.querySelector<HTMLElement>('.rec-fondo')!
          gsap.set('.rec-frente', { paddingTop: fondo.offsetTop })
        }
        // Al separarse, el conjunto cabe entre el encabezado y el botón, y queda centrado en ese espacio
        const libre = () => window.innerHeight - ARRIBA - ABAJO
        const altoPila = () => root.current!.querySelector<HTMLElement>('.rec-pila')!.offsetHeight
        const escala = () => Math.min(d.escala, libre() / (altoPila() * d.alto))
        const centrar = () => {
          const fondo = root.current!.querySelector<HTMLElement>('.rec-fondo')!
          return ARRIBA + libre() / 2 - (fondo.offsetTop + altoPila() / 2)
        }
        alinear()
        const capas = gsap.utils.toArray<HTMLElement>('.capa')
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: root.current, start: 'top top', end: '+=320%', pin: true, scrub: 0.7, invalidateOnRefresh: true, onRefresh: alinear },
        })
        tl.fromTo(root.current, { '--luz': 0.1 }, { '--luz': 1, duration: 0.24, ease: 'power1.inOut' }, 0)
          // El edificio pasa delante de la letra
          .fromTo('.rec-frente', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.14 }, 0.06)
          .to('.escena-recorridos-texto h2', { opacity: 0, y: 60, duration: 0.14, ease: 'power1.in' }, 0.16)
          .to('.rec-detalle', { autoAlpha: 0, y: 24, duration: 0.1 }, 0.08)
          .to('.rec-fondo', { autoAlpha: 0, duration: 0.02 }, 0.2)
          .to('.rec-pila', { scale: escala, y: centrar, duration: 0.3, ease: 'power1.inOut' }, 0.24)
        // Primero se levanta el techo; después se abren los pisos
        capas.forEach((el, i) => {
          tl.to(el, { xPercent: d.x[i], yPercent: d.y[i], duration: 0.42, ease: 'power2.inOut' }, 0.3 + (CAPAS.length - 1 - i) * 0.05)
        })
        tl.to('.capa-techo', { opacity: 0, duration: 0.12 }, 0.56)
          .fromTo('.capa-nombre', { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.08, stagger: 0.03 }, 0.68)
          .fromTo('.rec-cierre', { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.08 }, 0.74)
          .to(root.current, { '--luz': 0, duration: 0.12, ease: 'power1.inOut' }, 0.9)
      }
      mm.add(MOV('(min-width: 900px)'), () => montar(DESTINO.ancho))
      mm.add(MOV('(max-width: 899px)'), () => montar(DESTINO.movil))
    }, root)
    // Las letras cambian el alto del título: se vuelve a medir cuando terminan de cargar
    let vivo = true
    document.fonts.ready.then(() => vivo && ScrollTrigger.refresh())
    return () => {
      vivo = false
      ctx.revert()
    }
  }, [])

  return (
    <section id="recorridos" ref={root} className={`mundo-noche escena-recorridos gutter ${quieto ? '' : 'con-scroll'}`}>
      <span className="eyebrow escena-recorridos-etiqueta">Escena {escena('recorridos')} · Recorridos 3D</span>

      {quieto ? (
        <Edificio enlace={ENLACE} className="escena-recorridos-edificio" />
      ) : (
        <div className="rec-fondo escena-recorridos-edificio" aria-hidden="true">
          <img src="/recorrido/edificio-abierto.webp" alt="" width={1800} height={1810} />
          <img className="rec-fondo-techo" src="/recorrido/edificio-techo.webp" alt="" width={1800} height={1810} />
        </div>
      )}

      <div className="escena-recorridos-texto">
        <h2 className="display">
          Entra antes <br />
          de que <span>exista</span>
        </h2>
        <div className="rec-detalle">
          <p>Convierto planos en departamentos que se pueden recorrer desde el celular. Este edificio es inventado: entra y camina por dentro.</p>
          <div className="escena-recorridos-botones">
            <a className="btn" href={ENLACE}>
              Entrar al recorrido 3D <span aria-hidden="true">→</span>
            </a>
            <a className="btn btn-ghost" href="/inmobiliarias/">
              Ver para inmobiliarias
            </a>
            <Pisos volver="/" />
          </div>
        </div>
      </div>

      {!quieto && (
        <div className="rec-frente">
          <div className="rec-pila">
            {CAPAS.map((c) => {
              const img = <img src={`/recorrido/${c.archivo}.webp`} alt={c.piso ? `Piso ${c.piso} amoblado, visto desde arriba` : ''} width={1800} height={1810} />
              return (
                <div key={c.id} className={`capa capa-${c.id}`}>
                  {img}
                  {c.piso && (
                    <a className="capa-nombre" href={`/recorrido/index.html?piso=${c.piso}&volver=/`}>
                      Piso {c.piso} <span aria-hidden="true">→</span>
                    </a>
                  )}
                </div>
              )
            })}
          </div>
          <div className="rec-cierre">
            <a className="btn" href={ENLACE}>
              Entrar al recorrido 3D <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      )}
    </section>
  )
}
