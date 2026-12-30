import { useEffect, useRef, useState } from 'react'

const PISOS = [1, 2, 3]
const MEDIDAS = { width: 1800, height: 1810 }

/**
 * Puerta de entrada al recorrido 3D de /recorrido. El edificio va recortado, sin marco, en dos capas con el mismo
 * encuadre: el edificio abierto y su techo, que se levanta al llegar. Así la página carga rápido y el scroll no
 * queda atrapado en el 3D.
 */
export default function PortadaRecorrido({ volver }: { volver: string }) {
  const [abierto, setAbierto] = useState(false)
  const figura = useRef<HTMLElement>(null)

  useEffect(() => {
    let t = 0
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        t = window.setTimeout(() => setAbierto(true), 1400)
      },
      { threshold: 0.35 }
    )
    io.observe(figura.current!)
    return () => {
      io.disconnect()
      window.clearTimeout(t)
    }
  }, [])

  const enlace = (piso?: number) => `/recorrido/index.html?${piso ? `piso=${piso}&` : ''}volver=${volver}`

  return (
    <figure ref={figura} className={`portada-3d ${abierto ? 'esta-abierta' : ''}`}>
      <a href={enlace()} className="portada-3d-edificio" aria-label="Entrar al recorrido 3D del edificio de muestra">
        <img src="/recorrido/edificio-abierto.webp" alt="Edificio de muestra de tres pisos, sin techo: se ve el departamento amoblado" {...MEDIDAS} />
        <img className="portada-3d-techo" src="/recorrido/edificio-techo.webp" alt="" {...MEDIDAS} />
      </a>
      <figcaption>
        <a href={enlace()} className="portada-3d-entrar">
          Entrar al recorrido 3D <span aria-hidden="true">→</span>
        </a>
        <span className="portada-3d-pisos">
          <span>Ir al piso</span>
          {PISOS.map((p) => (
            <a key={p} href={enlace(p)} aria-label={`Ver el piso ${p} desde arriba`}>
              {p}
            </a>
          ))}
        </span>
      </figcaption>
    </figure>
  )
}
