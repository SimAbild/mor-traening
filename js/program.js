// HER RETTER DU PROGRAMMET. Resten af appen tilpasser sig selv.
//
// saet:         antal sæt (pr. side, hvis sider er true)
// sider:        true = flueben til både venstre og højre
// gentagelser:  startværdi. Vises på hvert sæt
// sekunder:     brug i stedet for gentagelser, så kommer der en nedtælling
// spring:       hvor meget − og + ændrer ad gangen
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
      saet: 1,
      sekunder: 600,
      spring: 60,
      medie: "medier/vibrationsbraet.webp",
      fokus: "Bløde knæ, og stå afslappet.",
      trin: [
        "Hold ved noget, når du stiger op.",
        "Stil fødderne i hoftebredde.",
        "Bøj let i knæene, og træk vejret roligt.",
        "Stop før tid, hvis det er ubehageligt."
      ]
    },
    {
      id: "sideplanke",
      navn: "Sideplanke på knæ",
      saet: 3,
      sider: true,
      sekunder: 30,
      spring: 5,
      medie: "medier/sideplanke.webp",
      fokus: "Spænd let i maven, og træk vejret.",
      trin: [
        "Lig på siden med bøjede knæ.",
        "Sæt albuen lige under skulderen.",
        "Løft hoften, så kroppen er lige fra knæ til hoved.",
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
        "Lig på maven, og bøj det ene knæ.",
        "Spænd let i maven.",
        "Løft foden et lille stykke mod loftet.",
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
      fokus: "Ribben over hofter. Ryggen forbliver lang.",
      trin: [
        "Stå i hoftebredde med bløde knæ, uden vægt.",
        "Spænd let i maven.",
        "Skub numsen bagud, som om du lukker en skuffe.",
        "Rejs dig ved at presse hoften frem igen."
      ]
    },
    {
      id: "hoftestraek",
      navn: "Hoftestræk med stol",
      saet: 3,
      sider: true,
      gentagelser: 8,
      spring: 1,
      medie: "medier/hoftestraek.webp",
      fokus: "Mærk strækket foran på hoften.",
      trin: [
        "Stil stolen mod en væg, og hold ved noget.",
        "Sæt den ene fod op på stolen.",
        "Skub hoften roligt frem, og hold det bagerste ben strakt.",
        "Gå langsomt tilbage igen."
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
      fokus: "Stille og roligt. Bøj dig kun lidt.",
      trin: [
        "Stå med hænderne på køkkenbordet.",
        "Bøj dig kun så langt frem, som det er behageligt.",
        "Bøj det ene knæ, mens du roligt strækker det andet ben.",
        "Skift ben langsomt frem og tilbage."
      ]
    }
  ]
};

const BRUGERE = [
  { id: "mor", navn: "Mor", program: PROGRAM }
];
