import { useLayoutEffect, useRef } from 'react'
import { gsap, MOV } from '../lib/motion'

const LOSETA = 96 // tamaño del relieve de fondo
const U = 16 // el relieve está dibujado con cuadros de 16 px
const N = LOSETA / U

/** Cuadros que ocupa la figura del relieve dentro de su loseta: [columna, fila] */
const FIGURA = new Set(['2,1', '1,2', '2,2', '3,2', '2,3', '3,3', '4,3', '3,4'])

/** Azar fijo: el mismo cuadro sale siempre igual, así el efecto no parpadea al subir y bajar */
const azar = (x: number, y: number) => {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return n - Math.floor(n)
}

const limitar = (v: number) => Math.min(1, Math.max(0, v))

/** Dibuja una loseta del fondo (color y relieve) para usarla como patrón */
async function loseta(color: string, relieve: string) {
  const c = document.createElement('canvas')
  c.width = c.height = LOSETA * 2
  const g = c.getContext('2d')!
  g.scale(2, 2)
  g.fillStyle = color
  g.fillRect(0, 0, LOSETA, LOSETA)
  const img = new Image()
  img.src = relieve.trim().replace(/^url\(["']?/, '').replace(/["']?\)$/, '')
  await img.decode().catch(() => undefined)
  if (img.naturalWidth) g.drawImage(img, 0, 0, LOSETA, LOSETA)
  return c
}

/**
 * Paso entre una escena oscura y una crema: los bloques del relieve se pintan con el scroll del color de la escena que
 * entra, primero las figuras y luego lo que las rodea, de abajo hacia arriba. Va justo antes de esa escena y cubre
 * también el final de la anterior. Solo se dibuja con movimiento; sin él no aparece.
 */
export default function BloquesTransicion({ hacia }: { hacia: 'crema' | 'noche' }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useLayoutEffect(() => {
    const lienzo = ref.current!
    const seccion = lienzo.nextElementSibling as HTMLElement
    const mm = gsap.matchMedia()
    mm.add(MOV(), () => {
      const g = lienzo.getContext('2d')!
      const raiz = getComputedStyle(document.documentElement)
      const v = (n: string) => raiz.getPropertyValue(n)
      let vivo = true
      let sale: CanvasPattern | null = null
      let entra: CanvasPattern | null = null
      let p = 0
      let ancho = 0
      let alto = 0
      let arriba = 0
      let vh = 1
      let dpr = 1

      const pintar = () => {
        const activo = p > 0 && p < 1 && sale && entra
        lienzo.style.visibility = activo ? 'visible' : 'hidden'
        if (!activo) return
        g.globalAlpha = 1
        g.clearRect(0, 0, lienzo.width, lienzo.height)
        // Altura del frente, medida desde el borde entre las dos escenas (en pantallas)
        const frente = 0.5 - 0.98 * p
        const px = (n: number) => Math.round(n * dpr)
        // Solo lo que está a la vista
        const fila0 = Math.max(0, Math.floor((arriba - (1 - p) * vh) / U))
        const fila1 = Math.min(alto / U, Math.ceil((arriba + p * vh) / U))
        for (let f = fila0; f < fila1; f++) {
          const y = f * U
          const enNueva = y >= arriba
          // Un pequeño traslape tapa la línea que puede quedar en el borde entre escenas
          const y0 = px(y) - (y === arriba ? 2 : 0)
          const y1 = px(y + U) + (y + U === arriba ? 2 : 0)
          const altura = (y - arriba) / vh
          let desde = 0
          let previo = -1
          const cols = Math.ceil(ancho / U)
          for (let c = 0; c <= cols; c++) {
            let a = -1
            if (c < cols) {
              const lx = Math.floor(c / N)
              const ly = Math.floor(f / N)
              const esFigura = FIGURA.has(`${c % N},${f % N}`)
              const retraso = esFigura ? azar(lx, ly) * 0.4 : 0.16 + azar(c + 900, f) * 0.3
              const listo = limitar((altura - frente - retraso + 0.24) / 0.1)
              // En la escena que sale se pinta el color nuevo; en la que entra se cubre lo que todavía no cambia
              a = Math.round((enNueva ? 1 - listo : listo) * 20) / 20
            }
            if (a === previo) continue
            if (previo > 0) {
              g.globalAlpha = previo
              g.fillStyle = enNueva ? sale! : entra!
              g.fillRect(px(desde * U), y0, px(c * U) - px(desde * U), y1 - y0)
            }
            desde = c
            previo = a
          }
        }
      }

      const medir = () => {
        vh = window.innerHeight
        dpr = Math.min(window.devicePixelRatio || 1, 2)
        ancho = seccion.clientWidth
        arriba = Math.ceil((vh * 0.75) / LOSETA) * LOSETA
        alto = arriba + Math.ceil(vh / LOSETA) * LOSETA
        lienzo.width = Math.round(ancho * dpr)
        lienzo.height = Math.round(alto * dpr)
        lienzo.style.width = `${ancho}px`
        lienzo.style.height = `${alto}px`
        lienzo.style.marginTop = `${-arriba}px`
        const escala = new DOMMatrix().scale(dpr / 2)
        sale?.setTransform(escala)
        entra?.setTransform(escala)
        pintar()
      }

      const avance = { p: 0 }
      gsap.to(avance, {
        p: 1,
        ease: 'none',
        onUpdate: () => {
          p = avance.p
          pintar()
        },
        scrollTrigger: { trigger: seccion, start: 'top bottom', end: 'top top', scrub: true, onRefresh: medir },
      })

      Promise.all([loseta(v('--noche'), v('--relieve-noche')), loseta(v('--adobe'), v('--relieve'))]).then(([noche, crema]) => {
        if (!vivo) return
        const [a, b] = hacia === 'crema' ? [noche, crema] : [crema, noche]
        sale = g.createPattern(a, 'repeat')
        entra = g.createPattern(b, 'repeat')
        medir()
      })
      return () => {
        vivo = false
        lienzo.style.visibility = 'hidden'
      }
    })
    return () => mm.revert()
  }, [hacia])

  return <canvas ref={ref} className="pointer-events-none invisible absolute left-0 z-20" aria-hidden="true" />
}
