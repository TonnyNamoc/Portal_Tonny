import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { CONTACTO, WEBS } from '../lib/data'
import { gsap, MOV, prefersReducedMotion, scrollToId } from '../lib/motion'
import { CAJA, FIGURA } from '../lib/silueta'

/** Cuánto se queda cada web en la luna derecha si su video no se puede reproducir, en ms */
const TURNO = 3600

/** Lo que se lee en la luna izquierda. Entre marcas va el color: «k:palabra clave», «t:texto», «c:comentario» */
const CODIGO = `«c:// tonny.ts»
«k:const» tonny = {
  rol: «t:'desarrollador'»,
  ciudad: «t:'Trujillo'»,
  disponible: «k:true»,
}

«c:// de la idea a la web»
«k:async function» crear(idea) {
  «k:const» plan = pensar(idea)
  «k:const» web = disenar(plan)

  «k:for» («k:const» p «k:of» web) {
    p.velocidad = «t:'alta'»
    p.celular = «k:true»
  }

  «k:await» probar(web)
  «k:return» publicar(web)
}

«c:// recorrido 3D»
«k:const» piso = plano.leer()
escena.add(piso)
camara.caminar()

crear(«t:'tu idea'»)
  .then(«t:'hablemos'»)
`
  .split('\n')
  .map((linea) => linea.split(/(«[ktc]:[^»]*»)/).filter(Boolean))

/** Un tramo de código, con su color si lo lleva */
const tramo = (t: string, i: number) =>
  t[0] === '«' ? (
    <span key={i} className={`ini-${t[1]}`}>
      {t.slice(3, -1)}
    </span>
  ) : (
    t
  )

/** Coloca un elemento HTML sobre una luna, en % de la montura */
const sobre = (luna: { x: number; y: number; w: number; h: number }) => {
  const m = CAJA.montura
  return {
    left: `${((luna.x - m.x) / m.w) * 100}%`,
    top: `${((luna.y - m.y) / m.h) * 100}%`,
    width: `${(luna.w / m.w) * 100}%`,
    height: `${(luna.h / m.h) * 100}%`,
  }
}

