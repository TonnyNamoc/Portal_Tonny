import Edificio from './Edificio'
import Pisos from './Pisos'

const VOLVER = '/inmobiliarias/'
const ENLACE = `/recorrido/index.html?volver=${VOLVER}`

/** El edificio y las entradas al recorrido 3D, en la portada de /inmobiliarias. */
export default function PortadaRecorrido() {
  return (
    <figure className="portada-3d">
      <Edificio enlace={ENLACE} />
      <figcaption>
        <a href={ENLACE} className="portada-3d-entrar">
          Entrar al recorrido 3D <span aria-hidden="true">→</span>
        </a>
        <Pisos volver={VOLVER} />
      </figcaption>
    </figure>
  )
}
