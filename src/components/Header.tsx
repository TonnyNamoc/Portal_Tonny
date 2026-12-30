import { useEffect, useState } from 'react'
import Monograma from './Monograma'
import RollLink from './RollLink'
import ModoSelector from './ModoSelector'
import { SECCIONES, CONTACTO } from '../lib/data'
import { ScrollTrigger, scrollToId, stopScroll } from '../lib/motion'

export default function Header() {
  const [open, setOpen] = useState(false)
  const [activa, setActiva] = useState('inicio')
  const [encendidos, setEncendidos] = useState(1)
  const [oculto, setOculto] = useState(false)

  // Progreso global: los escalones del monograma se encienden al bajar
  useEffect(() => {
    const st = ScrollTrigger.create({
      trigger: document.documentElement,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => setEncendidos(1 + Math.round(self.progress * 3)),
    })
    return () => st.kill()
  }, [])

  // En celular la cabecera se esconde al bajar, para no cruzarse con los textos, y vuelve al subir
  useEffect(() => {
    let previo = window.scrollY
    const alMover = () => {
      const y = window.scrollY
      if (Math.abs(y - previo) < 8) return
      setOculto(y > previo && y > 80)
      previo = y
    }
    window.addEventListener('scroll', alMover, { passive: true })
    return () => window.removeEventListener('scroll', alMover)
  }, [])

  // Sección activa: la última que ya cruzó el centro de la pantalla. Así también acierta en las escenas fijas largas
  useEffect(() => {
    const triggers: ScrollTrigger[] = []
    const medir = () => {
      const y = window.scrollY
      const pasadas = triggers.filter((t) => t.start <= y).length
      setActiva(SECCIONES[Math.max(0, pasadas - 1)].id)
    }
    SECCIONES.forEach(({ id }) => {
      triggers.push(ScrollTrigger.create({ trigger: `#${id}`, start: 'top center', end: 'max', onToggle: medir, onRefresh: medir }))
    })
    return () => triggers.forEach((t) => t.kill())
  }, [])

  useEffect(() => {
    stopScroll(open)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const indice = Math.max(0, SECCIONES.findIndex((s) => s.id === activa))

  const ir = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault()
    setOpen(false)
    // espera a que el menú empiece a cerrarse
    setTimeout(() => scrollToId(id), 250)
  }

  return (
    <>
      <header className={`header gutter ${oculto ? 'is-oculto' : ''} ${activa === 'recorridos' ? 'sobre-color' : ''}`}>
        <a href="#inicio" onClick={ir('inicio')} aria-label="Ir al inicio" className="justify-self-start">
          <Monograma size={38} encendidos={encendidos} />
        </a>
        <span className="eyebrow hidden sm:flex items-center gap-3" aria-live="polite">
          <span className="tabular-nums">
            {String(indice + 1).padStart(2, '0')} / {String(SECCIONES.length).padStart(2, '0')}
          </span>
          <span key={activa} className="seccion-label">
            {SECCIONES[indice].label}
          </span>
        </span>
        <div className="flex items-center gap-5 justify-self-end">
          <ModoSelector className="modo-cabecera" />
          <button
          className="burger"
          aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={open}
          aria-controls="menu"
          onClick={() => setOpen((o) => !o)}
        >
          <i />
          <i />
          </button>
        </div>
      </header>

      <div id="menu" className={`menu gutter ${open ? 'open' : ''}`} aria-hidden={!open} inert={!open}>
        <div className="flex items-center justify-between pt-[22px]">
          <Monograma size={38} />
          <button className="burger text-cal" aria-label="Cerrar menú" onClick={() => setOpen(false)}>
            <span className="display text-3xl">×</span>
          </button>
        </div>
        <nav className="menu-links" aria-label="Principal">
          {SECCIONES.map(({ id, label }) => (
            <RollLink key={id} href={`#${id}`} onClick={ir(id)} className={activa === id ? 'is-active' : ''}>
              {label}
            </RollLink>
          ))}
        </nav>
        <div className="flex flex-wrap items-center justify-between gap-3 pb-6 text-niebla eyebrow">
          <ModoSelector />
          <span>{CONTACTO.correo}</span>
          <span>{CONTACTO.ciudad}</span>
        </div>
      </div>
    </>
  )
}
