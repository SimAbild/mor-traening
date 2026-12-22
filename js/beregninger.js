// Rene beregninger: intet HTML og ingen lagring. Derfor er de lette at teste.

/* ---------- Dato ---------- */

// Lokal dato. toISOString() bruger UTC og kan give den forkerte dag om natten.
export function datoTekst(dato) {
  const maaned = String(dato.getMonth() + 1).padStart(2, "0");
  const dag = String(dato.getDate()).padStart(2, "0");
  return `${dato.getFullYear()}-${maaned}-${dag}`;
}

export const iDag = () => datoTekst(new Date());

// Hvor mange tomme felter kalenderen har før den 1., når ugen starter mandag
export function tommeFelter(aar, maaned) {
  const soendagFoerst = new Date(aar, maaned, 1).getDay();
  return (soendagFoerst + 6) % 7;
}

export const antalDage = (aar, maaned) => new Date(aar, maaned + 1, 0).getDate();

/* ---------- Mål ---------- */

const hoejst = oevelse => oevelse.hoejst ?? Infinity;

// Hendes eget tal, eller startværdien fra program.js. Aldrig over øvelsens grænse
export function maalFor(oevelse, egneMaal) {
  const tal = egneMaal[oevelse.id] ?? oevelse.sekunder ?? oevelse.gentagelser;
  return Math.min(tal, hoejst(oevelse));
}

// skift er 1 eller -1
export function justeretMaal(oevelse, tal, skift) {
  const oensket = Math.max(oevelse.spring, tal + skift * oevelse.spring);
  return Math.min(oensket, hoejst(oevelse));
}

export function tidTekst(sekunder) {
  if (sekunder < 60) return `${sekunder} sek`;
  return `${Math.floor(sekunder / 60)}:${String(sekunder % 60).padStart(2, "0")}`;
}

export function maalTekst(oevelse, tal) {
  if (!oevelse.sekunder) return `${tal} gange`;
  if (tal < 60) return `${tal} sek`;
  return tal % 60 === 0 ? `${tal / 60} min` : `${tidTekst(tal)} min`;
}

/* ---------- Sæt og resultater ---------- */

// Ét element pr. flueben, fx "Sæt 1 · Venstre". Id'et gemmes på telefonen, så formatet må ikke ændres.
export function saetFor(oevelse) {
  const sider = oevelse.sider ? ["Venstre", "Højre"] : [""];
  const resultat = [];
  for (let nr = 1; nr <= oevelse.saet; nr++) {
    for (const side of sider) {
      const nummer = oevelse.saet > 1 ? `Sæt ${nr}` : "";
      resultat.push({
        id: `${oevelse.id}-${nr}-${side}`,
        navn: [nummer, side].filter(Boolean).join(" · ")
      });
    }
  }
  return resultat;
}

// Tager kun de øvelser med, hun faktisk har sat flueben ved
export function dagensResultat(program, egneMaal, flueben) {
  const resultat = {};
  for (const oevelse of program.oevelser) {
    const alle = saetFor(oevelse);
    const faerdige = alle.filter(s => flueben.has(s.id)).length;
    if (faerdige === 0) continue;
    resultat[oevelse.id] = {
      navn: oevelse.navn,
      tekst: maalTekst(oevelse, maalFor(oevelse, egneMaal)),
      faerdige,
      alle: alle.length
    };
  }
  return resultat;
}

// Tæller dage med træning. "2026-12" er de første 7 tegn i datoen.
export function taelDage(historik, dato) {
  const dage = Object.keys(historik);
  const maaned = dato.slice(0, 7);
  return {
    denneMaaned: dage.filter(d => d.startsWith(maaned)).length,
    iAlt: dage.length
  };
}

// Første og seneste resultat for en øvelse, eller null hvis den aldrig er lavet
export function fremgang(historik, oevelseId) {
  // Datoer som "2026-12-22" kan sorteres som almindelig tekst
  const resultater = Object.keys(historik).sort().map(d => historik[d][oevelseId]).filter(Boolean);
  if (resultater.length === 0) return null;
  return {
    foerste: resultater.length > 1 ? resultater[0].tekst : null,
    sidste: resultater.at(-1).tekst
  };
}
