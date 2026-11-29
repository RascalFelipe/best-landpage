"use strict";

(() => {
  const section = document.getElementById("economia");
  if (!section) return;
  const slider = section.querySelector("input[type=range]");
  const period = section.querySelector("[data-savings-period]");
  const values = Object.fromEntries(Array.from(section.querySelectorAll("[data-savings]"), node => [node.dataset.savings, node]));
  const cash = section.querySelector(".savings-cash");
  const money = new Intl.NumberFormat("pt-BR", {style: "currency", currency: "BRL", maximumFractionDigits: 2, minimumFractionDigits: 0});
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const daysPerMonth = 20;
  // Illustrative scenario including lesson preparation; not a measured performance claim.
  const dailyManualMinutes = 60, dailyBestMinutes = 10;
  const monthlyBestCost = 250, studentMonthlyTuition = 420;
  const calendarMonths = section.querySelectorAll(".retention-calendar > span");
  const counter = {months: slider.valueAsNumber};
  // Fixed illustrative paid-tool bundle; researched 2026-11-29.
  // Calendly Standard US$12/month: https://community.calendly.com/how-do-i-40/how-does-calendly-work-84
  // Notion Plus US$12/month: https://www.notion.com/releases/2024-06-26
  // Off2Class monthly estimate US$40 = US$24 annual equivalent / 0.60:
  // https://www.off2class.com/pricing/ and https://help.off2class.com/subscription-management
  // R$5.50/USD is an illustrative conversion, not a current FX quote.
  // Quote-only Sponte/Canvas and unknown fees are excluded.
  const monthlyToolCost = (12 + 12 + 40) * 5.5;

  function duration(minutes) {
    const total = Math.round(minutes), rest = total % 60;
    return Math.floor(total / 60) + " h" + (rest ? " " + rest + " min" : "");
  }

  function comparison(months) {
    const external = months * monthlyToolCost;
    const best = months * monthlyBestCost;
    return {external, best, saving: Math.round((external - best) * 100) / 100};
  }

  function draw() {
    const months = counter.months;
    const days = months * daysPerMonth;
    const {external, best, saving} = comparison(months);
    const label = slider.valueAsNumber === 1 ? "1 mês" : slider.valueAsNumber + " meses";
    cash.dataset.savingState = saving > 0 ? "positive" : saving < 0 ? "negative" : "neutral";
    section.querySelector("[data-cost-comparison]").textContent = saving > 0 ? "de economia potencial em " + label : saving < 0 ? "de custo adicional com o BEST em " + label : "de diferença neste cenário";
    values.hours.textContent = "−" + Math.round(days * (dailyManualMinutes - dailyBestMinutes) / 60);
    values.money.textContent = (saving > 0 ? "+" : saving < 0 ? "−" : "") + money.format(Math.abs(saving));
    values.manualTime.textContent = duration(days * dailyManualMinutes);
    values.bestTime.textContent = duration(days * dailyBestMinutes);
    values.manualCost.textContent = money.format(external);
    values.bestCost.textContent = money.format(best);
    values.lostRevenue.textContent = "−" + money.format(months * studentMonthlyTuition);

  }

  function update(animate = false) {
    const target = slider.valueAsNumber;
    const label = target === 1 ? "1 mês" : target + " meses";
    period.textContent = label;
    section.querySelector("[data-retention-period]").textContent = label;
    calendarMonths.forEach((month, index) => { month.hidden = index >= target; });
    const {saving} = comparison(target);
    const result = saving > 0 ? "de economia potencial" : saving < 0 ? "de custo adicional" : "de diferença";
    slider.setAttribute("aria-valuetext", label + ", " + duration(target * daysPerMonth * (dailyManualMinutes - dailyBestMinutes)) + " potencialmente recuperados; " + money.format(Math.abs(saving)) + " " + result + ".");
    slider.style.setProperty("--savings-fill", (target - slider.min) / (slider.max - slider.min) * 100 + "%");
    if (window.gsap && animate && !reducedMotion.matches) {
      window.gsap.to(counter, {months: target, duration: .48, ease: "power2.out", overwrite: true, onUpdate: draw});
    } else {
      window.gsap?.killTweensOf(counter);
      counter.months = target;
      draw();
    }
  }

  slider.disabled = false;
  slider.addEventListener("input", () => update(true));
  reducedMotion.addEventListener("change", () => update(false));
  window.addEventListener("pageshow", () => update(false));
  update(false);
})();
