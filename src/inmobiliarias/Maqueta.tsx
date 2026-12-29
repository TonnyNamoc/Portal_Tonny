import { useEffect, useRef, useState } from 'react'

/**
 * Maqueta de un piso inventado, dibujada en isométrico con SVG (sin librerías 3D, para que cargue al instante).
 * Medidas en metros: x hacia la derecha, y hacia la izquierda, z hacia arriba. El departamento mide 10 × 8.
 */
const M = 40
const COS = Math.cos(Math.PI / 6)
const pt = (x: number, y: number, z: number) => `${((x - y) * COS * M).toFixed(1)},${((x + y) * 0.5 * M - z * M).toFixed(1)}`
const poli = (...p: [number, number, number][]) => p.map((q) => pt(...q)).join(' ')

const ALTO = 2.6
const MURO = '#efe6d6'
const MADERA = '#a9794b'
const TELA = '#8f9a86'
const BLANCO = '#fbf8f2'
const TINTA = '#3a342d'
const ORO = '#c4a46c'

type Caja = { x: number; y: number; z?: number; w: number; d: number; h: number; c: string }

function Bloque({ x, y, z = 0, w, d, h, c }: Caja) {
  const X = x + w
  const Y = y + d
  const Z = z + h
  const izquierda = poli([x, Y, z], [X, Y, z], [X, Y, Z], [x, Y, Z])
  const derecha = poli([X, y, z], [X, Y, z], [X, Y, Z], [X, y, Z])
  return (
    <g strokeWidth="0.6" strokeLinejoin="round">
      <polygon points={poli([x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z])} fill={c} stroke={c} />
      <polygon points={izquierda} fill={c} stroke={c} />
      <polygon points={izquierda} fill="#1a1714" opacity="0.12" />
      <polygon points={derecha} fill={c} stroke={c} />
      <polygon points={derecha} fill="#1a1714" opacity="0.26" />
    </g>
  )
}

const AMBIENTES = [
  { id: 'sala', nombre: 'Sala comedor', nota: 'La luz entra por el balcón', piso: '#d9bb92', zona: [0, 3.6, 6.4, 8] },
  { id: 'cocina', nombre: 'Cocina', nota: 'Con isla y vista a la sala', piso: '#dcd6ca', zona: [6.4, 3.6, 10, 8] },
  { id: 'principal', nombre: 'Dormitorio principal', nota: 'Cama grande y clóset', piso: '#cfae84', zona: [0, 0, 3.9, 3.6] },
  { id: 'bano', nombre: 'Baño', nota: 'Al centro, para los dos dormitorios', piso: '#cbd3d1', zona: [3.9, 0, 5.8, 3.6] },
  { id: 'segundo', nombre: 'Segundo dormitorio', nota: 'También sirve de estudio', piso: '#cfae84', zona: [5.8, 0, 10, 3.6] },
] as const

/** Un muro largo se parte en tramos cortos para que se ordene bien con los muebles. */
function muro(x: number, y: number, largo: number, eje: 'x' | 'y'): Caja[] {
  const n = Math.ceil(largo / 0.6)
  const t = largo / n
  return Array.from({ length: n }, (_, i) =>
    eje === 'x' ? { x: x + i * t, y: y - 0.06, w: t, d: 0.12, h: 1.05, c: MURO } : { x: x - 0.06, y: y + i * t, w: 0.12, d: t, h: 1.05, c: MURO }
  )
}

