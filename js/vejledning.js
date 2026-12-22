// Vinduet, der viser, hvordan en øvelse laves.

import { visVindue } from "./skaerm.js";

export function visVejledning(oevelse) {
  visVindue(`
    <img class="medie" src="${oevelse.medie}" alt="Sådan laver du ${oevelse.navn}">
    <h2 id="vejledning-titel">${oevelse.navn}</h2>
    <p class="fokus">${oevelse.fokus}</p>
    <ol>${oevelse.trin.map(t => `<li>${t}</li>`).join("")}</ol>
  `);
}
