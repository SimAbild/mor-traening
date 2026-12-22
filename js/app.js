const app = document.getElementById("app");
const vejledning = document.getElementById("vejledning");

let bruger = null;
let flueben = new Set();   // de sæt, der er trykket af i dag
let vistMaaned = null;     // den måned, kalenderen viser
let nedtaelling = null;    // { id, sekunder, slut, interval }
let fortryd = null;        // bruges, hvis man afslutter ved en fejl
let lyd = null;
let skaermlaas = null;

const IKON_FLUEBEN = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`;

/* ---------- Hjælpere ---------- */

// Lokal dato. toISOString() bruger UTC og kan give den forkerte dag om natten.
function datoTekst(dato) {
  const maaned = String(dato.getMonth() + 1).padStart(2, "0");
  const dag = String(dato.getDate()).padStart(2, "0");
  return `${dato.getFullYear()}-${maaned}-${dag}`;
}

const iDag = () => datoTekst(new Date());

function tidTekst(sekunder) {
  if (sekunder >= 60) {
    return `${Math.floor(sekunder / 60)}:${String(sekunder % 60).padStart(2, "0")}`;
  }
  return `${sekunder} sek`;
}

// Hendes eget tal, eller startværdien fra program.js
const vaerdi = oevelse =>
  Lager.maal(bruger.id)[oevelse.id] ?? oevelse.sekunder ?? oevelse.gentagelser;

function maalTekst(oevelse, tal) {
  if (!oevelse.sekunder) return `${tal} gange`;
  if (tal < 60) return `${tal} sek`;
  return tal % 60 === 0 ? `${tal / 60} min` : `${tidTekst(tal)} min`;
}

// Laver én række pr. flueben, fx "Sæt 1 · Venstre"
function raekker(oevelse) {
  const resultat = [];
  for (let nr = 1; nr <= oevelse.saet; nr++) {
    for (const side of oevelse.sider ? ["Venstre", "Højre"] : [""]) {
      const dele = [];
      if (oevelse.saet > 1) dele.push(`Sæt ${nr}`);
      if (side) dele.push(side);
      resultat.push({ id: `${oevelse.id}-${nr}-${side}`, navn: dele.join(" · ") });
    }
  }
  return resultat;
}

const alleRaekker = () => bruger.program.oevelser.flatMap(raekker);

function visSkaerm(html) {
  app.innerHTML = html;
  window.scrollTo(0, 0);
}

/* ---------- Skærm 1: Brugere ---------- */

function visBrugere() {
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

/* ---------- Skærm 2: Start og kalender ---------- */

function visForside() {
  const nu = new Date();
  vistMaaned = new Date(nu.getFullYear(), nu.getMonth(), 1);
  const traenetIDag = iDag() in Lager.historik(bruger.id);
  const iGang = Lager.flueben(bruger.id, iDag()).length > 0;
  const knapTekst = iGang ? "Fortsæt træning" : traenetIDag ? "Træn igen" : "Start træning";

  visSkaerm(`
    <header class="top">
      <button class="rund" data-handling="brugere" aria-label="Tilbage til brugere">‹</button>
      <h1>Hej ${bruger.navn}</h1>
    </header>
    <section class="kort">
      <h2>${bruger.program.navn}</h2>
      <p class="graa">${traenetIDag ? "Du har trænet i dag. Flot!" : `${bruger.program.oevelser.length} øvelser`}</p>
      <button class="primaer" data-handling="start">${knapTekst}</button>
    </section>
    <section class="kort" id="kalender"></section>
    ${taellereHtml()}
  `);
  tegnKalender();
}

// Tæller dage med træning. "2026-12" er de første 7 tegn i datoen.
function taellereHtml() {
  const dage = Object.keys(Lager.historik(bruger.id));
  const denneMaaned = dage.filter(d => d.startsWith(iDag().slice(0, 7))).length;
  return `
    <section class="kort taellere">
      <p><strong>${denneMaaned}</strong>Denne måned</p>
      <p><strong>${dage.length}</strong>I alt</p>
    </section>`;
}

function tegnKalender() {
  const aar = vistMaaned.getFullYear();
  const maaned = vistMaaned.getMonth();
  const antalDage = new Date(aar, maaned + 1, 0).getDate();
  // getDay() starter på søndag (0). Vi flytter, så mandag er 0.
  const tommeFelter = (vistMaaned.getDay() + 6) % 7;
  const historik = Lager.historik(bruger.id);
  const nu = new Date();
  const erNu = aar === nu.getFullYear() && maaned === nu.getMonth();
  const titel = vistMaaned.toLocaleDateString("da-DK", { month: "long", year: "numeric" });

  let felter = `<span></span>`.repeat(tommeFelter);
  for (let dag = 1; dag <= antalDage; dag++) {
    const dato = datoTekst(new Date(aar, maaned, dag));
    const klasser = ["dag"];
    if (dato in historik) klasser.push("traenet");
    if (dato === iDag()) klasser.push("i-dag");
    felter += dato in historik
      ? `<button class="${klasser.join(" ")}" data-handling="vis-dag" data-dato="${dato}" aria-label="${dag}. ${titel}, trænet">${dag}</button>`
      : `<span class="${klasser.join(" ")}">${dag}</span>`;
  }

  document.getElementById("kalender").innerHTML = `
    <div class="maaned">
      <button class="rund" data-handling="maaned" data-skift="-1" aria-label="Forrige måned">‹</button>
      <h2>${titel}</h2>
      <button class="rund" data-handling="maaned" data-skift="1" aria-label="Næste måned" ${erNu ? "disabled" : ""}>›</button>
    </div>
    <div class="gitter ugedage" aria-hidden="true">${["Ma", "Ti", "On", "To", "Fr", "Lø", "Sø"].map(d => `<span>${d}</span>`).join("")}</div>
    <div class="gitter">${felter}</div>
    <p class="graa hjaelp">Tryk på en blå dag for at se, hvad du nåede.</p>
  `;
}

function visDag(dato) {
  const [aar, maaned, dag] = dato.split("-").map(Number);
  const titel = new Date(aar, maaned - 1, dag)
    .toLocaleDateString("da-DK", { weekday: "long", day: "numeric", month: "long" });
  vejledning.innerHTML = `
    <h2 id="vejledning-titel" class="stort-bogstav">${titel}</h2>
    <ul class="resultater">${Object.values(Lager.historik(bruger.id)[dato]).map(r => `
      <li>
        <span>${r.navn}<small>${r.faerdige} af ${r.alle} sæt</small></span>
        <strong>${r.tekst}</strong>
      </li>`).join("")}
    </ul>
    <button class="primaer" data-handling="luk">Luk</button>
  `;
  vejledning.showModal();
}

/* ---------- Skærm 3: Træning ---------- */

function visTraening() {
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
  const maal = maalTekst(oevelse, vaerdi(oevelse));
  return `
    <section class="kort" data-kort="${oevelse.id}">
      <button class="oevelse" data-handling="vejledning" data-id="${oevelse.id}">
        <span class="oevelse-navn">${oevelse.navn}</span>
        <span class="vis">Se hvordan ›</span>
      </button>
      <div class="juster">
        <button class="rund" data-handling="juster" data-id="${oevelse.id}" data-skift="-1" aria-label="Mindre, ${oevelse.navn}">−</button>
        <span class="maal" aria-live="polite">${maal}${oevelse.note ? `<small>${oevelse.note}</small>` : ""}</span>
        <button class="rund" data-handling="juster" data-id="${oevelse.id}" data-skift="1" aria-label="Mere, ${oevelse.navn}">+</button>
      </div>
      ${fremgangHtml(oevelse)}
      ${raekker(oevelse).map(r => raekkeHtml(oevelse, r)).join("")}
    </section>`;
}

function fremgangHtml(oevelse) {
  const historik = Lager.historik(bruger.id);
  // Datoer som "2026-12-22" kan sorteres som almindelig tekst
  const resultater = Object.keys(historik).sort().map(d => historik[d][oevelse.id]).filter(Boolean);
  if (resultater.length === 0) return "";
  const foerste = resultater[0].tekst;
  const sidste = resultater.at(-1).tekst;
  return `<p class="graa fremgang">${resultater.length > 1 ? `Første gang: ${foerste} · ` : ""}Sidst: ${sidste}</p>`;
}

function juster(knap) {
  const oevelse = bruger.program.oevelser.find(o => o.id === knap.dataset.id);
  const skift = Number(knap.dataset.skift);
  const nyVaerdi = Math.max(oevelse.spring, vaerdi(oevelse) + skift * oevelse.spring);
  if (raekker(oevelse).some(r => r.id === nedtaelling?.id)) stopTid();
  const gemt = Lager.gemMaal(bruger.id, oevelse.id, nyVaerdi);
  app.querySelector(`[data-kort="${oevelse.id}"]`).outerHTML = oevelseKort(oevelse);
  // Kortet er tegnet igen, så fokus skal tilbage på den samme knap
  app.querySelector(`[data-handling="juster"][data-id="${oevelse.id}"][data-skift="${skift}"]`).focus({ preventScroll: true });
  visFejl(gemt ? "" : "Kunne ikke gemme på telefonen.");
}

function raekkeHtml(oevelse, raekke) {
  const faerdig = flueben.has(raekke.id);
  const tal = vaerdi(oevelse);
  const flueKnap = `
    <button class="saet" data-handling="flueben" data-id="${raekke.id}" aria-pressed="${faerdig}">
      <span class="saet-tekst">
        ${raekke.navn ? `<strong>${raekke.navn}</strong>` : ""}
        <span>${maalTekst(oevelse, tal)}</span>
      </span>
      <span class="boks">${IKON_FLUEBEN}</span>
    </button>`;
  if (!oevelse.sekunder) return `<div class="raekke">${flueKnap}</div>`;
  return `
    <div class="raekke">
      <button class="tid" data-handling="tid" data-id="${raekke.id}" data-sekunder="${tal}">Start tid</button>
      ${flueKnap}
    </div>`;
}

function saetFlueben(id, faerdig) {
  if (faerdig) flueben.add(id); else flueben.delete(id);
  const gemt = Lager.gemFlueben(bruger.id, iDag(), [...flueben]);
  app.querySelector(`[data-handling="flueben"][data-id="${id}"]`)?.setAttribute("aria-pressed", faerdig);
  visFejl(gemt ? "" : "Kunne ikke gemme på telefonen.");
  opdaterStatus();
}

function opdaterStatus() {
  const status = document.getElementById("status");
  if (!status) return;
  const alle = alleRaekker();
  status.textContent = `${alle.filter(r => flueben.has(r.id)).length} af ${alle.length}`;
}

function visFejl(tekst) {
  const fejl = document.getElementById("fejl");
  if (fejl) fejl.textContent = tekst;
}

// Gemmer kun de øvelser, hun faktisk har sat flueben ved
function dagensResultat() {
  const resultat = {};
  for (const oevelse of bruger.program.oevelser) {
    const alle = raekker(oevelse);
    const faerdige = alle.filter(r => flueben.has(r.id)).length;
    if (faerdige === 0) continue;
    resultat[oevelse.id] = {
      navn: oevelse.navn,
      tekst: maalTekst(oevelse, vaerdi(oevelse)),
      faerdige,
      alle: alle.length
    };
  }
  return resultat;
}

function afslut() {
  if (flueben.size === 0) {
    visFejl("Tryk mindst ét flueben først.");
    return;
  }
  const dato = iDag();
  const tidligere = Lager.historik(bruger.id)[dato] ?? null;
  // Træner hun to gange samme dag, lægges resultaterne sammen til én dag
  if (!Lager.gemDag(bruger.id, dato, { ...tidligere, ...dagensResultat() })) {
    visFejl("Kunne ikke gemme på telefonen.");
    return;
  }
  stopTid();
  fortryd = { dato, tidligere, flueben: [...flueben] };
  Lager.gemFlueben(bruger.id, dato, []);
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

function fortrydAfslut() {
  Lager.gemDag(bruger.id, fortryd.dato, fortryd.tidligere);
  Lager.gemFlueben(bruger.id, fortryd.dato, fortryd.flueben);
  visTraening();
}

/* ---------- Vejledning til en øvelse ---------- */

function medieHtml(oevelse) {
  if (!oevelse.medie) return `<div class="medie tom">Video kommer snart</div>`;
  if (oevelse.medie.youtube) return `<div class="medie youtube"><div id="youtube"></div></div>`;
  if (oevelse.medie.endsWith(".mp4")) {
    // muted + playsinline er nødvendigt for, at iPhone afspiller automatisk
    return `<video class="medie" src="${oevelse.medie}" autoplay loop muted playsinline></video>`;
  }
  return `<img class="medie" src="${oevelse.medie}" alt="Sådan laver du ${oevelse.navn}">`;
}

function visVejledning(id) {
  const oevelse = bruger.program.oevelser.find(o => o.id === id);
  vejledning.innerHTML = `
    ${medieHtml(oevelse)}
    <h2 id="vejledning-titel">${oevelse.navn}</h2>
    <p class="fokus">${oevelse.fokus}</p>
    <ol>${oevelse.trin.map(t => `<li>${t}</li>`).join("")}</ol>
    <button class="primaer" data-handling="luk">Luk</button>
  `;
  vejledning.showModal();
  vejledning.scrollTop = 0;
  if (oevelse.medie?.youtube) startYoutube(oevelse.medie);
}

/* ---------- YouTube ---------- */

let youtubeKlar = null;   // hentes først, når den første video åbnes
let youtubeLoop = null;

function hentYoutube() {
  youtubeKlar ??= new Promise((klar, fejl) => {
    window.onYouTubeIframeAPIReady = klar;
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.onerror = () => { youtubeKlar = null; script.remove(); fejl(); };
    document.head.append(script);
  });
  return youtubeKlar;
}

async function startYoutube({ youtube, fra, til }) {
  const plads = document.getElementById("youtube");
  const visBesked = () => {
    const ramme = vejledning.querySelector(".youtube");
    if (ramme) ramme.outerHTML = `<div class="medie tom">Videoen kan ikke vises lige nu</div>`;
  };
  try {
    await hentYoutube();
  } catch {
    if (plads.isConnected) visBesked();
    return;
  }
  if (!plads.isConnected) return;   // vinduet blev lukket, mens vi ventede

  const afspiller = new YT.Player(plads, {
    host: "https://www.youtube-nocookie.com",
    videoId: youtube,
    playerVars: { start: fra, autoplay: 1, mute: 1, playsinline: 1, rel: 0 },
    events: { onError: visBesked }
  });
  // Gentager kun det stykke, der viser øvelsen, så det virker som en GIF
  clearInterval(youtubeLoop);
  youtubeLoop = setInterval(() => {
    if (afspiller.getCurrentTime?.() >= til) afspiller.seekTo(fra, true);
  }, 300);
}

/* ---------- Nedtælling ---------- */

function startTid(knap) {
  const varSammeKnap = nedtaelling?.id === knap.dataset.id;
  stopTid();
  if (varSammeKnap) return;   // andet tryk på samme knap stopper tiden

  const sekunder = Number(knap.dataset.sekunder);
  nedtaelling = {
    id: knap.dataset.id,
    // Vi gemmer sluttidspunktet, så tiden passer, selv om skærmen har været slukket.
    slut: Date.now() + sekunder * 1000,
    interval: setInterval(opdaterTid, 250)
  };
  klargoerLyd();
  holdSkaermTaendt();
  opdaterTid();
}

function opdaterTid() {
  if (!nedtaelling) return;
  const tilbage = Math.ceil((nedtaelling.slut - Date.now()) / 1000);
  if (tilbage <= 0) {
    const { id } = nedtaelling;
    stopTid();
    spilLyd();
    saetFlueben(id, true);
    return;
  }
  const knap = app.querySelector(`[data-handling="tid"][data-id="${nedtaelling.id}"]`);
  if (knap) {
    knap.classList.add("koerer");
    knap.innerHTML = `${tidTekst(tilbage)}<small>Stop</small>`;
  }
}

function stopTid() {
  if (!nedtaelling) return;
  clearInterval(nedtaelling.interval);
  const knap = app.querySelector(`[data-handling="tid"][data-id="${nedtaelling.id}"]`);
  if (knap) {
    knap.classList.remove("koerer");
    knap.textContent = "Start tid";
  }
  nedtaelling = null;
  skaermlaas?.release().catch(() => {});
  skaermlaas = null;
}

// iPhone tillader kun lyd, hvis den gøres klar under et tryk.
function klargoerLyd() {
  try {
    lyd ??= new AudioContext();
    lyd.resume();
  } catch { /* appen virker også uden lyd */ }
}

function spilLyd() {
  if (lyd?.state !== "running") return;
  const tone = lyd.createOscillator();
  const styrke = lyd.createGain();
  tone.frequency.value = 660;
  styrke.gain.setValueAtTime(0.3, lyd.currentTime);
  styrke.gain.exponentialRampToValueAtTime(0.001, lyd.currentTime + 1);
  tone.connect(styrke).connect(lyd.destination);
  tone.start();
  tone.stop(lyd.currentTime + 1);
}

async function holdSkaermTaendt() {
  try {
    const laas = await navigator.wakeLock.request("screen");
    // Tiden kan være stoppet, mens vi ventede på svar
    if (nedtaelling && !skaermlaas) skaermlaas = laas; else laas.release();
  } catch { /* ældre iPhones understøtter det ikke */ }
}

/* ---------- Tryk ---------- */

const handlinger = {
  "brugere": visBrugere,
  "vaelg-bruger": knap => { bruger = BRUGERE.find(b => b.id === knap.dataset.id); visForside(); },
  "forside": () => { stopTid(); visForside(); },
  "start": visTraening,
  "maaned": knap => { vistMaaned.setMonth(vistMaaned.getMonth() + Number(knap.dataset.skift)); tegnKalender(); },
  "vis-dag": knap => visDag(knap.dataset.dato),
  "juster": juster,
  "vejledning": knap => visVejledning(knap.dataset.id),
  "luk": () => vejledning.close(),
  "flueben": knap => {
    if (nedtaelling?.id === knap.dataset.id) stopTid();
    saetFlueben(knap.dataset.id, !flueben.has(knap.dataset.id));
  },
  "tid": startTid,
  "afslut": afslut,
  "fortryd": fortrydAfslut
};

// Én lytter til alle knapper: data-handling fortæller, hvad der skal ske.
document.addEventListener("click", e => {
  const knap = e.target.closest("[data-handling]");
  if (knap) handlinger[knap.dataset.handling](knap);
});

vejledning.addEventListener("close", () => {
  clearInterval(youtubeLoop);
  vejledning.innerHTML = "";
});

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState !== "visible" || !nedtaelling) return;
  skaermlaas = null;
  opdaterTid();
  if (nedtaelling) holdSkaermTaendt();
});

visBrugere();