const PIEZAS: Caja[] = (
  [
    ...muro(0, 3.6, 2.8, 'x'),
    ...muro(3.7, 3.6, 0.7, 'x'),
    ...muro(5.2, 3.6, 0.8, 'x'),
    ...muro(6.9, 3.6, 3.1, 'x'),
    ...muro(3.9, 0, 3.5, 'y'),
    ...muro(5.8, 0, 3.5, 'y'),
    // Dormitorio principal
    { x: 0.95, y: 0.15, w: 1.9, d: 0.12, h: 1, c: MADERA },
    { x: 1, y: 0.3, w: 1.8, d: 2, h: 0.45, c: BLANCO },
    { x: 1, y: 1.1, z: 0.45, w: 1.8, d: 1.2, h: 0.08, c: TELA },
    { x: 1.1, y: 0.4, z: 0.45, w: 0.7, d: 0.45, h: 0.12, c: '#e6dccb' },
    { x: 2, y: 0.4, z: 0.45, w: 0.7, d: 0.45, h: 0.12, c: '#e6dccb' },
    { x: 0.35, y: 0.3, w: 0.45, d: 0.45, h: 0.45, c: MADERA },
    { x: 3, y: 0.3, w: 0.45, d: 0.45, h: 0.45, c: MADERA },
    // Baño
    { x: 4.1, y: 0.2, w: 1.5, d: 0.8, h: 0.5, c: BLANCO },
    { x: 4.05, y: 1.5, w: 0.6, d: 0.45, h: 0.45, c: BLANCO },
    { x: 4.05, y: 2.4, w: 0.5, d: 0.8, h: 0.8, c: MADERA },
    // Segundo dormitorio
    { x: 8.6, y: 0.3, w: 1.1, d: 2, h: 0.45, c: BLANCO },
    { x: 8.6, y: 1.1, z: 0.45, w: 1.1, d: 1.2, h: 0.08, c: ORO },
    { x: 8.75, y: 0.4, z: 0.45, w: 0.8, d: 0.4, h: 0.12, c: '#e6dccb' },
    { x: 6.1, y: 0.2, w: 1.5, d: 0.6, h: 0.75, c: MADERA },
    { x: 6.6, y: 1, w: 0.5, d: 0.5, h: 0.45, c: TINTA },
    // Sala
    { x: 0.9, y: 5.1, w: 2.4, d: 1.7, h: 0.02, c: '#ece3d3' },
    { x: 0.25, y: 4.7, w: 0.3, d: 2.4, h: 0.85, c: TELA },
    { x: 0.55, y: 4.7, w: 0.7, d: 2.4, h: 0.42, c: TELA },
    { x: 1.8, y: 5.4, w: 0.7, d: 1.1, h: 0.32, c: MADERA },
    // Comedor
    { x: 4.1, y: 5.1, w: 1.1, d: 1.7, h: 0.75, c: MADERA },
    { x: 3.65, y: 5.3, w: 0.4, d: 0.4, h: 0.48, c: TINTA },
    { x: 3.65, y: 6.15, w: 0.4, d: 0.4, h: 0.48, c: TINTA },
    { x: 5.3, y: 5.3, w: 0.4, d: 0.4, h: 0.48, c: TINTA },
    { x: 5.3, y: 6.15, w: 0.4, d: 0.4, h: 0.48, c: TINTA },
    // Cocina
    { x: 7.2, y: 3.7, w: 2.1, d: 0.6, h: 0.9, c: BLANCO },
    { x: 9.3, y: 3.7, w: 0.6, d: 0.65, h: 1.75, c: '#b9bcbb' },
    { x: 7.2, y: 5.6, w: 1.8, d: 0.8, h: 0.9, c: ORO },
    { x: 7.4, y: 6.6, w: 0.35, d: 0.35, h: 0.62, c: TINTA },
    { x: 8.3, y: 6.6, w: 0.35, d: 0.35, h: 0.62, c: TINTA },
    // Planta de la sala
    { x: 0.3, y: 7.4, w: 0.35, d: 0.35, h: 0.35, c: '#b9835a' },
    { x: 0.2, y: 7.3, z: 0.35, w: 0.55, d: 0.55, h: 0.6, c: '#6f8463' },
  ] as Caja[]
).sort((a, b) => a.x + a.w / 2 + a.y + a.d / 2 + (a.z ?? 0) * 0.01 - (b.x + b.w / 2 + b.y + b.d / 2 + (b.z ?? 0) * 0.01))

/** Fachada de un piso: los dos muros que miran al frente, con sus ventanas. */
function Fachada({ z }: { z: number }) {
  const vidrio = '#31404a'
  return (
    <g>
      <polygon points={poli([0, 8, z], [10, 8, z], [10, 8, z + ALTO], [0, 8, z + ALTO])} fill="#e9dfcd" />
      <polygon points={poli([10, 0, z], [10, 8, z], [10, 8, z + ALTO], [10, 0, z + ALTO])} fill="#cdbfa7" />
      {/* Mampara del balcón y ventana de la cocina */}
      <polygon points={poli([0.8, 8, z + 0.05], [4.8, 8, z + 0.05], [4.8, 8, z + 2.2], [0.8, 8, z + 2.2])} fill={vidrio} />
      <polygon points={poli([6.9, 8, z + 0.95], [9.3, 8, z + 0.95], [9.3, 8, z + 2.2], [6.9, 8, z + 2.2])} fill={vidrio} />
      <polygon points={poli([0.8, 8, z + 1.2], [2.8, 8, z + 2.2], [0.8, 8, z + 2.2])} fill="#fff" opacity="0.12" />
      {[
        [0.7, 2.8],
        [4.6, 7.2],
      ].map(([a, b]) => (
        <polygon key={a} points={poli([10, a, z + 0.8], [10, b, z + 0.8], [10, b, z + 2.2], [10, a, z + 2.2])} fill={vidrio} />
      ))}
      {/* Línea de losa */}
      <polygon points={poli([0, 8, z + ALTO - 0.16], [10, 8, z + ALTO - 0.16], [10, 8, z + ALTO], [0, 8, z + ALTO])} fill="#fbf8f2" />
      <polygon points={poli([10, 0, z + ALTO - 0.16], [10, 8, z + ALTO - 0.16], [10, 8, z + ALTO], [10, 0, z + ALTO])} fill="#e2d7c3" />
      <Balcon z={z} />
    </g>
  )
}

