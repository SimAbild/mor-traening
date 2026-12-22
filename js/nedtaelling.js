// Nedtælling med lyd og tændt skærm. Kender ikke til øvelser eller HTML:
// den, der starter tiden, får besked gennem vedTik, vedStop og vedFaerdig.

let aktiv = null;       // { id, slut, interval, vedTik, vedStop, vedFaerdig }
let lyd = null;
let skaermlaas = null;

export const taellerNed = id => aktiv?.id === id;

// Skal kaldes direkte fra et tryk, ellers tillader iPhone ikke lyd
export function startNedtaelling({ id, sekunder, vedTik, vedStop, vedFaerdig }) {
  stopNedtaelling();
  aktiv = {
    id, vedTik, vedStop, vedFaerdig,
    // Vi gemmer sluttidspunktet, så tiden passer, selv om skærmen har været slukket.
    slut: Date.now() + sekunder * 1000,
    interval: setInterval(opdater, 250)
  };
  klargoerLyd();
  holdSkaermTaendt();
  opdater();
}

export function stopNedtaelling() {
  if (!aktiv) return;
  const { interval, vedStop } = aktiv;
  clearInterval(interval);
  aktiv = null;
  skaermlaas?.release().catch(() => {});
  skaermlaas = null;
  vedStop();
}

function opdater() {
  if (!aktiv) return;
  const tilbage = Math.ceil((aktiv.slut - Date.now()) / 1000);
  if (tilbage > 0) {
    aktiv.vedTik(tilbage);
    return;
  }
  const { vedFaerdig } = aktiv;
  stopNedtaelling();
  spilLyd();
  vedFaerdig();
}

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
    if (aktiv && !skaermlaas) skaermlaas = laas; else laas.release();
  } catch { /* ældre iPhones understøtter det ikke */ }
}

// Telefonen slipper skærmlåsen, når appen er i baggrunden, så den skal hentes igen
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState !== "visible" || !aktiv) return;
  skaermlaas = null;
  opdater();
  if (aktiv) holdSkaermTaendt();
});
