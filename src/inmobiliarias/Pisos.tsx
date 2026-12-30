/** Enlaces directos a cada piso del recorrido 3D, visto desde arriba. */
export default function Pisos({ volver }: { volver: string }) {
  return (
    <span className="portada-3d-pisos">
      <span>Ir al piso</span>
      {[1, 2, 3].map((p) => (
        <a key={p} href={`/recorrido/index.html?piso=${p}&volver=${volver}`} aria-label={`Ver el piso ${p} desde arriba`}>
          {p}
        </a>
      ))}
    </span>
  )
}
