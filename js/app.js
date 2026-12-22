// Starter appen og sender hvert tryk videre til den rigtige fil.

import { visBrugere, visForside } from "./forside.js";
import { skiftMaaned, visDag } from "./kalender.js";
import { stopNedtaelling } from "./nedtaelling.js";
import { BRUGERE } from "./program.js";
import { lukVindue } from "./skaerm.js";
import { afslut, fortrydAfslut, juster, skiftFlueben, skiftTid, visTraening } from "./traening.js";
import { visVejledning } from "./vejledning.js";

let bruger = null;

// Nøglen er knappens data-handling. Funktionen får knappens øvrige data-felter.
const handlinger = {
  "brugere": visBrugere,
  "vaelg-bruger": ({ id }) => { bruger = BRUGERE.find(b => b.id === id); visForside(bruger); },
  "forside": () => { stopNedtaelling(); visForside(bruger); },
  "maaned": ({ skift }) => skiftMaaned(Number(skift)),
  "vis-dag": ({ dato }) => visDag(dato),
  "start": () => visTraening(bruger),
  "vejledning": ({ id }) => visVejledning(bruger.program.oevelser.find(o => o.id === id)),
  "luk": lukVindue,
  "juster": ({ id, skift }) => juster(id, Number(skift)),
  "flueben": ({ id }) => skiftFlueben(id),
  "tid": ({ id, sekunder }) => skiftTid(id, Number(sekunder)),
  "afslut": afslut,
  "fortryd": fortrydAfslut
};

document.addEventListener("click", e => {
  const knap = e.target.closest("[data-handling]");
  if (knap) handlinger[knap.dataset.handling](knap.dataset);
});

visBrugere();
