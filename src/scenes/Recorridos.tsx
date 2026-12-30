import Edificio from '../inmobiliarias/Edificio'
import Pisos from '../inmobiliarias/Pisos'
import '../inmobiliarias/portada3d.css'

const ENLACE = '/recorrido/index.html?volver=/'

/**
 * Escena 3 · a todo color. El edificio de muestra sale por detrás del título; el techo se levanta y deja ver el
 * departamento. El recorrido completo vive en /recorrido.
 */
export default function Recorridos() {
  return (
    <section id="recorridos" className="mundo-noche escena-recorridos gutter">
      <span className="eyebrow escena-recorridos-etiqueta">Escena 03 · Recorridos 3D</span>
      <Edificio enlace={ENLACE} className="escena-recorridos-edificio" />
      <div className="escena-recorridos-texto">
        <h2 className="display">
          Entra antes <br />
          de que <span>exista</span>
        </h2>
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
    </section>
  )
}
