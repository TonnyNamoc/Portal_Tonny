import { useEffect, useRef, useState } from 'react'

const PISOS = [1, 2, 3]

/**
 * Puerta de entrada al recorrido 3D de /recorrido. Aquí solo se muestran dos imágenes del propio recorrido
 * (el edificio y el piso sin techo), para que la página cargue rápido y el scroll no quede atrapado en el 3D.
 */
export default function PortadaRecorrido({ volver }: { volver: string }) {
  const [abierto, setAbierto] = useState(false)
  const figura = useRef<HTMLElement>(null)

  // Al entrar en pantalla se ve el edificio y, poco después, el departamento desde arriba
  useEffect(() => {
    let t = 0
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        t = window.setTimeout(() => setAbierto(true), 1800)
      },
      { threshold: 0.3 }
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
      <a href={enlace()} className="portada-3d-marco">
        <img src="/recorrido/portada-edificio.webp" alt="Edificio de muestra en 3D, visto por fuera" width={1600} height={1200} />
        <img src="/recorrido/portada-piso.webp" alt="El mismo edificio sin techo: un departamento amoblado visto desde arriba" width={1600} height={1200} />
        <span className="portada-3d-entrar">
          Entrar al recorrido 3D <span aria-hidden="true">→</span>
        </span>
      </a>
      <figcaption>
        <span>Edificio de muestra. Ir al piso</span>
        {PISOS.map((p) => (
          <a key={p} href={enlace(p)} aria-label={`Ver el piso ${p} desde arriba`}>
            {p}
          </a>
        ))}
      </figcaption>
    </figure>
  )
}
