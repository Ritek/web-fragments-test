import './style.css'
import { initializeWebFragments } from "web-fragments";

initializeWebFragments();

document.querySelector<HTMLDivElement>('#app')!.innerHTML = `
  <div>
    <web-fragment fragment-id="party-button"></web-fragment>
  </div>
`

