"use strict";

(() => {
  const section = document.getElementById("economia");
  if (!section) return;
  const slider = section.querySelector("input[type=range]");
  const period = section.querySelector("[data-savings-period]");
  const values = Object.fromEntries(Array.from(section.querySelectorAll("[data-savings]"), node => [node.dataset.savings, node]));
  const money = new Intl.NumberFormat("pt-BR", {style: "currency", currency: "BRL", maximumFractionDigits: 0, minimumFractionDigits: 0});
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const daysPerMonth = 20;
  const dailyManualMinutes = 40, dailyBestMinutes = 10;
  const monthlyManualCost = 100, monthlyBestCost = 40;
  const platformMonthlyCost = 250, studentMonthlyTuition = 420;
  const monthlyAdditionalCost = platformMonthlyCost + monthlyBestCost - monthlyManualCost;
  const calendarMonths = section.querySelectorAll(".retention-calendar > span");
  const counter = {months: slider.valueAsNumber};

  function duration(minutes) {
    const total = Math.round(minutes);
    const rest = total % 60;
    return Math.floor(total / 60) + " h" + (rest ? " " + rest + " min" : "");
  }

  function draw() {
    const months = counter.months;
    const days = months * daysPerMonth;
    values.hours.textContent = Math.round(days * (dailyManualMinutes - dailyBestMinutes) / 60);
    values.money.textContent = money.format(months * (monthlyManualCost - monthlyBestCost));
    values.manualTime.textContent = duration(days * dailyManualMinutes);
    values.bestTime.textContent = duration(days * dailyBestMinutes);
    values.manualCost.textContent = money.format(months * monthlyManualCost);
    values.bestCost.textContent = money.format(months * monthlyBestCost);
    values.lostRevenue.textContent = money.format(months * studentMonthlyTuition);
    values.platformCost.textContent = money.format(months * platformMonthlyCost);
    values.bestExternalCost.textContent = money.format(months * monthlyBestCost);
    values.totalCost.textContent = money.format(months * (platformMonthlyCost + monthlyBestCost));
    values.oldCost.textContent = money.format(months * monthlyManualCost);
    values.netCost.textContent = money.format(months * monthlyAdditionalCost);
    const retainedMonths = Math.floor(slider.valueAsNumber * monthlyAdditionalCost / studentMonthlyTuition) + 1;
    values.retainedRevenue.textContent = money.format(retainedMonths * studentMonthlyTuition);
  }

  function update(animate) {
    const target = slider.valueAsNumber;
    const label = target === 1 ? "1 mês" : target + " meses";
    period.textContent = label;
    section.querySelector("[data-retention-period]").textContent = label;
    const retainedMonths = Math.floor(target * monthlyAdditionalCost / studentMonthlyTuition) + 1;
    const retainedLabel = retainedMonths === 1 ? "1 mês" : retainedMonths + " meses";
    section.querySelector("[data-retention-payback]").textContent = "Se um aluno ficar " + retainedLabel + " a mais, as mensalidades já superam o custo adicional de " + label + " de BEST.";
    calendarMonths.forEach((month, index) => { month.hidden = index >= target; });
    slider.setAttribute("aria-valuetext", label + ", " + target * daysPerMonth * (dailyManualMinutes - dailyBestMinutes) / 60 + " horas a menos e " + money.format(target * (monthlyManualCost - monthlyBestCost)) + " a menos em assinaturas externas. " + money.format(target * studentMonthlyTuition) + " em receita em risco com uma vaga vazia. Custo adicional do software de " + money.format(target * monthlyAdditionalCost));
    slider.style.setProperty("--savings-fill", (target - slider.min) / (slider.max - slider.min) * 100 + "%");
    if (window.gsap && animate && !reducedMotion.matches) {
      // Retarget the same displayed value, including when a drag reverses mid-count.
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