/** Forma de la luna como máscara, para recortar lo que se ve dentro */
const mascara = (trazo: string, c: { x: number; y: number; w: number; h: number }) => {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='${c.x} ${c.y} ${c.w} ${c.h}' preserveAspectRatio='none'><path d='${trazo}'/></svg>`
  const url = `url("data:image/svg+xml,${encodeURIComponent(svg)}") 0 0 / 100% 100% no-repeat`
  return { WebkitMask: url, mask: url }
}

/**
 * Escena 1 · noche. Tonny de cerca, con lentes: en la luna izquierda sube el código que escribe y en la derecha pasan
 * solos los videos de las webs que ya hizo. El nombre va delante.
 */
export default function Hero({ listo }: { listo: boolean }) {
  const root = useRef<HTMLElement>(null)
  const [web, setWeb] = useState(0)
  const [pausa, setPausa] = useState(false)
  const quieto = prefersReducedMotion()

  // Cada web se queda lo que dura su video y luego pasa a la siguiente. Se detiene con el mouse encima, fuera de la
  // pantalla o con la pestaña oculta. Si el navegador no deja reproducir (ahorro de batería), pasan las imágenes.
  useEffect(() => {
    if (!listo || quieto) return
    const v = root.current!.querySelectorAll<HTMLVideoElement>('.ini-web')[web]
    const pasar = () => setWeb((w) => (w + 1) % WEBS.length)
    let visible = true
    let reloj = 0
    const revisar = () => {
      window.clearTimeout(reloj)
      if (pausa || !visible || document.hidden) {
        v.pause()
        return
      }
      v.play().catch((e: DOMException) => {
        // AbortError: lo pausamos nosotros mientras cargaba
        if (e.name !== 'AbortError') reloj = window.setTimeout(pasar, TURNO)
      })
    }
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      revisar()
    })
    if (v.ended) v.currentTime = 0
    io.observe(root.current!)
    v.addEventListener('ended', pasar)
    document.addEventListener('visibilitychange', revisar)
    return () => {
      io.disconnect()
      window.clearTimeout(reloj)
      v.pause()
      v.removeEventListener('ended', pasar)
      document.removeEventListener('visibilitychange', revisar)
    }
  }, [listo, quieto, pausa, web])

  // Entrada: la cámara se aleja un poco, el nombre sube y se encienden las lunas
  useLayoutEffect(() => {
    if (!listo) return
    const ctx = gsap.context(() => {
      gsap.matchMedia().add(MOV(), () => {
        gsap
          .timeline({ defaults: { ease: 'expo.out' } })
          .from('.ini-camara', { scale: 1.35, duration: 1.8 }, 0)
          .from('.ini-luz', { opacity: 0, duration: 0.5, stagger: 0.25, ease: 'power2.out' }, 0.5)
          .from('.ini-letra', { yPercent: 110, duration: 1.1, stagger: 0.03 }, 0.25)
          .from('.ini-pie > *, .ini-etiqueta', { opacity: 0, y: 20, duration: 0.8, stagger: 0.08 }, 0.9)
        // Al bajar, la figura y el nombre se separan un poco
        gsap
          .timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true } })
          .to('.ini-figura', { yPercent: 14 }, 0)
          .to('.ini-nombre', { yPercent: -10 }, 0)
      })
    }, root)
    return () => ctx.revert()
  }, [listo])

  const w = WEBS[web]
  const m = CAJA.montura

  return (
    <section id="inicio" ref={root} className="ini mundo-noche relative overflow-hidden">
      <div className="ini-figura">
        <div className="ini-camara">
          <svg className="ini-silueta" viewBox={`${m.x} ${m.y} ${m.w} ${m.h}`} role="img" aria-label="Silueta de Tonny Namoc con lentes">
            <path className="ini-cuerpo" d={FIGURA.silueta} />
            <path className="ini-camisa" d={FIGURA.camisa} />
            <path className="ini-montura" d={FIGURA.montura} />
          </svg>

          <div className="ini-luna ini-luz" style={{ ...sobre(CAJA.lunaIzq), ...mascara(FIGURA.lunaIzq, CAJA.lunaIzq) }} aria-hidden="true">
            <div className={`ini-codigo mono ${quieto ? '' : 'sube'}`}>
              {[...CODIGO, ...CODIGO].map((linea, i) => (
                <p key={i}>
                  <span className="ini-num">{(i % CODIGO.length) + 1}</span>
                  {linea.map(tramo)}
                </p>
              ))}
            </div>
          </div>

          <a
            className="ini-luna ini-luz"
            style={{ ...sobre(CAJA.lunaDer), ...mascara(FIGURA.lunaDer, CAJA.lunaDer) }}
            href={w.url}
            target="_blank"
            rel="noreferrer"
            aria-label={`Abrir la web de ${w.nombre}`}
            onPointerEnter={(e) => e.pointerType === 'mouse' && setPausa(true)}
            onPointerLeave={() => setPausa(false)}
          >
            {WEBS.map((x, i) => (
              <video
                key={x.nombre}
                src={`${x.lente}.mp4`}
                poster={`${x.lente}.webp`}
                className={`ini-web ${i === web ? 'es-actual' : ''} ${i === (web + WEBS.length - 1) % WEBS.length ? 'sale' : ''}`}
                muted
                playsInline
                disablePictureInPicture
                // Solo se descargan el que se ve y el que sigue
                preload={!quieto && listo && (i === web || i === (web + 1) % WEBS.length) ? 'auto' : 'none'}
                tabIndex={-1}
              />
            ))}
          </a>

          <span className="ini-etiqueta mono" style={{ left: `${((CAJA.lunaIzq.x + CAJA.lunaIzq.w / 2 - m.x) / m.w) * 100}%` }}>
            Lo que escribo
          </span>
          <span className="ini-etiqueta mono" style={{ left: `${((CAJA.lunaDer.x + CAJA.lunaDer.w / 2 - m.x) / m.w) * 100}%` }}>
            Lo que tú ves
          </span>
        </div>
      </div>

      <h1 className="ini-nombre display">
        <span className="sr-only">Tonny Namoc, desarrollador web y de software</span>
        {['Tonny', 'Namoc'].map((p) => (
          <span key={p} className="ini-palabra" aria-hidden="true">
            {p.split('').map((c, i) => (
              <span key={i} className={`ini-letra ${c === 'o' ? 'ini-verde' : ''}`}>
                {c}
              </span>
            ))}
          </span>
        ))}
      </h1>

      <div className="ini-pie gutter">
        <p>Desarrollador de software egresado de TECSUP. Convierto procesos reales de negocio en soluciones web y de datos.</p>
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" className="btn" onClick={() => scrollToId('recorridos')}>
            Ver mi trabajo <span aria-hidden="true">→</span>
          </button>
          <a className="btn btn-ghost" href={CONTACTO.cv} download>
            Mi CV
          </a>
        </div>
      </div>
    </section>
  )
}
