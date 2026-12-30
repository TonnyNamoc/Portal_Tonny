import PortadaRecorrido from '../inmobiliarias/PortadaRecorrido'
import '../inmobiliarias/portada3d.css'

/**
 * Escena 3 · noche. Un edificio de muestra en 3D. La portada muestra el edificio y el piso sin techo; el recorrido completo vive en /recorrido.
 */
export default function Recorridos() {
  return (
    <section id="recorridos" className="mundo-noche relative overflow-hidden gutter py-24 lg:py-28">
      <div className="mx-auto grid max-w-[1320px] items-center gap-12 lg:min-h-[calc(100svh-14rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div className="grid justify-items-start gap-6">
          <span className="eyebrow text-niebla">Escena 03 · Recorridos 3D</span>
          <h2 className="display text-[clamp(56px,7.4vw,118px)] text-cal">
            Entra antes de que <span style={{ color: 'var(--totora)' }}>exista</span>
          </h2>
          <p className="max-w-[42ch] text-lg text-niebla">
            Convierto planos en departamentos que se pueden recorrer desde el celular. Este edificio es inventado: entra y camina
            por dentro.
          </p>
          <a className="btn" href="/inmobiliarias/">
            Ver para inmobiliarias <span aria-hidden="true">→</span>
          </a>
        </div>
        <PortadaRecorrido volver="/" />
      </div>
    </section>
  )
}
