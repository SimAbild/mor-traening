import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";

import {
  antalDage, dagensResultat, datoTekst, fremgang, justeretMaal, maalFor, maalTekst, saetFor, taelDage, tidTekst, tommeFelter
} from "../js/beregninger.js";
import { BRUGERE } from "../js/program.js";

const planke = { id: "planke", navn: "Planke", saet: 2, sider: true, sekunder: 10, spring: 5 };
const boej = { id: "boej", navn: "Bøj", saet: 1, gentagelser: 8, spring: 1 };
const braet = { id: "braet", navn: "Bræt", saet: 3, sekunder: 60, spring: 15, hoejst: 60 };

test("datoen er lokal, også lige efter midnat", () => {
  assert.equal(datoTekst(new Date(2026, 0, 5, 0, 30)), "2026-01-05");
});

test("kalenderen starter på en mandag", () => {
  assert.equal(tommeFelter(2026, 10), 6);   // 1. november 2026 er en søndag
  assert.equal(tommeFelter(2026, 5), 0);    // 1. juni 2026 er en mandag
  assert.equal(antalDage(2028, 1), 29);     // skudår
});

test("målet er startværdien, indtil hun vælger sit eget", () => {
  assert.equal(maalFor(planke, {}), 10);
  assert.equal(maalFor(planke, { planke: 35 }), 35);
  assert.equal(maalFor(boej, {}), 8);
});

test("et gammelt gemt tal kan ikke komme over loftet", () => {
  assert.equal(maalFor(braet, { braet: 540 }), 60);
  assert.equal(justeretMaal(braet, 60, 1), 60);
});

test("målet kan ikke komme under ét spring", () => {
  assert.equal(justeretMaal(planke, 5, -1), 5);
  assert.equal(justeretMaal(planke, 10, 1), 15);
});

test("tid og antal vises som tekst", () => {
  assert.equal(tidTekst(59), "59 sek");
  assert.equal(tidTekst(65), "1:05");
  assert.equal(maalTekst(planke, 60), "1 min");
  assert.equal(maalTekst(planke, 90), "1:30 min");
  assert.equal(maalTekst(boej, 8), "8 gange");
});

test("der er ét flueben pr. sæt og side", () => {
  assert.deepEqual(saetFor(planke).map(s => s.navn), ["Sæt 1 · Venstre", "Sæt 1 · Højre", "Sæt 2 · Venstre", "Sæt 2 · Højre"]);
  assert.deepEqual(saetFor(boej), [{ id: "boej-1-", navn: "" }]);
});

test("resultatet har kun øvelser med flueben", () => {
  const resultat = dagensResultat({ oevelser: [planke, boej] }, { planke: 15 }, new Set(["planke-1-Venstre"]));
  assert.deepEqual(resultat, { planke: { navn: "Planke", tekst: "15 sek", faerdige: 1, alle: 4 } });
});

test("dage tælles for måneden og i alt", () => {
  const historik = { "2025-12-01": {}, "2026-11-30": {}, "2026-12-01": {}, "2026-12-22": {} };
  assert.deepEqual(taelDage(historik, "2026-12-23"), { denneMaaned: 2, iAlt: 4 });
});

test("fremgang viser første og seneste resultat", () => {
  const historik = { "2026-12-22": { planke: { tekst: "20 sek" } }, "2026-12-01": { planke: { tekst: "10 sek" } } };
  assert.deepEqual(fremgang(historik, "planke"), { foerste: "10 sek", sidste: "20 sek" });
  assert.deepEqual(fremgang({ "2026-12-01": historik["2026-12-01"] }, "planke"), { foerste: null, sidste: "10 sek" });
  assert.equal(fremgang(historik, "boej"), null);
});

test("programmet er gyldigt", () => {
  for (const { program } of BRUGERE) {
    const ider = program.oevelser.map(o => o.id);
    assert.equal(new Set(ider).size, ider.length, "to øvelser har samme id");
    for (const o of program.oevelser) {
      assert.ok(o.sekunder || o.gentagelser, `${o.id} mangler sekunder eller gentagelser`);
      assert.ok(o.saet > 0 && o.spring > 0 && o.fokus && o.trin.length, `${o.id} mangler et felt`);
      assert.ok(existsSync(new URL(`../${o.medie}`, import.meta.url)), `${o.medie} findes ikke`);
    }
  }
});
