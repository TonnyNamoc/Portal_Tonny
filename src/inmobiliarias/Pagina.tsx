import { useEffect, useRef, useState } from 'react'
import { CONTACTO, WEBS } from '../lib/data'
import PortadaRecorrido from './PortadaRecorrido'

const MENSAJE = 'Hola Tonny, vi tu página de recorridos 3D para inmobiliarias. Quisiera conversar sobre un proyecto.'
const WHATSAPP = `${CONTACTO.whatsapp}?text=${encodeURIComponent(MENSAJE)}`

const OFREZCO = [
  {
    titulo: 'Recorridos 3D',
    texto: 'Sus clientes ven el edificio, eligen un piso, lo miran desde arriba y caminan por el departamento. Lo armo a partir de los planos.',
  },
  {
    titulo: 'Páginas web',
    texto: 'La página del proyecto con planos, ubicación y un botón que lleva las consultas directo a su equipo de ventas.',
  },
  {
    titulo: 'Sistemas a medida',
    texto: 'Herramientas para lo que hoy llevan en hojas de cálculo: departamentos disponibles, separaciones, clientes y reportes.',
  },
]

function IconoWhatsApp() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3.5 20.5l1.3-4.4A8.6 8.6 0 1 1 8 19.3z" />
      <path d="M9 8.3c-.5 3 3.2 6.9 6.4 6.5l.7-1.7-2-1.1-.9.9c-1.1-.4-2-1.3-2.4-2.4l.9-.9-1-2z" />
    </svg>
  )
}

export default function Pagina() {
  const principal = useRef<HTMLAnchorElement>(null)
  const [fijo, setFijo] = useState(false)

  // El botón fijo aparece cuando el de la portada ya no se ve
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setFijo(!e.isIntersecting && e.boundingClientRect.top < 0))
    io.observe(principal.current!)
    return () => io.disconnect()
  }, [])

  return (
    <>
      <header className="cabecera ancho">
        <a href="/" className="marca">
          Tonny Namoc
        </a>
        <a href="/">Mi portafolio</a>
      </header>

      <main>
        <section className="portada ancho">
          <div className="portada-texto">
            <h1>Que recorran el departamento antes de que exista</h1>
            <p>
              Convierto los planos de su proyecto en un recorrido 3D. Se abre con un enlace, en el celular o en la computadora,
              sin instalar nada.
            </p>
            <a ref={principal} className="boton" href={WHATSAPP} target="_blank" rel="noreferrer">
              <IconoWhatsApp /> Conversemos por WhatsApp
            </a>
          </div>
          <PortadaRecorrido volver="/inmobiliarias/" />
        </section>

        <section className="tinta">
          <div className="ancho ofrezco">
            <h2>Lo que puedo hacer por su proyecto</h2>
            <div>
              {OFREZCO.map((o) => (
                <article key={o.titulo}>
                  <h3>{o.titulo}</h3>
                  <p>{o.texto}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="ancho webs">
          <div className="webs-intro">
            <h2>Páginas que ya están en línea</h2>
            <p>Hechas junto a Shanty Studios para otros rubros. Ábranlas y navéguenlas.</p>
          </div>
          <div className="webs-lista">
            {WEBS.map((w) => (
              <a key={w.nombre} href={w.url} target="_blank" rel="noreferrer">
                <img src={w.img} alt={`Portada de la web de ${w.nombre}`} width={1200} height={750} loading="lazy" />
                <span>
                  <strong>{w.nombre}</strong> {w.rubro}
                </span>
              </a>
            ))}
          </div>
        </section>

        <section className="ancho yo">
          <img src="/img/tonny.webp" alt="Silueta de Tonny Namoc con lentes oscuros" width={1122} height={1402} loading="lazy" />
          <div>
            <h2>Soy Tonny, y trabajo con ustedes de principio a fin</h2>
            <p>
              Soy desarrollador de software, egresado de TECSUP, de Trujillo. También trabajé en producción, reparto y
              atención al cliente, y ahí aprendí a mirar cómo funciona un negocio por dentro antes de proponer algo.
            </p>
            <p>Quien les responde el mensaje es quien hace el trabajo: yo.</p>
            <a className="boton" href={WHATSAPP} target="_blank" rel="noreferrer">
              <IconoWhatsApp /> Escríbanme
            </a>
            <p className="datos">
              <a href={CONTACTO.telefonoHref}>{CONTACTO.telefono}</a>
              <a href={`mailto:${CONTACTO.correo}`}>{CONTACTO.correo}</a>
              <a href={CONTACTO.linkedin} target="_blank" rel="noreferrer">
                LinkedIn
              </a>
            </p>
          </div>
        </section>
      </main>

      <footer className="pie ancho">
        © {new Date().getFullYear()} {CONTACTO.nombreCompleto}. {CONTACTO.ciudad}.
      </footer>

      {/* En celular, el contacto siempre a la mano */}
      <a className={`whatsapp-fijo ${fijo ? 'se-ve' : ''}`} href={WHATSAPP} target="_blank" rel="noreferrer" aria-label="Escribir a Tonny por WhatsApp">
        <IconoWhatsApp /> WhatsApp
      </a>
    </>
  )
}
