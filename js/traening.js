// Træningsskærmen: flueben, egne mål, tid og afslutning.

import { dagensResultat, fremgang, iDag, justeretMaal, maalFor, maalTekst, saetFor, tidTekst } from "./beregninger.js";
import { Lager } from "./lager.js";
import { startNedtaelling, stopNedtaelling, taellerNed } from "./nedtaelling.js";
import { findKnap, IKON_FLUEBEN, visSkaerm } from "./skaerm.js";

const KUNNE_IKKE_GEMME = "Kunne ikke gemme på telefonen.";

let bruger = null;
let flueben = new Set();   // de sæt, der er trykket af i dag
let fortryd = null;        // { dato, tidligere, flueben }, hvis man afslutter ved en fejl

const maal = oevelse => maalFor(oevelse, Lager.maal(bruger.id));
const findOevelse = id => bruger.program.oevelser.find(o => o.id === id);

/* ---------- Skærmen ---------- */

export function visTraening(valgtBruger) {
  bruger = valgtBruger;
  flueben = new Set(Lager.flueben(bruger.id, iDag()));
  visSkaerm(`
    <header class="top fast">
      <button class="rund" data-handling="forside" aria-label="Tilbage">‹</button>
      <h1>Træning</h1>
      <span class="status" id="status"></span>
    </header>
    <p class="besked">Gør det ondt, eller snurrer det? Stop øvelsen.</p>
    ${bruger.program.oevelser.map(oevelseKort).join("")}
    <p class="fejl" id="fejl" role="alert"></p>
    <button class="primaer" data-handling="afslut">Afslut træning</button>
  `);
  opdaterStatus();
}

function oevelseKort(oevelse) {
  const { id, navn, note } = oevelse;
  return `
    <section class="kort" data-kort="${id}">
      <button class="oevelse" data-handling="vejledning" data-id="${id}">
        <span class="oevelse-navn">${navn}</span>
        <span class="vis">Se hvordan ›</span>
      </button>
      <div class="juster">
        <button class="rund" data-handling="juster" data-id="${id}" data-skift="-1" aria-label="Mindre, ${navn}">−</button>
        <span class="maal" aria-live="polite">${maalTekst(oevelse, maal(oevelse))}${note ? `<small>${note}</small>` : ""}</span>
        <button class="rund" data-handling="juster" data-id="${id}" data-skift="1" aria-label="Mere, ${navn}">+</button>
      </div>
      ${fremgangHtml(id)}
      ${saetFor(oevelse).map(s => saetHtml(oevelse, s)).join("")}
    </section>`;
}

function fremgangHtml(oevelseId) {
  const resultat = fremgang(Lager.historik(bruger.id), oevelseId);
  if (!resultat) return "";
  const foerste = resultat.foerste ? `Første gang: ${resultat.foerste} · ` : "";
  return `<p class="graa fremgang">${foerste}Sidst: ${resultat.sidste}</p>`;
}

function saetHtml(oevelse, saet) {
  const tal = maal(oevelse);
  const tidKnap = oevelse.sekunder
    ? `<button class="tid" data-handling="tid" data-id="${saet.id}" data-sekunder="${tal}">Start tid</button>`
    : "";
  return `
    <div class="raekke">
      ${tidKnap}
      <button class="saet" data-handling="flueben" data-id="${saet.id}" aria-pressed="${flueben.has(saet.id)}">
        <span class="saet-tekst">
          ${saet.navn ? `<strong>${saet.navn}</strong>` : ""}
          <span>${maalTekst(oevelse, tal)}</span>
        </span>
        <span class="boks">${IKON_FLUEBEN}</span>
      </button>
    </div>`;
}

function opdaterStatus() {
  const status = document.getElementById("status");
  if (!status) return;
  const alle = bruger.program.oevelser.flatMap(saetFor);
  status.textContent = `${alle.filter(s => flueben.has(s.id)).length} af ${alle.length}`;
}

function visFejl(tekst) {
  const fejl = document.getElementById("fejl");
  if (fejl) fejl.textContent = tekst;
}

/* ---------- Flueben, mål og tid ---------- */

export function skiftFlueben(id) {
  if (taellerNed(id)) stopNedtaelling();
  saetFlueben(id, !flueben.has(id));
}

function saetFlueben(id, faerdig) {
  if (faerdig) flueben.add(id); else flueben.delete(id);
  const gemt = Lager.gemFlueben(bruger.id, iDag(), [...flueben]);
  findKnap("flueben", id)?.setAttribute("aria-pressed", faerdig);
  visFejl(gemt ? "" : KUNNE_IKKE_GEMME);
  opdaterStatus();
}

export function juster(oevelseId, skift) {
  const oevelse = findOevelse(oevelseId);
  if (saetFor(oevelse).some(s => taellerNed(s.id))) stopNedtaelling();
  const gemt = Lager.gemMaal(bruger.id, oevelseId, justeretMaal(oevelse, maal(oevelse), skift));

  const kort = document.querySelector(`[data-kort="${oevelseId}"]`);
  kort.outerHTML = oevelseKort(oevelse);
  // Kortet er tegnet igen, så fokus skal tilbage på den samme knap
  document.querySelector(`[data-kort="${oevelseId}"] [data-skift="${skift}"]`).focus({ preventScroll: true });
  visFejl(gemt ? "" : KUNNE_IKKE_GEMME);
}

// Andet tryk på samme knap stopper tiden
export function skiftTid(id, sekunder) {
  if (taellerNed(id)) {
    stopNedtaelling();
    return;
  }
  startNedtaelling({
    id,
    sekunder,
    vedTik: tilbage => visTid(id, tilbage),
    vedStop: () => nulstilTid(id),
    vedFaerdig: () => saetFlueben(id, true)
  });
}

function visTid(id, tilbage) {
  const knap = findKnap("tid", id);
  if (!knap) return;
  knap.classList.add("koerer");
  knap.innerHTML = `${tidTekst(tilbage)}<small>Stop</small>`;
}

function nulstilTid(id) {
  const knap = findKnap("tid", id);
  if (!knap) return;
  knap.classList.remove("koerer");
  knap.textContent = "Start tid";
}

/* ---------- Afslut ---------- */

export function afslut() {
  if (flueben.size === 0) {
    visFejl("Tryk mindst ét flueben først.");
    return;
  }
  const dato = iDag();
  const tidligere = Lager.historik(bruger.id)[dato] ?? null;
  const resultat = dagensResultat(bruger.program, Lager.maal(bruger.id), flueben);
  // Træner hun to gange samme dag, lægges resultaterne sammen til én dag
  if (!Lager.gemDag(bruger.id, dato, { ...tidligere, ...resultat })) {
    visFejl(KUNNE_IKKE_GEMME);
    return;
  }
  stopNedtaelling();
  fortryd = { dato, tidligere, flueben: [...flueben] };
  Lager.gemFlueben(bruger.id, dato, []);
  visFlotKlaret();
}

function visFlotKlaret() {
  visSkaerm(`
    <section class="flot">
      <span class="stort-flueben">${IKON_FLUEBEN}</span>
      <h1>Flot klaret!</h1>
      <p class="graa">Din træning er gemt i kalenderen.</p>
      <button class="primaer" data-handling="forside">Se kalender</button>
      <button class="sekundaer" data-handling="fortryd">Fortryd</button>
    </section>
  `);
}

export function fortrydAfslut() {
  Lager.gemDag(bruger.id, fortryd.dato, fortryd.tidligere);
  Lager.gemFlueben(bruger.id, fortryd.dato, fortryd.flueben);
  visTraening(bruger);
}
