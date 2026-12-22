// Al lagring ligger her. Vil du senere bruge en database,
// er det kun denne fil, der skal skiftes ud.

export const Lager = {
  hent(noegle, standard) {
    try {
      return JSON.parse(localStorage.getItem(noegle)) ?? standard;
    } catch {
      return standard;
    }
  },

  gem(noegle, vaerdi) {
    try {
      localStorage.setItem(noegle, JSON.stringify(vaerdi));
      return true;
    } catch {
      return false;
    }
  },

  // Hvad hun nåede hver dag: { "2026-12-22": { sideplanke: {...} } }
  historik(brugerId) {
    return this.hent(`traening:${brugerId}:historik`, {});
  },

  // resultat = null fjerner dagen igen
  gemDag(brugerId, dato, resultat) {
    const historik = this.historik(brugerId);
    if (resultat) historik[dato] = resultat; else delete historik[dato];
    return this.gem(`traening:${brugerId}:historik`, historik);
  },

  // Hendes egne mål: { sideplanke: 35 }
  maal(brugerId) {
    return this.hent(`traening:${brugerId}:maal`, {});
  },

  gemMaal(brugerId, oevelseId, vaerdi) {
    return this.gem(`traening:${brugerId}:maal`, { ...this.maal(brugerId), [oevelseId]: vaerdi });
  },

  // Dagens flueben gemmes løbende, så intet går tabt, hvis appen lukkes.
  flueben(brugerId, dato) {
    const kladde = this.hent(`traening:${brugerId}:kladde`, null);
    return kladde?.dato === dato ? kladde.flueben : [];
  },

  gemFlueben(brugerId, dato, flueben) {
    return this.gem(`traening:${brugerId}:kladde`, { dato, flueben });
  }
};
