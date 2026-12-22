# Spec: Træningsappen

Status: **Udkast, afventer godkendelse** · 22. december 2026

## 1. Formål
En meget enkel træningsapp til én bruger på iPhone. Hun skal kunne se dagens
øvelser, se hvordan de laves, og trykke dem af uden hjælp.

## 2. Krav

### Findes i dag og skal bevares
| Nr. | Krav | Accepteret når |
|---|---|---|
| K1 | Vælg bruger uden adgangskode | Ét tryk fører til forsiden |
| K2 | Fast program med flueben pr. sæt og side | Flueben er der stadig, hvis appen lukkes samme dag |
| K3 | Mål kan justeres og huskes | 35 sek. i dag giver 35 sek. næste gang |
| K4 | Nedtælling på øvelser med tid | Fluebenet sættes selv, når tiden er gået |
| K5 | Kalender med trænede dage | Et tryk på en blå dag viser resultatet |
| K6 | Tællere for denne måned og i alt | Tallene passer med kalenderen |

### Nye ønsker
| Nr. | Krav | Accepteret når |
|---|---|---|
| N1 | Egne animationer i stedet for YouTube | Alle seks øvelser vises uden YouTube og reklamer |
| N2 | Animationen viser den lette udgave, korrekt udført | Alt under "Skal kunne ses" i `OEVELSER.md` er opfyldt, og Simon har godkendt |
| N3 | Koden er let at læse og ændre | Én fil har ét ansvar, og beregninger har tests |

### Kendte fejl
| Nr. | Fejl |
|---|---|
| F1 | Står appen åben natten over, kan gårsdagens flueben gemmes på den nye dag |
| F2 | Samme øvelse to gange på en dag: kun den sidste gemmes |
| F3 | Tællerne viser dage med træning, ikke antal træninger |
| F4 | Historikken gemmer teksten "35 sek" i stedet for tallet 35 |

### Uden for denne version
Rigtigt login, server og database, grafer, flere programmer og notifikationer.

## 3. Krav til kvalitet
- Tekst på ca. 17 px i øvelserne og store trykflader.
- Hele forsiden kan ses uden at scrolle på iPhone.
- Ingen personlige oplysninger eller helbredsoplysninger i det offentlige repo.
- Data, der allerede er gemt på telefonen, må ikke gå tabt ved en opdatering.

## 4. Beslutninger
| Nr. | Beslutning | Begrundelse | Status |
|---|---|---|---|
| B1 | HTML, CSS og JavaScript uden framework | Simpelt og kræver intet build-step | Gælder |
| B2 | Data gemmes i `localStorage` | Kun én bruger og ingen server | Gælder |
| B3 | JavaScript-moduler (`import`/`export`) | Tydeligt, hvad hver fil afhænger af | Gælder |
| B4 | Danske navne i koden beholdes | Omdøbning giver risiko uden gevinst | Gælder |
| B5 | Animationer tegnes i 2D med 3D-perspektiv af vores eget program | Godkendt prøve, ingen licens og intet at installere | Stilen er godkendt |

## 5. Animationer
| Løsning | Udseende | Vurdering |
|---|---|---|
| **A. Blender, 3D-figur** | Tættest på Hevy: grå figur med røde muskler | Fravalgt. Kræver installation og prøvearbejde |
| **B. 2D-tegning med 3D-perspektiv** | Figur med lys, skygge og røde muskler | **Valgt.** Stilen er godkendt |
| C. Frie tegninger (Everkinetic m.fl., CC BY-SA) | Stregtegning i tre billeder | Mangler de lette udgaver, og kilden skal krediteres |
| D. Købt licens | Kan ligne Hevy meget | Koster penge, og vores udgaver skal findes først |

Regler: Vi kopierer ikke Hevys filer eller tegner dem af. Vi laver vores egen figur.
Animationen gemmes som WebP i loop. Den virker som en GIF, men er skarpere og
fylder typisk mindre.

**Status:** Alle seks er lavet efter `OEVELSER.md`. `animationer/tjek_form.py` kontrollerer formen.

## 6. Kodestruktur
| Fil i `js/` | Ansvar |
|---|---|
| `app.js` | Starter appen og sender hvert tryk videre |
| `program.js` | Øvelserne og brugerne |
| `beregninger.js` | Dato, mål, sæt, fremgang og tællere, uden HTML |
| `lager.js` | Gemmer og henter data |
| `nedtaelling.js` | Tid, lyd og tændt skærm |
| `skaerm.js` | Skifter skærm og åbner vinduet ovenpå |
| `forside.js`, `kalender.js`, `traening.js`, `vejledning.js` | Én skærm eller ét vindue hver |

Beregningerne testes med `npm test`. Appen skal åbnes gennem en webserver, fordi den
bruger moduler: `python -m http.server`.

## 7. Arbejdsproces
1. **Ønske:** Claude interviewer Simon og skriver krav og acceptkriterier her.
2. **Godkendelse:** Simon godkender. Uden godkendelse skrives der ingen kode.
3. **Udvikling:** Egen branch, små commits og tests.
4. **Kontrol:** Tests, `/code-review` og `/verify` i den kørende app.
5. **Pull request:** Simon gennemgår og prøver appen på en telefon.
6. **Prod:** Simon merger til `main`, som er det, brugeren ser.

## 8. Rækkefølge
| Etape | Indhold | Færdig når |
|---|---|---|
| 0 | Arbejdsproces: beskyttet `main`, kort `CLAUDE.md`, automatiske tests | Der kan ikke pushes direkte til `main` |
| 1 | Elephant walks med korrekt udførelse | Simon godkender bevægelsen |
| 2 | Oprydning i koden | Appen virker som før, og tests er grønne |
| 3 | Fejlene F1-F4 | Hver fejl har en test |
| 4 | De sidste fem animationer, og YouTube fjernes | N1 og N2 er opfyldt |
