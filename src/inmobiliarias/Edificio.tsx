import { useEffect, useRef, useState } from 'react'

const MEDIDAS = { width: 1800, height: 1810 }

/**
 * El edificio de muestra recortado, en dos capas con el mismo encuadre: el edificio abierto y su techo, que se levanta
 * poco después de llegar. Todo el edificio es un enlace al recorrido 3D.
 */
export default function Edificio({ enlace, className = '' }: { enlace: string; className?: string }) {
  const [abierto, setAbierto] = useState(false)
  const caja = useRef<HTMLAnchorElement>(null)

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
    io.observe(caja.current!)
    return () => {
      io.disconnect()
      window.clearTimeout(t)
    }
  }, [])

  return (
    <a
      ref={caja}
      href={enlace}
      className={`edificio-3d ${abierto ? 'esta-abierto' : ''} ${className}`}
      aria-label="Entrar al recorrido 3D del edificio de muestra"
    >
      <img src="/recorrido/edificio-abierto.webp" alt="Edificio de muestra de tres pisos, sin techo: se ve el departamento amoblado" {...MEDIDAS} />
      <img className="edificio-3d-techo" src="/recorrido/edificio-techo.webp" alt="" {...MEDIDAS} />
    </a>
  )
}
