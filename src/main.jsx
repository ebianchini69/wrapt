import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import Landing from './Landing.jsx'
import { DEMOS } from './demos.js'

// IMPORTANTE: la landing NON deve importare App.jsx, perché App carica styles.css
// (il CSS del regalo a tutto schermo, con `body { overflow: hidden }`) che
// bloccherebbe lo scroll della landing. Quindi App si carica in modo "lazy"
// SOLO quando l'URL chiede una demo (?demo=...).
let params = new URLSearchParams("")
try { params = new URLSearchParams(window.location.search) } catch (e) { /* */ }
const demoKey = params.get('demo')
const demo = demoKey && DEMOS[demoKey] ? DEMOS[demoKey] : null

// Rotte:
//   ?crea               → schermata "crea un nuovo regalo" (scegli occasione)
//   ?demo=<chiave>      → una demo
//   ?g=<id>             → un regalo (visualizzazione)
//   ?modifica           → l'editor (theme builder + foto/canzoni…)
// Tutto il resto → la landing. App/Create si caricano "lazy" (App porta con sé
// styles.css con body{overflow:hidden}: NON deve toccare la landing, che scorre).
const isCreate = params.has('crea')
const isApp = !!demo || params.has('g') || params.has('modifica')

const root = createRoot(document.getElementById('root'))

if (isCreate) {
  import('./product/Create.jsx').then(({ default: Create }) => {
    root.render(<StrictMode><Create /></StrictMode>)
  })
} else if (isApp) {
  import('./App.jsx').then(({ default: App }) => {
    root.render(<StrictMode><App demo={demo} /></StrictMode>)
  })
} else {
  root.render(<StrictMode><Landing /></StrictMode>)
}
