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
// medie:        fx "medier/sideplanke.mp4" eller "medier/sideplanke.gif"
//               eller { youtube: "video-id", fra: 14, til: 42 } (sekunder)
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
      medie: { youtube: "OXZTvQvB5_Q", fra: 318, til: 345 },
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
      medie: { youtube: "rQSOhTUM948", fra: 14, til: 42 },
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
      medie: { youtube: "lFz0wn_ssxs", fra: 14, til: 31 },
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
      medie: { youtube: "io-xH6qYAk0", fra: 3, til: 24 },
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
      medie: { youtube: "BwXfH8etSwY", fra: 4, til: 27 },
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
      medie: { youtube: "4FJm-YSAB3M", fra: 33, til: 62 },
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
