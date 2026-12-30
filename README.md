# Portafolio de Tonny Namoc

Mi portafolio web, con un recorrido 3D de muestra y una página para inmobiliarias.

**En línea:** https://portal-tonny-io5q.vercel.app/

## Qué hay

- **Portafolio** (`/`): proyectos, webs, habilidades, certificados y contacto. Tiene dos estilos, Cine y Gala.
- **Página para inmobiliarias** (`/inmobiliarias/`): recorridos 3D, páginas web y sistemas a medida.
- **Recorrido 3D** (`/recorrido/index.html`): un edificio inventado que se puede girar, abrir por pisos y caminar por dentro.

## Tecnologías

React, TypeScript, Vite, Tailwind CSS y GSAP. El recorrido 3D usa three.js.

## Cómo correrlo

```bash
npm install
npm run dev
```

`npm run build` genera la versión publicable en `dist/` y `npm run lint` revisa el código.

## Dónde está cada cosa

- `src/lib/data.ts`: textos, proyectos y datos de contacto.
- `src/scenes/`: las secciones del portafolio.
- `src/inmobiliarias/`: la página para inmobiliarias.
- `public/recorrido/`: el recorrido 3D ya compilado, con las licencias de lo que usa.

El recorrido acepta `?piso=1`, `2` o `3` para abrir en un piso, y `?volver=/ruta` para mostrar el botón de regreso.
