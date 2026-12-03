// 버튼 둘레 LED 링. 필요: tools.js($, later), audio.js(sfx)

/* =========================================================
   💡 버튼 둘레 LED
   ========================================================= */
const LED_N = 16;
const leds = Array.from({ length: LED_N }, (_, i) => {
  const l = document.createElement("i");
  l.className = "led"; l.style.setProperty("--a", (i * 360 / LED_N) + "deg");
  $("#leds").appendChild(l); return l;
});
let ledTimer;
function ledsOff() { clearTimeout(ledTimer); leds.forEach((l) => l.classList.remove("on")); }
// LED 링은 평소엔 숨어 있다가 레어 이상일 때만 나타남
function ledsShow(on) { $("#leds").classList.toggle("show", on); }
function ledsAll(color, ms) {
  ledsOff(); ledsShow(true);
  leds.forEach((l) => { l.style.setProperty("--lc", color); l.classList.add("on"); });
  if (ms) ledTimer = later(() => { ledsOff(); ledsShow(false); }, ms);
}
// 룰렛처럼 빙글 돌다가 점점 느려짐
function ledSpin(ms) {
  ledsShow(true);
  return new Promise((res) => {
    const start = performance.now(); let i = 0;
    (function step() {
      const p = (performance.now() - start) / ms;
      if (p >= 1) { ledsOff(); return res(); }
      ledsOff();
      for (let k = 0; k < 3; k++) { const l = leds[(i - k + LED_N) % LED_N]; l.style.setProperty("--lc", "#fff6c8"); l.classList.add("on"); }
      sfx.tick(p); i++;
      setTimeout(step, 28 + p * p * 150);
    })();
  });
}
