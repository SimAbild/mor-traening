// Det eneste sted, der skifter skærm og åbner vinduet ovenpå.

const app = document.getElementById("app");
const vindue = document.getElementById("vejledning");

export const IKON_FLUEBEN = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`;

export function visSkaerm(html, klasse = "") {
  app.className = klasse;
  app.innerHTML = html;
  window.scrollTo(0, 0);
}

export const findKnap = (handling, id) =>
  app.querySelector(`[data-handling="${handling}"][data-id="${id}"]`);

export function visVindue(html) {
  vindue.innerHTML = `${html}<button class="primaer" data-handling="luk">Luk</button>`;
  vindue.showModal();
  vindue.scrollTop = 0;
}

export const lukVindue = () => vindue.close();

vindue.addEventListener("close", () => { vindue.innerHTML = ""; });
