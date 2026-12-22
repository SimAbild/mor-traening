// HER RETTER DU PROGRAMMET. Resten af appen tilpasser sig selv.
//
// saet:         antal sæt (pr. side, hvis sider er true)
// sider:        true = flueben til både venstre og højre
// gentagelser:  startværdi. Vises på hvert sæt
// sekunder:     brug i stedet for gentagelser, så kommer der en nedtælling
// spring:       hvor meget − og + ændrer ad gangen
// hoejst:       øvre grænse for tallet, hvis øvelsen skal have en
//
// Startværdien bruges kun, indtil hun selv trykker − eller +.
// Derefter husker telefonen hendes eget tal.
//
// medie:        fx "medier/sideplanke.webp". Animationerne laves med animationer/lav_animationer.py
//
// Siden er offentlig: skriv ikke efternavn eller helbredsoplysninger her.

const PROGRAM = {
  navn: "Dagens træning",
  oevelser: [
    {
      id: "vibrationsbraet",
      navn: "Vibrationsbræt",
      saet: 3,
      sekunder: 60,
      spring: 15,
      hoejst: 60,
      note: "hold pause imellem",
      medie: "medier/vibrationsbraet.webp",
      fokus: "Bøj tydeligt i knæene, og stå afslappet.",
      trin: [
        "Hold ved noget, når du stiger op.",
        "Stil hele foden på brættet, i hoftebredde.",
        "Bøj knæene, hold ryggen rank, og træk vejret roligt.",
        "Stop før tid, hvis det er ubehageligt."
      ]
    },
    {
      id: "sideplanke",
      navn: "Sideplanke på knæ",
      saet: 3,
      sider: true,
      sekunder: 10,
      spring: 5,
      medie: "medier/sideplanke.webp",
      fokus: "Spænd let i maven, og træk vejret.",
      trin: [
        "Lig på siden med bøjede knæ.",
        "Sæt albuen lige under skulderen.",
        "Før hoften frem og op, til kroppen er lige fra knæ til hoved.",
        "Hold. Du må gerne stoppe før tid."
      ]
    },
    {
      id: "donkey-kicks",
      navn: "Donkey kicks, liggende",
      saet: 3,
      sider: true,
      gentagelser: 8,
      spring: 1,
      medie: "medier/donkey-kicks.webp",
      fokus: "Løft med ballen, ikke med lænden.",
      trin: [
        "Lig på maven, og bøj det ene knæ, så foden peger mod loftet.",
        "Træk navlen let ind, og spænd ballen.",
        "Løft knæet et lille stykke. Hoften bliver i gulvet.",
        "Sænk langsomt ned igen."
      ]
    },
    {
      id: "hinge",
      navn: "Hoftebøjning (RDL)",
      saet: 3,
      gentagelser: 8,
      spring: 1,
      medie: "medier/hinge.webp",
      fokus: "Numsen bagud. Ryggen er lang og svajer ikke.",
      trin: [
        "Stå i hoftebredde med bløde knæ, uden vægt.",
        "Spænd let i maven, og hold ribbenene nede.",
        "Skub numsen bagud, som om du lukker en skuffe.",
        "Stop, når det strækker bag på lårene.",
        "Pres hoften frem, til du står rank. Læn dig ikke tilbage."
      ]
    },
    {
      id: "hoftestraek",
      navn: "Hoftestræk med stol",
      saet: 3,
      sider: true,
      gentagelser: 8,
      spring: 1,
      note: "hold hver i 5 sekunder",
      medie: "medier/hoftestraek.webp",
      fokus: "Halebenet ind først. Så hoften frem.",
      trin: [
        "Stil stolen mod en væg, og hold ved noget.",
        "Sæt den ene fod op på stolen.",
        "Stå rank. Spænd ballen, og træk halebenet ind under dig.",
        "Skub hoften roligt frem uden at svaje. Benet på gulvet er strakt.",
        "Mærk strækket foran på hoften. Hold i 5 sekunder, og gå tilbage."
      ]
    },
    {
      id: "elephant-walks",
      navn: "Elephant walks",
      saet: 3,
      gentagelser: 8,
      spring: 1,
      note: "på hvert ben",
      medie: "medier/elephant-walks.webp",
      fokus: "Benene lodret, og ryggen lang. Stille og roligt.",
      trin: [
        "Stå rank tæt ved køkkenbordet med hoften lige over fødderne.",
        "Bøj overkroppen ind over bordet, og støt på hænderne.",
        "Bøj det ene knæ, mens du roligt strækker det andet ben.",
        "Skift ben langsomt. Pres ikke strækket."
      ]
    }
  ]
};

export const BRUGERE = [
  { id: "mor", navn: "Mor", program: PROGRAM }
];