function Balcon({ z }: { z: number }) {
  return (
    <g>
      <Bloque x={0.6} y={8} z={z - 0.16} w={4.4} d={1.2} h={0.16} c={BLANCO} />
      <polygon points={poli([0.6, 9.2, z], [5, 9.2, z], [5, 9.2, z + 1], [0.6, 9.2, z + 1])} fill="#a9bcc2" opacity="0.4" />
      <polygon points={poli([5, 8, z], [5, 9.2, z], [5, 9.2, z + 1], [5, 8, z + 1])} fill="#8ca1a8" opacity="0.45" />
      <polyline points={poli([0.6, 9.2, z + 1], [5, 9.2, z + 1], [5, 8, z + 1])} fill="none" stroke={TINTA} strokeWidth="2" />
    </g>
  )
}

export default function Maqueta() {
  const [abierto, setAbierto] = useState(false)
  const [activo, setActivo] = useState<string | null>(null)

  const figura = useRef<HTMLElement>(null)

  // Se abre sola una vez, poco después de entrar en pantalla: primero se ve el edificio completo
  useEffect(() => {
    let t = 0
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        t = window.setTimeout(() => setAbierto(true), 1300)
      },
      { threshold: 0.3 }
    )
    io.observe(figura.current!)
    return () => {
      io.disconnect()
      window.clearTimeout(t)
    }
  }, [])

  const elegir = (id: string) => {
    setAbierto(true)
    setActivo((a) => (a === id ? null : id))
  }
  const ambiente = AMBIENTES.find((a) => a.id === activo)

  return (
    <figure ref={figura} className={`maqueta ${abierto ? 'esta-abierta' : ''}`}>
      <svg viewBox="-345 -170 710 760" role="img" aria-label="Maqueta de un edificio de muestra: el piso superior se levanta y se ve un departamento amoblado de dos dormitorios">
        <polygon points={poli([-0.6, -0.6, -ALTO * 2], [10.7, -0.6, -ALTO * 2], [10.7, 9.7, -ALTO * 2], [-0.6, 9.7, -ALTO * 2])} fill="#000" opacity="0.1" />
        <Fachada z={-ALTO * 2} />
        <Fachada z={-ALTO} />

        {/* El departamento */}
        <g>
          {AMBIENTES.map((a) => {
            const [x0, y0, x1, y1] = a.zona
            return (
              <polygon
                key={a.id}
                className={`ambiente ${activo === a.id ? 'es-activo' : ''}`}
                points={poli([x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0])}
                style={{ fill: activo === a.id ? '#e2b04a' : a.piso }}
                onClick={() => elegir(a.id)}
              />
            )
          })}
          {/* Muros del fondo, completos y con ventanas */}
          <polygon points={poli([0, 0, 0], [0, 8, 0], [0, 8, ALTO], [0, 0, ALTO])} fill="#dccfb8" />
          <polygon points={poli([0, 0, 0], [10, 0, 0], [10, 0, ALTO], [0, 0, ALTO])} fill="#eae0ce" />
          <polygon points={poli([1.1, 0, 1.2], [2.7, 0, 1.2], [2.7, 0, 2.2], [1.1, 0, 2.2])} fill="#c4d8de" />
          <polygon points={poli([6.2, 0, 1.2], [8.2, 0, 1.2], [8.2, 0, 2.2], [6.2, 0, 2.2])} fill="#c4d8de" />
          <polygon points={poli([0, 5.2, 1.3], [0, 6.6, 1.3], [0, 6.6, 2.1], [0, 5.2, 2.1])} fill={ORO} />
          <g pointerEvents="none">
            {PIEZAS.map((p, i) => (
              <Bloque key={i} {...p} />
            ))}
            <Bloque x={0} y={7.94} w={0.8} d={0.12} h={0.25} c={MURO} />
            <Bloque x={4.8} y={7.94} w={5.2} d={0.12} h={0.25} c={MURO} />
            <Bloque x={9.94} y={0} w={0.12} d={8.06} h={0.25} c={MURO} />
            <Balcon z={0} />
          </g>
        </g>

        {/* Lo que se levanta: fachada de este piso y techo */}
        <g className="maqueta-techo">
          <Fachada z={0} />
          <Bloque x={-0.15} y={-0.15} z={ALTO} w={10.3} d={8.3} h={0.22} c={BLANCO} />
          <Bloque x={6.4} y={0.9} z={ALTO + 0.22} w={2.4} d={2.2} h={1} c="#e4d9c5" />
        </g>
      </svg>

      <figcaption>
        <p className="maqueta-nota" aria-live="polite">
          {ambiente ? (
            <>
              <strong>{ambiente.nombre}.</strong> {ambiente.nota}.
            </>
          ) : (
            'Edificio de muestra. Se puede tocar cada ambiente.'
          )}
        </p>
        <div className="maqueta-botones">
          {AMBIENTES.map((a) => (
            <button key={a.id} type="button" aria-pressed={activo === a.id} onClick={() => elegir(a.id)}>
              {a.nombre}
            </button>
          ))}
          <button
            type="button"
            className="maqueta-abrir"
            onClick={() => {
              setAbierto((v) => !v)
              setActivo(null)
            }}
          >
            {abierto ? 'Poner el techo' : 'Quitar el techo'}
          </button>
        </div>
      </figcaption>
    </figure>
  )
}
