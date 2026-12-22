// Valg af bruger og forsiden med startknap, kalender og tællere.

import { iDag, taelDage } from "./beregninger.js";
import { visKalender } from "./kalender.js";
import { Lager } from "./lager.js";
import { BRUGERE } from "./program.js";
import { visSkaerm } from "./skaerm.js";

export function visBrugere() {
  visSkaerm(`
    <h1>Brugere</h1>
    ${BRUGERE.map(b => `
      <button class="kort bruger" data-handling="vaelg-bruger" data-id="${b.id}">
        <span class="avatar" aria-hidden="true">${b.navn[0]}</span>
        <span>${b.navn}</span>
        <span class="pil" aria-hidden="true">›</span>
      </button>`).join("")}
  `);
}

export function visForside(bruger) {
  const { navn, program } = bruger;
  const historik = Lager.historik(bruger.id);
  const traenetIDag = iDag() in historik;
  const iGang = Lager.flueben(bruger.id, iDag()).length > 0;
  const knapTekst = iGang ? "Fortsæt træning" : traenetIDag ? "Træn igen" : "Start træning";
  const status = traenetIDag ? "Trænet i dag. Flot!" : `${program.oevelser.length} øvelser`;

  visSkaerm(`
    <header class="top">
      <button class="rund" data-handling="brugere" aria-label="Tilbage til brugere">‹</button>
      <h1>Hej ${navn}</h1>
    </header>
    <section class="kort">
      <div class="program">
        <h2>${program.navn}</h2>
        <p class="graa">${status}</p>
      </div>
      <button class="primaer" data-handling="start">${knapTekst}</button>
    </section>
    <section class="kort" id="kalender"></section>
    ${taellereHtml(historik)}
  `, "forside");
  visKalender(bruger.id);
}

function taellereHtml(historik) {
  const { denneMaaned, iAlt } = taelDage(historik, iDag());
  return `
    <section class="kort taellere">
      <p><strong>${denneMaaned}</strong>Denne måned</p>
      <p><strong>${iAlt}</strong>I alt</p>
    </section>`;
}
