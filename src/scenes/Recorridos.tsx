import Maqueta from '../inmobiliarias/Maqueta'
import '../inmobiliarias/maqueta.css'

/**
 * Escena 3 · noche. Un edificio de muestra que se abre al llegar: el techo se levanta y se ve el departamento.
 * Es la misma maqueta de /inmobiliarias, vestida con los colores del modo que esté activo.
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
            Convierto planos en departamentos que se pueden recorrer desde el celular. Este edificio es inventado: toca un ambiente
            para verlo.
          </p>
          <a className="btn" href="/inmobiliarias/">
            Ver para inmobiliarias <span aria-hidden="true">→</span>
          </a>
        </div>
        <Maqueta />
      </div>
    </section>
  )
}
