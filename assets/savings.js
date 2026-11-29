"use strict";

(() => {
  const section = document.getElementById("economia");
  if (!section) return;
  const slider = section.querySelector("input[type=range]");
  const period = section.querySelector("[data-savings-period]");
  const values = Object.fromEntries(Array.from(section.querySelectorAll("[data-savings]"), node => [node.dataset.savings, node]));
  const inputs = Object.fromEntries(Array.from(section.querySelectorAll("[data-cost-input]"), node => [node.dataset.costInput, node]));
  const tools = Array.from(section.querySelectorAll("[data-cost-tool]"));
  const billing = section.querySelector("[data-cost-billing]");
  const cash = section.querySelector(".savings-cash");
  const money = new Intl.NumberFormat("pt-BR", {style: "currency", currency: "BRL", maximumFractionDigits: 2, minimumFractionDigits: 0});
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const daysPerMonth = 20;
  // Illustrative scenario including lesson preparation; not a measured performance claim.
  const dailyManualMinutes = 60, dailyBestMinutes = 10;
  const monthlyBestCost = 250, studentMonthlyTuition = 420;
  const calendarMonths = section.querySelectorAll(".retention-calendar > span");
  const counter = {months: slider.valueAsNumber};
  let exchange = 5.5; // Editable simulation assumption, not a live FX quote.

  function amount(key) {
    const value = inputs[key].valueAsNumber;
    return Number.isFinite(value) ? Math.min(1000000, Math.max(0, value)) : 0;
  }

  function costs() {
    const quotedRate = inputs.exchange.valueAsNumber;
    if (Number.isFinite(quotedRate) && quotedRate > 0 && quotedRate <= 100) exchange = quotedRate;
    const annual = billing.value === "annual";
    const usd = tools.reduce((total, tool) => total + (tool.checked ? Number(tool.dataset[annual ? "annual" : "monthly"]) : 0), 0);
    return {monthly: usd * exchange + amount("sponte") + amount("canvas") + amount("fees"), setup: amount("setup")};
  }

  function duration(minutes) {
    const total = Math.round(minutes), rest = total % 60;
    return Math.floor(total / 60) + " h" + (rest ? " " + rest + " min" : "");
  }

  function comparison(months, cost) {
    // Avoided future setup is counted once; recurring fees scale with months.
    const external = months * cost.monthly + cost.setup;
    const best = months * monthlyBestCost;
    return {external, best, saving: Math.round((external - best) * 100) / 100};
  }

  function draw() {
    const months = counter.months;
    const days = months * daysPerMonth;
    const cost = costs();
    const {external, best, saving} = comparison(months, cost);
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
    section.querySelector("[data-savings-summary]").textContent = money.format(cost.monthly) + "/mês selecionados − " + money.format(monthlyBestCost) + "/mês no BEST" + (cost.setup ? ", mais " + money.format(cost.setup) + " de implantação futura evitada, uma vez" : "") + ". Sem descontos no BEST.";
    section.querySelector("[data-monthly-tools]").textContent = money.format(cost.monthly);
  }

  function update(animate = false) {
    const target = slider.valueAsNumber;
    const label = target === 1 ? "1 mês" : target + " meses";
    period.textContent = label;
    section.querySelector("[data-retention-period]").textContent = label;
    calendarMonths.forEach((month, index) => { month.hidden = index >= target; });
    const cost = costs();
    const {saving} = comparison(target, cost);
    const result = saving > 0 ? "de economia potencial" : saving < 0 ? "de custo adicional" : "de diferença";
    slider.setAttribute("aria-valuetext", label + ", " + duration(target * daysPerMonth * (dailyManualMinutes - dailyBestMinutes)) + " potencialmente recuperados; " + money.format(Math.abs(saving)) + " " + result + ".");
    slider.style.setProperty("--savings-fill", (target - slider.min) / (slider.max - slider.min) * 100 + "%");
    tools.forEach(tool => {
      const usd = Number(tool.dataset[billing.value === "annual" ? "annual" : "monthly"]);
      section.querySelector('[data-tool-price="' + tool.dataset.costTool + '"]').textContent = money.format(usd * exchange) + "/mês · US$" + usd;
      tool.closest(".cost-tool").dataset.selected = String(tool.checked);
    });
    section.querySelector("[data-billing-note]").textContent = billing.value === "annual" ? "Planos anuais: US$10 + US$10 + US$24 como equivalentes mensais. Pagamento antecipado e cancelamento dependem do contrato." : "Referências mensais: US$12 + US$12 + US$40*. Planos gratuitos e assinaturas mantidas não entram na economia.";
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
  Object.values(inputs).forEach(input => input.addEventListener("input", () => update(false)));
  tools.forEach(tool => tool.addEventListener("change", () => update(false)));
  billing.addEventListener("change", () => update(false));
  reducedMotion.addEventListener("change", () => update(false));
  window.addEventListener("pageshow", () => update(false));
  update(false);
})();
