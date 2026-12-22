// Kalenderen på forsiden og vinduet med en enkelt dags resultat.

import { antalDage, datoTekst, iDag, tommeFelter } from "./beregninger.js";
import { Lager } from "./lager.js";
import { visVindue } from "./skaerm.js";

const UGEDAGE = ["Ma", "Ti", "On", "To", "Fr", "Lø", "Sø"];

let brugerId = null;
let vistMaaned = null;     // den 1. i den måned, kalenderen viser

export function visKalender(id) {
  const nu = new Date();
  brugerId = id;
  vistMaaned = new Date(nu.getFullYear(), nu.getMonth(), 1);
  tegnKalender();
}

export function skiftMaaned(skift) {
  vistMaaned.setMonth(vistMaaned.getMonth() + skift);
  tegnKalender();
}

function tegnKalender() {
  const aar = vistMaaned.getFullYear();
  const maaned = vistMaaned.getMonth();
  const erNu = datoTekst(vistMaaned).slice(0, 7) === iDag().slice(0, 7);
  const titel = vistMaaned.toLocaleDateString("da-DK", { month: "long", year: "numeric" });
  const historik = Lager.historik(brugerId);

  const tomme = `<span></span>`.repeat(tommeFelter(aar, maaned));
  const dage = Array.from({ length: antalDage(aar, maaned) }, (_, i) =>
    dagHtml(new Date(aar, maaned, i + 1), titel, historik)).join("");

  document.getElementById("kalender").innerHTML = `
    <div class="maaned">
      <button class="rund" data-handling="maaned" data-skift="-1" aria-label="Forrige måned">‹</button>
      <h2>${titel}</h2>
      <button class="rund" data-handling="maaned" data-skift="1" aria-label="Næste måned" ${erNu ? "disabled" : ""}>›</button>
    </div>
    <div class="gitter ugedage" aria-hidden="true">${UGEDAGE.map(d => `<span>${d}</span>`).join("")}</div>
    <div class="gitter dage">${tomme}${dage}</div>
    <p class="graa hjaelp">Tryk på en blå dag for at se, hvad du nåede.</p>
  `;
}

function dagHtml(dag, titel, historik) {
  const dato = datoTekst(dag);
  const nummer = dag.getDate();
  const traenet = dato in historik;
  const klasser = ["dag", traenet && "traenet", dato === iDag() && "i-dag"].filter(Boolean).join(" ");
  return traenet
    ? `<button class="${klasser}" data-handling="vis-dag" data-dato="${dato}" aria-label="${nummer}. ${titel}, trænet">${nummer}</button>`
    : `<span class="${klasser}">${nummer}</span>`;
}

export function visDag(dato) {
  const [aar, maaned, dag] = dato.split("-").map(Number);
  const titel = new Date(aar, maaned - 1, dag)
    .toLocaleDateString("da-DK", { weekday: "long", day: "numeric", month: "long" });
  const resultater = Object.values(Lager.historik(brugerId)[dato]);
  visVindue(`
    <h2 id="vejledning-titel" class="stort-bogstav">${titel}</h2>
    <ul class="resultater">${resultater.map(r => `
      <li>
        <span>${r.navn}<small>${r.faerdige} af ${r.alle} sæt</small></span>
        <strong>${r.tekst}</strong>
      </li>`).join("")}
    </ul>
  `);
}
