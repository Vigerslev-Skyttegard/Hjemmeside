/*
 * Venteliste til kælderrum på den offentlige kælderrumsside.
 * Data hentes fra Vigerslev-Skyttegard/bestyrelsen/kaelderrum/venteliste.json
 * samt kaelderrum/data.json (til antal ledige kælderrum).
 */
(() => {
  "use strict";

  const tableWrap = document.getElementById("kaelderrum-waitlist-table-wrap");
  const updatedLabel = document.getElementById("kaelderrum-waitlist-updated");
  if (!tableWrap || !updatedLabel) return;

  const RAW_ROOT = "https://raw.githubusercontent.com/Vigerslev-Skyttegard/bestyrelsen/main";
  const API_ROOT = "https://api.github.com/repos/Vigerslev-Skyttegard/bestyrelsen/contents";
  const WAITLIST_PATH = "kaelderrum/venteliste.json";
  const ROOMS_PATH = "kaelderrum/data.json";
  const GITHUB_API_VERSION = "2026-03-10";
  const TOTAL_ROOMS = 11;
  const FIXED_ADDRESSES = [
    "Vigerslevvej 148, st.tv", "Vigerslevvej 148, st.mf", "Vigerslevvej 148, st.th",
    "Vigerslevvej 148, 1.tv", "Vigerslevvej 148, 1.mf", "Vigerslevvej 148, 1.th",
    "Vigerslevvej 148, 2.tv", "Vigerslevvej 148, 2.mf", "Vigerslevvej 148, 2.th",
    "Vigerslevvej 146, st.tv", "Vigerslevvej 146, st.th",
    "Vigerslevvej 146, 1.tv", "Vigerslevvej 146, 1.th",
    "Vigerslevvej 146, 2.tv", "Vigerslevvej 146, 2.th",
    "Vigerslevvej 144, st.tv", "Vigerslevvej 144, st.mf", "Vigerslevvej 144, st.th",
    "Vigerslevvej 144, 1.tv", "Vigerslevvej 144, 1.mf", "Vigerslevvej 144, 1.th",
    "Vigerslevvej 144, 2.tv", "Vigerslevvej 144, 2.mf", "Vigerslevvej 144, 2.th",
    "Skyttegaardvej 11, st.tv", "Skyttegaardvej 11, st.mf", "Skyttegaardvej 11, st.th",
    "Skyttegaardvej 11, 1.tv", "Skyttegaardvej 11, 1.mf", "Skyttegaardvej 11, 1.th",
    "Skyttegaardvej 11, 2.tv", "Skyttegaardvej 11, 2.mf", "Skyttegaardvej 11, 2.th",
    "Skyttegaardvej 9, st.tv", "Skyttegaardvej 9, st.th",
    "Skyttegaardvej 9, 1.tv", "Skyttegaardvej 9, 1.th",
    "Skyttegaardvej 9, 2.tv", "Skyttegaardvej 9, 2.th",
    "Skyttegaardvej 7, st.tv", "Skyttegaardvej 7, st.mf", "Skyttegaardvej 7, st.th",
    "Skyttegaardvej 7, 1.tv", "Skyttegaardvej 7, 1.mf", "Skyttegaardvej 7, 1.th",
    "Skyttegaardvej 7, 2.tv", "Skyttegaardvej 7, 2.mf", "Skyttegaardvej 7, 2.th",
    "Skyttegaardvej 5, st.tv", "Skyttegaardvej 5, st.mf", "Skyttegaardvej 5, st.th",
    "Skyttegaardvej 5, 1.tv", "Skyttegaardvej 5, 1.mf", "Skyttegaardvej 5, 1.th",
    "Skyttegaardvej 5, 2.tv", "Skyttegaardvej 5, 2.mf", "Skyttegaardvej 5, 2.th",
    "Skyttegaardvej 3, st.tv", "Skyttegaardvej 3, st.th",
    "Skyttegaardvej 3, 1.tv", "Skyttegaardvej 3, 1.th",
    "Skyttegaardvej 3, 2.tv", "Skyttegaardvej 3, 2.th",
    "Skyttegaardvej 1, st.tv", "Skyttegaardvej 1, st.th",
    "Skyttegaardvej 1, 1.tv", "Skyttegaardvej 1, 1.th",
    "Skyttegaardvej 1, 2.tv", "Skyttegaardvej 1, 2.th"
  ];
  const EXPECTED_ROW_COUNT = FIXED_ADDRESSES.length;
  const COLUMNS = [
    { key: "address", label: "Adresse" },
    { key: "waitlist", label: "Kælderrum: Venteliste / lokale nr." }
  ];

  function createEmptyWaitlistData() {
    return {
      schemaVersion: 1,
      updatedAt: null,
      rows: FIXED_ADDRESSES.map((address, index) => ({
        id: `apt-${String(index + 1).padStart(3, "0")}`,
        address,
        waitlist: ""
      }))
    };
  }

  function normalize(value) {
    return String(value ?? "").replace(/\u00a0/g, " ").trim().toLowerCase();
  }

  function isEmpty(value) {
    const text = normalize(value);
    return text === "" || text === "blank" || text === "1/0/00";
  }

  function isRealDate(day, month, year) {
    if (year < 100) year += year >= 50 ? 1900 : 2000;
    if (day < 1 || day > 31 || month < 1 || month > 12) return false;
    const date = new Date(year, month - 1, day);
    return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
  }

  function isWaitlistDate(value) {
    const text = String(value ?? "").trim();
    const match = text.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{2}|\d{4})$/);
    if (!match) return false;
    const first = Number(match[1]);
    const second = Number(match[2]);
    const year = Number(match[3]);
    return isRealDate(first, second, year) || isRealDate(second, first, year);
  }

  function parseWaitlistTimestamp(value) {
    const text = String(value ?? "").trim();
    const match = text.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{2}|\d{4})$/);
    if (!match) return Number.POSITIVE_INFINITY;
    const first = Number(match[1]);
    const second = Number(match[2]);
    let year = Number(match[3]);
    if (year < 100) year += year >= 50 ? 1900 : 2000;
    if (isRealDate(first, second, year)) {
      return new Date(year, second - 1, first).getTime();
    }
    if (isRealDate(second, first, year)) {
      return new Date(year, first - 1, second).getTime();
    }
    return Number.POSITIVE_INFINITY;
  }

  function isAssignedCellar(value) {
    if (isEmpty(value) || isWaitlistDate(value)) return false;
    return true;
  }

  function createCell(tagName, value, className = "") {
    const cell = document.createElement(tagName);
    cell.textContent = value || "";
    if (className) cell.className = className;
    return cell;
  }

  function classifyValue(value) {
    if (isEmpty(value)) return "";
    if (isWaitlistDate(value)) return "kaelderrum-waitlist-cell-date";
    if (isAssignedCellar(value)) return "kaelderrum-waitlist-cell-assigned";
    return "";
  }

  function countWaitlistStatus(rows, roomsData) {
    let waiting = 0;
    let assignedOnList = 0;
    rows.forEach((item) => {
      const value = String(item.waitlist ?? "").trim();
      if (isEmpty(value)) return;
      if (isWaitlistDate(value)) waiting += 1;
      else assignedOnList += 1;
    });

    let availableRooms = null;
    let totalRooms = TOTAL_ROOMS;
    let rentedRooms = null;
    if (roomsData && Array.isArray(roomsData.rooms) && roomsData.rooms.length > 0) {
      totalRooms = roomsData.rooms.length;
      rentedRooms = roomsData.rooms.filter((room) => String(room?.tenantAddress ?? "").trim().length > 0).length;
      availableRooms = Math.max(0, totalRooms - rentedRooms);
    }

    return {
      waiting,
      assignedOnList,
      availableRooms,
      rentedRooms,
      totalRooms
    };
  }

  function renderStatusCards(rows, roomsData) {
    const stats = countWaitlistStatus(rows, roomsData);
    const section = document.createElement("section");
    section.className = "kaelderrum-waitlist-availability";
    section.id = "kaelderrum-waitlist-availability";
    section.setAttribute("aria-label", "Status for kælderrum og venteliste");

    const grid = document.createElement("div");
    grid.className = "kaelderrum-waitlist-status-grid";

    const roomCard = document.createElement("div");
    roomCard.className = "kaelderrum-waitlist-status-card";

    const roomHeading = document.createElement("h4");
    roomHeading.textContent = "Kælderrum";

    const roomAvailable = document.createElement("div");
    roomAvailable.className = "kaelderrum-waitlist-status-available";
    roomAvailable.append(document.createTextNode(stats.availableRooms === null ? "-" : String(stats.availableRooms)));
    const roomCapacity = document.createElement("span");
    roomCapacity.textContent = ` / ${stats.totalRooms}`;
    roomAvailable.append(roomCapacity);

    const roomLabel = document.createElement("p");
    roomLabel.textContent = "Ledige kælderrum";

    const roomBottom = document.createElement("div");
    roomBottom.className = "kaelderrum-waitlist-status-waiting";
    const rentedCount = document.createElement("strong");
    rentedCount.textContent = stats.rentedRooms === null ? "-" : String(stats.rentedRooms);
    const rentedLabel = document.createElement("span");
    rentedLabel.textContent = "Udlejede lokaler";
    roomBottom.append(rentedCount, rentedLabel);

    roomCard.append(roomHeading, roomAvailable, roomLabel, roomBottom);

    const waitCard = document.createElement("div");
    waitCard.className = "kaelderrum-waitlist-status-card";

    const waitHeading = document.createElement("h4");
    waitHeading.textContent = "Venteliste";

    const waitAvailable = document.createElement("div");
    waitAvailable.className = "kaelderrum-waitlist-status-count";
    waitAvailable.textContent = String(stats.waiting);

    const waitLabel = document.createElement("p");
    waitLabel.textContent = "På venteliste";

    const waitBottom = document.createElement("div");
    waitBottom.className = "kaelderrum-waitlist-status-waiting";
    const assignedCount = document.createElement("strong");
    assignedCount.textContent = String(stats.assignedOnList);
    const assignedLabel = document.createElement("span");
    assignedLabel.textContent = "Tildelt lokale i ventelisten";
    waitBottom.append(assignedCount, assignedLabel);

    waitCard.append(waitHeading, waitAvailable, waitLabel, waitBottom);

    grid.append(roomCard, waitCard);
    section.append(grid);
    return section;
  }

  function formatUpdatedAt(value) {
    if (!value) return "Ventelisten er endnu ikke opdateret via bestyrelsens administration.";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "Ventelisten er opdateret via bestyrelsens administration.";
    return `Ventelisten senest opdateret ${new Intl.DateTimeFormat("da-DK", {
      dateStyle: "long",
      timeStyle: "short"
    }).format(date)}.`;
  }

  function validateData(data) {
    if (!data || data.schemaVersion !== 1 || !Array.isArray(data.rows)) {
      throw new Error("Datafilen for kælderrumsventelisten har ikke det forventede format.");
    }
    if (data.rows.length !== EXPECTED_ROW_COUNT) {
      throw new Error(`Ventelisten skal indeholde ${EXPECTED_ROW_COUNT} faste adresser. Der blev fundet ${data.rows.length}.`);
    }
    data.rows.forEach((item, index) => {
      if (!item || typeof item.address !== "string" || !item.address.trim()) {
        throw new Error(`Adresse mangler på række ${index + 1}.`);
      }
    });
  }

  function renderTable(data, roomsData) {
    validateData(data);

    const showAddresses = roomsData ? roomsData.showAddresses !== false : true;
    const activeRows = data.rows
      .filter((item) => !isEmpty(item.waitlist))
      .sort((a, b) => {
        const aTime = parseWaitlistTimestamp(a.waitlist);
        const bTime = parseWaitlistTimestamp(b.waitlist);
        if (aTime !== bTime) return aTime - bTime;
        return 0;
      });

    const cards = renderStatusCards(data.rows, roomsData);

    if (activeRows.length === 0) {
      const emptyNote = document.createElement("p");
      emptyNote.className = "kaelderrum-waitlist-empty-state";
      emptyNote.textContent = "Der er i øjeblikket ingen lejligheder skrevet op på ventelisten til kælderrum.";
      tableWrap.replaceChildren(cards, emptyNote);
      tableWrap.setAttribute("aria-busy", "false");
      updatedLabel.textContent = formatUpdatedAt(data.updatedAt);
      return;
    }

    const visibleColumns = showAddresses
      ? COLUMNS
      : [{ key: "position", label: "Plads" }, ...COLUMNS.filter((column) => column.key !== "address")];

    const table = document.createElement("table");
    table.className = showAddresses ? "kaelderrum-waitlist-table" : "kaelderrum-waitlist-table kaelderrum-waitlist-table--no-addresses";
    table.setAttribute("aria-label", "Venteliste til kælderrum");

    const thead = document.createElement("thead");
    const headingRow = document.createElement("tr");
    visibleColumns.forEach((column) => headingRow.appendChild(createCell("th", column.label)));
    thead.append(headingRow);

    const tbody = document.createElement("tbody");
    activeRows.forEach((item, index) => {
      const row = document.createElement("tr");
      visibleColumns.forEach((column) => {
        if (column.key === "position") {
          row.append(createCell("td", String(index + 1), "kaelderrum-waitlist-cell-position"));
          return;
        }
        const value = String(item[column.key] ?? "").trim();
        const isAddress = column.key === "address";
        const cell = createCell(
          "td",
          value,
          isAddress ? "kaelderrum-waitlist-cell-address" : classifyValue(value)
        );
        row.append(cell);
      });
      tbody.append(row);
    });

    table.append(thead, tbody);
    const children = [cards];
    if (!showAddresses) {
      const privacyNote = document.createElement("p");
      privacyNote.className = "kaelderrum-waitlist-privacy-note";
      privacyNote.textContent = "Adresser er skjult i den offentlige oversigt.";
      children.push(privacyNote);
    }
    children.push(table);
    tableWrap.replaceChildren(...children);
    tableWrap.setAttribute("aria-busy", "false");
    updatedLabel.textContent = formatUpdatedAt(data.updatedAt);
  }

  async function fetchGitHubJson(path, { allow404 = false } = {}) {
    const cacheBuster = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const rawUrl = `${RAW_ROOT}/${path}?_=${cacheBuster}`;
    const apiUrl = `${API_ROOT}/${path}?ref=main&_=${cacheBuster}`;

    try {
      const rawResponse = await fetch(rawUrl);
      if (allow404 && rawResponse.status === 404) {
        return null;
      }
      if (rawResponse.ok) {
        return rawResponse.json();
      }
    } catch (_rawError) {
      // Falder tilbage til GitHub REST API nedenfor.
    }

    let response;
    try {
      response = await fetch(apiUrl, {
        headers: {
          Accept: "application/vnd.github.raw+json",
          "X-GitHub-Api-Version": GITHUB_API_VERSION
        }
      });
    } catch (_apiError) {
      throw new Error("Ventelisten kunne ikke hentes lige nu. Kontroller internetforbindelsen eller prøv igen senere.");
    }

    if (allow404 && response.status === 404) {
      return null;
    }

    if (!response.ok) {
      if (response.status === 403 && response.headers?.get("X-RateLimit-Remaining") === "0") {
        throw new Error("GitHubs offentlige API har midlertidigt nået sin grænse. Prøv igen om lidt.");
      }
      throw new Error(`Ventelisten kunne ikke hentes (HTTP ${response.status}).`);
    }

    return response.json();
  }

  async function refreshData() {
    tableWrap.setAttribute("aria-busy", "true");
    tableWrap.replaceChildren(Object.assign(document.createElement("p"), {
      textContent: "Henter den nyeste venteliste …"
    }));
    try {
      const [waitlistResult, roomsResult] = await Promise.allSettled([
        fetchGitHubJson(WAITLIST_PATH, { allow404: true }),
        fetchGitHubJson(ROOMS_PATH)
      ]);

      if (waitlistResult.status === "rejected") {
        throw waitlistResult.reason;
      }

      const waitlistData = waitlistResult.value || createEmptyWaitlistData();
      const roomsData = roomsResult.status === "fulfilled" ? roomsResult.value : null;
      renderTable(waitlistData, roomsData);
    } catch (error) {
      console.warn("Kælderrumssiden kunne ikke indlæse venteliste:", error);
      const message = document.createElement("p");
      message.className = "kaelderrum-waitlist-load-error";
      message.setAttribute("role", "alert");
      message.textContent = error.message || "Ventelisten kunne ikke indlæses. Prøv igen senere.";
      tableWrap.replaceChildren(message);
      tableWrap.setAttribute("aria-busy", "false");
      updatedLabel.textContent = "Ingen ventelistedata tilgængelige.";
    }
  }

  let lastLoadedAt = Date.now();
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && Date.now() - lastLoadedAt > 15000) {
      lastLoadedAt = Date.now();
      refreshData();
    }
  });
  window.addEventListener("focus", () => {
    if (Date.now() - lastLoadedAt > 15000) {
      lastLoadedAt = Date.now();
      refreshData();
    }
  });

  refreshData();
})();
