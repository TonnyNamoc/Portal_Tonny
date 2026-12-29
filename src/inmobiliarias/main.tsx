import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './estilo.css'
import './maqueta.css'
import Pagina from './Pagina.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Pagina />
  </StrictMode>,
)
