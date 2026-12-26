(() => {
  "use strict";

  const OWNER = "Vigerslev-Skyttegard";
  const REPOSITORY = "bestyrelsen";
  const BRANCH = "main";
  const API_VERSION = "2026-03-10";
  const RAW_ROOT = `https://raw.githubusercontent.com/${OWNER}/${REPOSITORY}/${encodeURIComponent(BRANCH)}`;
  const API_ROOT = `https://api.github.com/repos/${OWNER}/${REPOSITORY}/contents`;
  const ROOMS_PATH = "kaelderrum/data.json";
  const PRICES_PATH = "generalforsamling/prisblad.json";
  const CELLAR_PRICE_ID = "price-008";
  const body = document.getElementById("kaelderrum-live-rows");
  const status = document.getElementById("kaelderrum-live-status");
  const rateSummary = document.getElementById("kaelderrum-rate-summary");
  if (!body || !status) return;
  const table = body.closest("table");
  const theadRow = table ? table.querySelector("thead tr") : null;
  const introParagraph = body.closest(".kaelderrum-live-section")?.querySelector("header p") || null;

  const pricing = window.EfoCellarPricing;
  const EXPECTED_ROOMS = [[1, 3], [2, 8], [3, 20], [12, 14], [33, 4], [45, 25], [55, 13], [68, 13], [69, 25], [78, 27], [80, 11]];

  let loadedRooms = [];
  let loadedPriceRow = null;
  let renderedYear = null;
  let showAddresses = true;

  async function fetchJson(path) {
    const cacheBuster = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const rawUrl = `${RAW_ROOT}/${path}?_=${cacheBuster}`;
    const apiUrl = `${API_ROOT}/${path}?ref=${encodeURIComponent(BRANCH)}&_=${cacheBuster}`;
    try {
      const rawResponse = await fetch(rawUrl);
      if (rawResponse.ok) return rawResponse.json();
    } catch (_rawError) {
      // Falder tilbage til GitHub REST API nedenfor.
    }

    let response;
    try {
      response = await fetch(apiUrl, {
        headers: { Accept: "application/vnd.github.raw+json", "X-GitHub-Api-Version": API_VERSION }
      });
    } catch (_apiError) {
      throw new Error("Kælderrumsdata kunne ikke hentes lige nu. Prøv igen senere.");
    }
    if (!response.ok) {
      if (response.status === 403 && response.headers?.get("X-RateLimit-Remaining") === "0") {
        throw new Error("GitHubs offentlige API har midlertidigt nået sin forespørgselsgrænse.");
      }
      throw new Error(`Data kunne ikke indlæses (HTTP ${response.status}).`);
    }
    return response.json();
  }

  function validateRooms(data) {
    if (!data || data.schemaVersion !== 1 || !Array.isArray(data.rooms) || data.rooms.length !== EXPECTED_ROOMS.length) {
      throw new Error("Kælderrumsdataene har et ugyldigt format.");
    }
    return data.rooms.map((room, index) => {
      const [expectedNumber, expectedArea] = EXPECTED_ROOMS[index];
      if (!room || room.roomNumber !== expectedNumber || room.id !== `room-${String(expectedNumber).padStart(3, "0")}`) {
        throw new Error("Kælderrumslisten mangler et lokale eller har en forkert rækkefølge.");
      }
      if (typeof room.tenantAddress !== "string" || room.tenantAddress.length > 120) {
        throw new Error(`Lejeradressen for lokale ${expectedNumber} er ugyldig.`);
      }
      if (room.areaM2 !== expectedArea) {
        throw new Error(`Størrelsen på lokale ${expectedNumber} er låst til ${expectedArea} m².`);
      }
      return room;
    });
  }

  function validatePriceRow(data) {
    if (!data || data.schemaVersion !== 1 || !Array.isArray(data.rows)) throw new Error("Prisbladet har et ugyldigt format.");
    const row = data.rows.find((item) => item && item.id === CELLAR_PRICE_ID);
    if (!row || typeof row.amount !== "number" || !Number.isFinite(row.amount) || row.amount < 0) {
      throw new Error("Kvadratmeterprisen for kælderrum mangler i prisbladet. Bestyrelsen skal gemme prisposten 'Leje af kælderrum'.");
    }
    return row;
  }

  function formatMoney(amount) {
    if (pricing) {
      return pricing.formatCurrency(amount, { style: "currency" });
    }
    const rounded = Math.round((Number(amount) + Number.EPSILON) * 100) / 100;
    const hasDecimals = Math.abs(rounded - Math.round(rounded)) > 1e-6;
    return `${new Intl.NumberFormat("da-DK", {
      minimumFractionDigits: hasDecimals ? 2 : 0,
      maximumFractionDigits: 2
    }).format(rounded)} kr.`;
  }

  function getActiveYear() {
    return pricing ? pricing.getCurrentCopenhagenYear() : new Date().getFullYear();
  }

  function syncTableHeaders() {
    if (!theadRow) return;
    const headers = showAddresses
      ? ["Lokale nr.", "Lejeradresse", "Størrelse", "Leje pr. måned", "Status"]
      : ["Lokale nr.", "Størrelse", "Leje pr. måned", "Status"];
    const fragment = document.createDocumentFragment();
    headers.forEach((label) => {
      const th = document.createElement("th");
      th.textContent = label;
      fragment.appendChild(th);
    });
    theadRow.replaceChildren(fragment);
  }

  function renderCurrentYear() {
    if (!loadedRooms.length || !loadedPriceRow) return;
    const currentYear = getActiveYear();
    renderedYear = currentYear;
    const ratePerM2 = pricing ? pricing.calculateIndexedAmount(loadedPriceRow, currentYear) : loadedPriceRow.amount;
    const rule = pricing ? pricing.getIndexationRule(loadedPriceRow) : { baseYear: 2026, annualIncreasePercent: 2, isIndexed: false, baseAmount: loadedPriceRow.amount };

    syncTableHeaders();
    if (introParagraph) {
      introParagraph.textContent = showAddresses
        ? "Her kan du se de 11 kælderrum, deres størrelse, lejeradresse og aktuelle månedlige leje. Lejen beregnes automatisk ud fra kvadratmeterprisen og den årlige procentregulering i prisbladet."
        : "Her kan du se de 11 kælderrum, deres størrelse, aktuelle månedlige leje og status. Lejen beregnes automatisk ud fra kvadratmeterprisen og den årlige procentregulering i prisbladet.";
    }

    const fragment = document.createDocumentFragment();
    loadedRooms.forEach((room) => {
      const rented = room.tenantAddress.trim().length > 0;
      const tr = document.createElement("tr");
      const monthlyRent = pricing
        ? pricing.calculateRoomMonthlyRent(room.areaM2, loadedPriceRow, currentYear)
        : Math.round((room.areaM2 * ratePerM2 + Number.EPSILON) * 100) / 100;
      const columns = [
        { label: "Lokale nr.", value: String(room.roomNumber), className: "" },
        ...(showAddresses ? [{ label: "Lejeradresse", value: room.tenantAddress.trim() || "-", className: "" }] : []),
        { label: "Størrelse", value: `${new Intl.NumberFormat("da-DK", { maximumFractionDigits: 2 }).format(room.areaM2)} m²`, className: "kaelderrum-live-area" },
        { label: "Leje pr. måned", value: formatMoney(monthlyRent), className: "kaelderrum-live-rent" }
      ];
      columns.forEach(({ label, value, className }) => {
        const td = document.createElement("td");
        td.textContent = value;
        td.setAttribute("data-label", label);
        if (className) td.className = className;
        tr.appendChild(td);
      });
      const statusCell = document.createElement("td");
      statusCell.setAttribute("data-label", "Status");
      const pill = document.createElement("span");
      pill.className = `kaelderrum-live-status-pill ${rented ? "is-rented" : "is-available"}`;
      pill.textContent = rented ? "Udlejet" : "Ledigt";
      statusCell.appendChild(pill);
      tr.appendChild(statusCell);
      fragment.appendChild(tr);
    });
    body.replaceChildren(fragment);

    if (rateSummary) {
      const pctText = pricing ? pricing.formatDanishNumber(rule.annualIncreasePercent) : "2";
      rateSummary.textContent = rule.isIndexed
        ? `Gældende takst i ${currentYear}: ${formatMoney(ratePerM2)} pr. m² pr. md. (+${pctText} % automatisk pr. 1. januar fra basisår ${rule.baseYear}: ${formatMoney(rule.baseAmount)}/m²).`
        : `Gældende takst: ${formatMoney(ratePerM2)} pr. m² pr. md.`;
    }

    const count = loadedRooms.filter((room) => room.tenantAddress.trim()).length;
    const regSuffix = rule.isIndexed
      ? ` Prisen reguleres automatisk med +${pricing.formatDanishNumber(rule.annualIncreasePercent)} % hvert år pr. 1. januar.`
      : "";
    const privacySuffix = showAddresses ? "" : " Lejeradresser er skjult i den offentlige oversigt.";
    status.textContent = `Oversigten viser ${loadedRooms.length} kælderrum (gældende takst for ${currentYear}: ${formatMoney(ratePerM2)} pr. m² pr. måned). ${count} er udlejet og ${loadedRooms.length - count} er ledige.${regSuffix}${privacySuffix}`;
  }

  async function init() {
    try {
      status.textContent = "Henter kælderrum og gældende m²-pris …";
      const [roomsData, priceData] = await Promise.all([fetchJson(ROOMS_PATH), fetchJson(PRICES_PATH)]);
      showAddresses = roomsData?.showAddresses !== false;
      loadedRooms = validateRooms(roomsData);
      loadedPriceRow = validatePriceRow(priceData);
      renderCurrentYear();
    } catch (error) {
      const tr = document.createElement("tr");
      const td = document.createElement("td");
      td.colSpan = showAddresses ? 5 : 4;
      td.textContent = "Kælderrumsoversigten kan ikke indlæses lige nu. Prøv igen senere.";
      tr.appendChild(td);
      body.replaceChildren(tr);
      status.textContent = error.message || "Kælderrumsoversigten kunne ikke indlæses.";
      status.classList.add("is-error");
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && loadedPriceRow && renderedYear !== getActiveYear()) {
      renderCurrentYear();
    }
  });
  window.addEventListener("focus", () => {
    if (loadedPriceRow && renderedYear !== getActiveYear()) {
      renderCurrentYear();
    }
  });

  init();
})();
