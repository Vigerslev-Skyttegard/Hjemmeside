(() => {
  "use strict";

  // Data ligger i det separate repository Vigerslev-Skyttegard/bestyrelsen.
  const GITHUB_OWNER = "Vigerslev-Skyttegard";
  const GITHUB_REPOSITORY = "bestyrelsen";
  const GITHUB_BRANCH = "main";
  const WORKFLOW_FILE = "update-data.yml";
  const PRICE_WORKFLOW_FILE = "update-price-list.yml";
  const CELLAR_WORKFLOW_FILE = "update-cellar-rooms.yml";
  const CELLAR_WAITLIST_WORKFLOW_FILE = "update-cellar-waitlist.yml";
  const DEPOT_WORKFLOW_FILE = "update-depot-rooms.yml";
  const CHATBOT_WORKFLOW_FILE = "update-chatbot-config.yml";
  const API_VERSION = "2026-03-10";
  const SHARED_USERNAME = "bestyrelsen";
  const ALLOWED_GITHUB_LOGIN = "MalikQayum";
  const RUN_NAME_PREFIX = "Update parking data ";
  const PRICE_RUN_NAME_PREFIX = "Update price list ";
  const CELLAR_RUN_NAME_PREFIX = "Update cellar rooms ";
  const CELLAR_WAITLIST_RUN_NAME_PREFIX = "Update cellar waitlist ";
  const DEPOT_RUN_NAME_PREFIX = "Update depot rooms ";
  const CHATBOT_RUN_NAME_PREFIX = "Update chatbot config ";
  const API_ROOT = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPOSITORY}`;
  const DATA_URL = `${API_ROOT}/contents/parkering/data.json?ref=${encodeURIComponent(GITHUB_BRANCH)}`;
  const PRICE_DATA_URL = `${API_ROOT}/contents/generalforsamling/prisblad.json?ref=${encodeURIComponent(GITHUB_BRANCH)}`;
  const CELLAR_DATA_URL = `${API_ROOT}/contents/kaelderrum/data.json?ref=${encodeURIComponent(GITHUB_BRANCH)}`;
  const CELLAR_WAITLIST_DATA_URL = `${API_ROOT}/contents/kaelderrum/venteliste.json?ref=${encodeURIComponent(GITHUB_BRANCH)}`;
  const DEPOT_DATA_URL = `${API_ROOT}/contents/depotrum/data.json?ref=${encodeURIComponent(GITHUB_BRANCH)}`;
  const CHATBOT_DATA_URL = `${API_ROOT}/contents/chatbot/config.json?ref=${encodeURIComponent(GITHUB_BRANCH)}`;
  const DISPATCH_URL = `${API_ROOT}/actions/workflows/${WORKFLOW_FILE}/dispatches`;
  const PRICE_DISPATCH_URL = `${API_ROOT}/actions/workflows/${PRICE_WORKFLOW_FILE}/dispatches`;
  const CELLAR_DISPATCH_URL = `${API_ROOT}/actions/workflows/${CELLAR_WORKFLOW_FILE}/dispatches`;
  const CELLAR_WAITLIST_DISPATCH_URL = `${API_ROOT}/actions/workflows/${CELLAR_WAITLIST_WORKFLOW_FILE}/dispatches`;
  const DEPOT_DISPATCH_URL = `${API_ROOT}/actions/workflows/${DEPOT_WORKFLOW_FILE}/dispatches`;
  const CHATBOT_DISPATCH_URL = `${API_ROOT}/actions/workflows/${CHATBOT_WORKFLOW_FILE}/dispatches`;
  const LOCAL_CHATBOT_CONFIG_URL = "/chatbot/config/config.json";
  const LOCAL_CHATBOT_SAVE_URL = "/api/chatbot/config";
  const RUN_TIMEOUT_MS = 90000;
  const POLL_INTERVAL_MS = 1500;

  const loginView = document.getElementById("login-view");
  const adminView = document.getElementById("admin-view");
  const loginForm = document.getElementById("admin-login-form");
  const loginButton = document.getElementById("admin-login-button");
  const loginStatus = document.getElementById("admin-login-status");
  const usernameInput = document.getElementById("admin-username");
  const tokenInput = document.getElementById("admin-token");
  const signedInAs = document.getElementById("admin-signed-in-as");
  const globalStatus = document.getElementById("admin-global-status");
  const adminTabsBar = document.querySelector(".admin-tabs");
  const adminTabButtons = Array.from(document.querySelectorAll(".admin-tab-btn[data-tab]"));
  const adminTabPanels = Array.from(document.querySelectorAll(".admin-tab-panel[data-tab-panel]"));
  const mainStatus = document.getElementById("admin-main-status");
  const rowForm = document.getElementById("admin-row-form");
  const addressInput = document.getElementById("row-address");
  const vehicleTypeInput = document.getElementById("row-vehicle-type");
  const registrationInput = document.getElementById("row-registration");
  const registrationLabel = document.getElementById("row-registration-label");
  const registrationHelp = document.getElementById("row-registration-help");
  const rowSubmit = document.getElementById("admin-row-submit");
  const rowClear = document.getElementById("admin-row-clear");
  const rowCancel = document.getElementById("admin-row-cancel");
  const rowsBody = document.getElementById("admin-rows");
  const rowCount = document.getElementById("admin-row-count");
  const parkingAddressToggle = document.getElementById("parking-address-toggle");
  const changeState = document.getElementById("admin-change-state");
  const saveHelp = document.getElementById("admin-save-help");
  const saveButton = document.getElementById("admin-save");
  const refreshButton = document.getElementById("admin-refresh");
  const logoutButton = document.getElementById("admin-logout");
  const priceForm = document.getElementById("price-editor-form");
  const priceRowIdInput = document.getElementById("price-row-id");
  const priceTitleInput = document.getElementById("price-title");
  const priceDescriptionInput = document.getElementById("price-description");
  const priceAmountInput = document.getElementById("price-amount");
  const priceUnitInput = document.getElementById("price-unit");
  const priceIndexationFields = document.getElementById("price-indexation-fields");
  const priceBaseYearInput = document.getElementById("price-base-year");
  const priceAnnualIncreaseInput = document.getElementById("price-annual-increase");
  const priceFormHeading = document.getElementById("price-editor-heading");
  const priceFormSubmit = document.getElementById("price-editor-submit");
  const priceFormCancel = document.getElementById("price-editor-cancel");
  const priceRowsBody = document.getElementById("admin-price-rows");
  const priceCount = document.getElementById("admin-price-count");
  const priceChangeState = document.getElementById("admin-price-change-state");
  const priceSaveHelp = document.getElementById("admin-price-save-help");
  const priceSaveButton = document.getElementById("price-save");
  const priceRefreshButton = document.getElementById("price-refresh");
  const priceStatus = document.getElementById("admin-price-status");
  const cellarRowsBody = document.getElementById("admin-cellar-rows");
  const cellarRateSummary = document.getElementById("admin-cellar-rate-summary");
  const cellarAddressToggle = document.getElementById("cellar-address-toggle");
  const cellarSaveButton = document.getElementById("cellar-save");
  const cellarRefreshButton = document.getElementById("cellar-refresh");
  const cellarChangeState = document.getElementById("admin-cellar-change-state");
  const cellarSaveHelp = document.getElementById("admin-cellar-save-help");
  const cellarStatus = document.getElementById("admin-cellar-status");
  const cellarWaitlistForm = document.getElementById("cellar-waitlist-form");
  const cellarWaitlistAddressInput = document.getElementById("cellar-waitlist-address");
  const cellarWaitlistValueInput = document.getElementById("cellar-waitlist-value");
  const cellarWaitlistValueLabel = document.getElementById("cellar-waitlist-value-label");
  const cellarWaitlistHelp = document.getElementById("cellar-waitlist-help");
  const cellarWaitlistSubmit = document.getElementById("cellar-waitlist-submit");
  const cellarWaitlistClear = document.getElementById("cellar-waitlist-clear");
  const cellarWaitlistCancel = document.getElementById("cellar-waitlist-cancel");
  const cellarWaitlistCount = document.getElementById("admin-cellar-waitlist-count");
  const cellarWaitlistChangeState = document.getElementById("admin-cellar-waitlist-change-state");
  const cellarWaitlistSaveHelp = document.getElementById("admin-cellar-waitlist-save-help");
  const cellarWaitlistSaveButton = document.getElementById("cellar-waitlist-save");
  const cellarWaitlistRefreshButton = document.getElementById("cellar-waitlist-refresh");
  const cellarWaitlistStatus = document.getElementById("admin-cellar-waitlist-status");
  const chatbotEnabledTrue = document.getElementById("chatbot-enabled-true");
  const chatbotEnabledFalse = document.getElementById("chatbot-enabled-false");
  const chatbotSaveButton = document.getElementById("chatbot-save");
  const chatbotRefreshButton = document.getElementById("chatbot-refresh");
  const chatbotChangeState = document.getElementById("admin-chatbot-change-state");
  const chatbotSaveHelp = document.getElementById("admin-chatbot-save-help");
  const chatbotStatus = document.getElementById("admin-chatbot-status");
  const depotFiltersWrap = document.querySelector(".admin-depot-filters");
  const depotSummary = document.getElementById("depot-summary");
  const depotMissingBox = document.getElementById("depot-missing-box");
  const depotTablesContainer = document.getElementById("depot-tables-container");
  const depotRefreshButton = document.getElementById("depot-refresh");
  const depotSaveButton = document.getElementById("depot-save");
  const depotChangeState = document.getElementById("admin-depot-change-state");
  const depotSaveHelp = document.getElementById("admin-depot-save-help");
  const depotStatus = document.getElementById("admin-depot-status");

  const ADDRESSES = Array.from(addressInput.options)
    .map((option) => option.value.trim())
    .filter(Boolean);
  const VEHICLE_KEYS = ["car", "motorcycle"];
  const CELLAR_PRICE_ID = "price-008";
  const CELLAR_PRICE_DEFAULT = {
    id: CELLAR_PRICE_ID,
    title: "Leje af kælderrum",
    description: "Månedlig leje beregnes efter rummets areal.",
    amount: 20,
    unit: "/ m² / md."
  };
  const CELLAR_DEFAULTS = [
    { id: "room-001", roomNumber: 1, areaM2: 3, tenantAddress: "Vigerslevvej 148, st.tv" },
    { id: "room-002", roomNumber: 2, areaM2: 8, tenantAddress: "Skyttegaardvej 1, st.tv" },
    { id: "room-003", roomNumber: 3, areaM2: 20, tenantAddress: "Vigerslevvej 148, 1.th" },
    { id: "room-012", roomNumber: 12, areaM2: 14, tenantAddress: "Vigerslevvej 148, 1.tv" },
    { id: "room-033", roomNumber: 33, areaM2: 4, tenantAddress: "" },
    { id: "room-045", roomNumber: 45, areaM2: 25, tenantAddress: "Ekstern" },
    { id: "room-055", roomNumber: 55, areaM2: 13, tenantAddress: "Skyttegaardvej 5, 1.mf" },
    { id: "room-068", roomNumber: 68, areaM2: 13, tenantAddress: "Skyttegaardvej 1, st.th" },
    { id: "room-069", roomNumber: 69, areaM2: 25, tenantAddress: "Skyttegaardvej 9, 1.th" },
    { id: "room-078", roomNumber: 78, areaM2: 27, tenantAddress: "Skyttegaardvej 11, 2.th" },
    { id: "room-080", roomNumber: 80, areaM2: 11, tenantAddress: "Skyttegaardvej 7, st.tv" }
  ];

  // Kælderrummenes lejeradresser bruger samme standardiserede liste som parkeringsoversigten.
  const CELLAR_EXTERNAL_ADDRESS = "Ekstern";
  const CELLAR_ADDRESS_OPTIONS = new Set([...ADDRESSES, CELLAR_EXTERNAL_ADDRESS]);
  const CELLAR_LEGACY_ADDRESS_MAP = new Map([
    ["Vigerslevvej 148 sttv", "Vigerslevvej 148, st.tv"],
    ["Skyttegårdvej 1 sttv", "Skyttegaardvej 1, st.tv"],
    ["Vigerslevej 148 1th", "Vigerslevvej 148, 1.th"],
    ["Vigerslevej 148 1tv", "Vigerslevvej 148, 1.tv"],
    ["Skyttegårdvej 5 1 mf", "Skyttegaardvej 5, 1.mf"],
    ["Skyttegårdvej 1 th", "Skyttegaardvej 1, st.th"],
    ["Skyttegårdvej 9 1th", "Skyttegaardvej 9, 1.th"],
    ["Skyttegårdvej 11 2 th", "Skyttegaardvej 11, 2.th"],
    ["Skyttegårdvej 7 sttv", "Skyttegaardvej 7, st.tv"]
  ]);

  const DEPOT_DEFAULTS = [
    { id: "depot-004", roomNumber: 4, assignment: "Vigerslevvej 148, 2.th" },
    { id: "depot-005", roomNumber: 5, assignment: "Vigerslevvej 148, 2.tv" },
    { id: "depot-006", roomNumber: 6, assignment: "Vigerslevvej 148, 2.mf" },
    { id: "depot-007", roomNumber: 7, assignment: "Vigerslevvej 148, 1.mf" },
    { id: "depot-008", roomNumber: 8, assignment: "Vigerslevvej 148, 1.tv" },
    { id: "depot-009", roomNumber: 9, assignment: "Vigerslevvej 148, st.tv" },
    { id: "depot-010", roomNumber: 10, assignment: "Vigerslevvej 148, st.th" },
    { id: "depot-011", roomNumber: 11, assignment: "Vigerslevvej 148, st.mf" },
    { id: "depot-014", roomNumber: 14, assignment: "Vigerslevvej 144, 1.mf" },
    { id: "depot-015", roomNumber: 15, assignment: "Vigerslevvej 146, st.th" },
    { id: "depot-016", roomNumber: 16, assignment: "Vigerslevvej 144, 1.tv" },
    { id: "depot-017", roomNumber: 17, assignment: "Skyttegaardvej 5, 2.th" },
    { id: "depot-018", roomNumber: 18, assignment: "Vigerslevvej 144, st.mf" },
    { id: "depot-019", roomNumber: 19, assignment: "" },
    { id: "depot-020", roomNumber: 20, assignment: "Vigerslevvej 146, 2.tv" },
    { id: "depot-021", roomNumber: 21, assignment: "Vigerslevvej 146, 2.th" },
    { id: "depot-022", roomNumber: 22, assignment: "Vigerslevvej 146, st.tv" },
    { id: "depot-023", roomNumber: 23, assignment: "Vigerslevvej 146, 1.th" },
    { id: "depot-024", roomNumber: 24, assignment: "Skyttegaardvej 5, st.mf" },
    { id: "depot-025", roomNumber: 25, assignment: "Skyttegaardvej 3, 2.th" },
    { id: "depot-026", roomNumber: 26, assignment: "Vigerslevvej 144, 2.tv" },
    { id: "depot-027", roomNumber: 27, assignment: "Skyttegaardvej 1, 2.th" },
    { id: "depot-028", roomNumber: 28, assignment: "Skyttegaardvej 5, 2.mf" },
    { id: "depot-029", roomNumber: 29, assignment: "Vigerslevvej 144, 2.th" },
    { id: "depot-030", roomNumber: 30, assignment: "Vigerslevvej 148, 1.th" },
    { id: "depot-031", roomNumber: 31, assignment: "Vigerslevvej 144, st.th" },
    { id: "depot-034", roomNumber: 34, assignment: "Vigerslevvej 144, 2.mf" },
    { id: "depot-035", roomNumber: 35, assignment: "Vigerslevvej 144, st.tv" },
    { id: "depot-036", roomNumber: 36, assignment: "Skyttegaardvej 5, 1.tv" },
    { id: "depot-037", roomNumber: 37, assignment: "Vigerslevvej 144, 1.th" },
    { id: "depot-038", roomNumber: 38, assignment: "Skyttegaardvej 1, 1.th" },
    { id: "depot-039", roomNumber: 39, assignment: "Skyttegaardvej 1, st.tv" },
    { id: "depot-040", roomNumber: 40, assignment: "Skyttegaardvej 1, st.th" },
    { id: "depot-041", roomNumber: 41, assignment: "" },
    { id: "depot-042", roomNumber: 42, assignment: "Skyttegaardvej 1, 2.tv" },
    { id: "depot-043", roomNumber: 43, assignment: "Skyttegaardvej 3, 2.tv" },
    { id: "depot-044", roomNumber: 44, assignment: "Skyttegaardvej 5, st.th" },
    { id: "depot-047", roomNumber: 47, assignment: "Skyttegaardvej 3, 1.th" },
    { id: "depot-048", roomNumber: 48, assignment: "Skyttegaardvej 3, 1.tv" },
    { id: "depot-049", roomNumber: 49, assignment: "Skyttegaardvej 5, st.tv" },
    { id: "depot-050", roomNumber: 50, assignment: "Skyttegaardvej 5, 1.mf" },
    { id: "depot-051", roomNumber: 51, assignment: "" },
    { id: "depot-052", roomNumber: 52, assignment: "Skyttegaardvej 5, 2.tv" },
    { id: "depot-053", roomNumber: 53, assignment: "Skyttegaardvej 5, 1.th" },
    { id: "depot-054", roomNumber: 54, assignment: "Skyttegaardvej 3, st.th" },
    { id: "depot-060", roomNumber: 60, assignment: "Skyttegaardvej 7, 2.mf" },
    { id: "depot-061", roomNumber: 61, assignment: "Skyttegaardvej 7, 1.tv" },
    { id: "depot-062", roomNumber: 62, assignment: "Skyttegaardvej 7, st.th" },
    { id: "depot-063", roomNumber: 63, assignment: "Skyttegaardvej 7, 2.th" },
    { id: "depot-064", roomNumber: 64, assignment: "Skyttegaardvej 7, 1.mf" },
    { id: "depot-065", roomNumber: 65, assignment: "Skyttegaardvej 9, 2.tv" },
    { id: "depot-066", roomNumber: 66, assignment: "Skyttegaardvej 7, st.tv" },
    { id: "depot-067", roomNumber: 67, assignment: "Skyttegaardvej 11, 2.tv" },
    { id: "depot-070", roomNumber: 70, assignment: "Skyttegaardvej 7, 2.th" },
    { id: "depot-071", roomNumber: 71, assignment: "" },
    { id: "depot-072", roomNumber: 72, assignment: "Skyttegaardvej 11, 1.mf" },
    { id: "depot-073", roomNumber: 73, assignment: "Skyttegaardvej 9, 1.th" },
    { id: "depot-074", roomNumber: 74, assignment: "Skyttegaardvej 9, st.th" },
    { id: "depot-075", roomNumber: 75, assignment: "Skyttegaardvej 7, 1.th" },
    { id: "depot-076", roomNumber: 76, assignment: "Skyttegaardvej 7, st.mf" },
    { id: "depot-077", roomNumber: 77, assignment: "" },
    { id: "depot-082", roomNumber: 82, assignment: "Skyttegaardvej 9, 1.tv" },
    { id: "depot-083", roomNumber: 83, assignment: "" },
    { id: "depot-084", roomNumber: 84, assignment: "Skyttegaardvej 11, st.mf" },
    { id: "depot-085", roomNumber: 85, assignment: "Skyttegaardvej 11, st.th" },
    { id: "depot-086", roomNumber: 86, assignment: "Skyttegaardvej 11, 1.th" },
    { id: "depot-087", roomNumber: 87, assignment: "" },
    { id: "depot-088", roomNumber: 88, assignment: "Skyttegaardvej 11, 1.tv" },
    { id: "depot-089", roomNumber: 89, assignment: "Skyttegaardvej 11, 2.mf" }
  ];

  const DEPOT_ALLOWED_ASSIGNMENTS = new Set(["", ...ADDRESSES]);

  let sessionToken = "";
  let rows = [];
  let updatedAt = null;
  let parkingShowAddresses = true;
  let savedParkingShowAddresses = true;
  let parkingHasShowAddressesField = false;
  let hasParkingRowChanges = false;
  let hasUnsavedChanges = false;
  let priceRows = [];
  let priceUpdatedAt = null;
  let hasUnsavedPriceChanges = false;
  const pricing = window.EfoCellarPricing;
  let cellarRooms = [];
  let cellarUpdatedAt = null;
  let cellarShowAddresses = true;
  let savedCellarShowAddresses = true;
  let cellarHasShowAddressesField = false;
  let hasCellarRoomChanges = false;
  let hasUnsavedCellarChanges = false;
  let cellarWaitlistRows = [];
  let cellarWaitlistUpdatedAt = null;
  let hasUnsavedCellarWaitlistChanges = false;
  let depotRooms = [];
  let depotUpdatedAt = null;
  let hasUnsavedDepotChanges = false;
  let chatbotEnabled = true;
  let savedChatbotEnabled = true;
  let chatbotUpdatedAt = null;
  let hasUnsavedChatbotChanges = false;
  const TAB_IDS = ["parking", "price", "cellar", "depot", "chatbot", "nemaffald"];
  const TAB_BASE_LABELS = {
    parking: "Parkering",
    price: "Prisblad",
    cellar: "Kælderrum",
    depot: "Kælder/depotrum",
    chatbot: "Chatbot",
    nemaffald: "NemAffald"
  };
  const TAB_HASH_ALIASES = {
    parkering: "parking",
    prisblad: "price",
    kaelderrum: "cellar",
    depotrum: "depot",
    haveaffald: "nemaffald"
  };
  let activeTab = "parking";

  function resolveInitialTab() {
    const raw = window.location.hash.replace(/^#/, "").trim().toLowerCase();
    const mapped = TAB_HASH_ALIASES[raw] || raw;
    return TAB_IDS.includes(mapped) ? mapped : "parking";
  }

  function updateTabDirtyIndicators() {
    const dirtyMap = {
      parking: hasUnsavedChanges,
      price: hasUnsavedPriceChanges,
      cellar: hasUnsavedCellarChanges || hasUnsavedCellarWaitlistChanges,
      depot: hasUnsavedDepotChanges,
      chatbot: hasUnsavedChatbotChanges,
      nemaffald: false
    };
    adminTabButtons.forEach((button) => {
      const tabId = button.dataset.tab;
      const dirty = Boolean(dirtyMap[tabId]);
      const label = TAB_BASE_LABELS[tabId] || button.textContent.trim();
      button.classList.toggle("has-unsaved", dirty);
      button.setAttribute("aria-label", dirty ? `${label} (ikke-gemte ændringer)` : label);
    });
  }

  function setActiveTab(tabId, { updateHash = true, focusTab = false } = {}) {
    const nextTab = TAB_IDS.includes(tabId) ? tabId : "parking";
    activeTab = nextTab;
    adminTabButtons.forEach((button) => {
      const isActive = button.dataset.tab === nextTab;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-selected", isActive ? "true" : "false");
      button.tabIndex = isActive ? 0 : -1;
      if (isActive && focusTab) button.focus();
    });
    adminTabPanels.forEach((panel) => {
      panel.hidden = panel.dataset.tabPanel !== nextTab;
    });
    if (updateHash && window.history?.replaceState) {
      window.history.replaceState(null, "", `#${nextTab}`);
    }
  }

  let depotFilter = "all";

  function setStatus(element, message, kind = "") {
    element.textContent = message;
    element.classList.remove("is-error", "is-success");
    if (kind) element.classList.add(`is-${kind}`);
  }

  function apiErrorMessage(status, details) {
    if (status === 401) return "GitHub afviste adgangsnøglen. Kontroller, at tokenen er kopieret korrekt og stadig er aktiv.";
    if (status === 403) return "GitHub afviste anmodningen. Kontroller, at tokenen er aktiv, at Vigerslev-Skyttegard har godkendt den, og at den har Actions: Read and write ved gemning.";
    if (status === 404) return "GitHub fandt ikke repositoryet eller workflowet. Kontroller, at repositoryet hedder Vigerslev-Skyttegard/bestyrelsen, og at workflowet ligger på main.";
    if (status === 422) return "GitHub kunne ikke starte workflowet. Kontroller, at workflow_dispatch er aktiveret, og at workflowet ligger på main.";
    return details || `GitHub returnerede HTTP ${status}.`;
  }

  async function githubRequest(url, token, options = {}) {
    const response = await fetch(url, {
      ...options,
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${token}`,
        "X-GitHub-Api-Version": API_VERSION,
        ...(options.headers || {})
      }
    });
    if (response.status === 204) return null;
    let result = null;
    try { result = await response.json(); } catch (_error) { result = null; }
    if (!response.ok) throw new Error(apiErrorMessage(response.status, result?.message));
    return result;
  }

  async function verifyGitHubToken(token) {
    const user = await githubRequest("https://api.github.com/user", token);
    if (!user || typeof user.login !== "string") throw new Error("GitHub kunne ikke bekræfte tokenens ejerkonto.");
    if (user.login.toLowerCase() !== ALLOWED_GITHUB_LOGIN.toLowerCase()) {
      throw new Error(`Denne administration accepterer kun en token fra GitHub-kontoen ${ALLOWED_GITHUB_LOGIN}. Den indtastede token tilhører ${user.login}.`);
    }
    return user;
  }

  // Sikrer, at data altid består af de 69 faste boliger - aldrig færre eller flere.
  function normalizeRows(value) {
    const incoming = new Map();
    if (Array.isArray(value)) {
      value.forEach((item) => {
        const address = String(item?.address || "").trim();
        if (ADDRESSES.includes(address) && !incoming.has(address)) incoming.set(address, item);
      });
    }
    return ADDRESSES.map((address, index) => {
      const item = incoming.get(address) || {};
      return {
        id: String(item.id || `apt-${String(index + 1).padStart(3, "0")}`),
        address,
        car: String(item.car || "").trim(),
        motorcycle: String(item.motorcycle || "").trim()
      };
    });
  }

  async function fetchPublicData() {
    const cacheBuster = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const response = await fetch(`${DATA_URL}&_=${cacheBuster}`, {
      headers: {
        Accept: "application/vnd.github.raw+json",
        "X-GitHub-Api-Version": API_VERSION
      },
      cache: "no-store"
    });
    if (!response.ok) {
      if (response.status === 403 && response.headers?.get("X-RateLimit-Remaining") === "0") {
        throw new Error("GitHubs offentlige API har midlertidigt nået sin grænse. Prøv igen om lidt.");
      }
      throw new Error(`Parkeringsdata kunne ikke hentes (HTTP ${response.status}).`);
    }
    const parsed = await response.json();
    if (!parsed || parsed.schemaVersion !== 1 || !Array.isArray(parsed.rows)) {
      throw new Error("data.json har ikke det forventede format.");
    }
    return {
      rows: normalizeRows(parsed.rows),
      updatedAt: parsed.updatedAt || null,
      showAddresses: parsed.showAddresses !== false,
      hasShowAddressesField: typeof parsed.showAddresses === "boolean"
    };
  }

  async function fetchSavedData(expectedUpdatedAt) {
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const data = await fetchPublicData();
      if (data.updatedAt === expectedUpdatedAt) return data;
      if (attempt < 4) await sleep(800);
    }
    throw new Error("Workflowet er gennemført, men GitHub har endnu ikke vist den nye datafil. Prøv at genindlæse om et øjeblik.");
  }

  function roundPriceAmount(value) {
    const rounded = Math.round((Number(value) + Number.EPSILON) * 100) / 100;
    return Math.abs(rounded - Math.round(rounded)) < 1e-9 ? Math.round(rounded) : rounded;
  }

  function normalizePriceRows(value) {
    if (!Array.isArray(value)) throw new Error("Prisbladet indeholder ikke en liste over priser.");
    if (value.length < 1 || value.length > 100) throw new Error("Prisbladet skal indeholde mellem 1 og 100 ydelser.");
    const seenIds = new Set();
    return value.map((item, index) => {
      const id = String(item?.id || `price-${String(index + 1).padStart(3, "0")}`).trim();
      const title = String(item?.title || "").trim();
      const description = String(item?.description || "").trim();
      const rawAmount = Number(item?.amount);
      const unit = String(item?.unit || "").trim();
      if (!/^[A-Za-z0-9_-]{1,80}$/.test(id) || seenIds.has(id)) throw new Error("Prisbladet indeholder et ugyldigt eller gentaget række-id.");
      if (!title || title.length > 160) throw new Error("Hver ydelse skal have en titel på højst 160 tegn.");
      if (description.length > 400) throw new Error("En prisbeskrivelse er længere end 400 tegn.");
      if (!Number.isFinite(rawAmount) || rawAmount < 0 || rawAmount > 1000000) throw new Error(`Prisen for “${title}” skal være et beløb mellem 0 og 1.000.000 kr.`);
      if (unit.length > 40) throw new Error("En pris-enhed må højst være 40 tegn.");
      const amount = roundPriceAmount(rawAmount);
      const cleanRow = { id, title, description, amount, unit };
      const hasBaseYear = item && item.baseYear !== undefined && item.baseYear !== null && item.baseYear !== "";
      const hasAnnualInc = item && item.annualIncreasePercent !== undefined && item.annualIncreasePercent !== null && item.annualIncreasePercent !== "";
      if (hasBaseYear) {
        const baseYear = Number(item.baseYear);
        if (!Number.isInteger(baseYear) || baseYear < 2000 || baseYear > 2100) {
          throw new Error(`Basisår for “${title}” skal være et helt årstal mellem 2000 og 2100.`);
        }
        cleanRow.baseYear = baseYear;
      }
      if (hasAnnualInc) {
        const annualIncreasePercent = Number(item.annualIncreasePercent);
        if (!Number.isFinite(annualIncreasePercent) || annualIncreasePercent < 0 || annualIncreasePercent > 50) {
          throw new Error(`Årlig stigning for “${title}” skal være mellem 0 og 50 %.`);
        }
        cleanRow.annualIncreasePercent = roundPriceAmount(annualIncreasePercent);
      }
      if (hasBaseYear || hasAnnualInc || item?._persistIndexFields) {
        cleanRow._persistIndexFields = true;
      }
      seenIds.add(id);
      return cleanRow;
    });
  }

  function serializePriceRowsForSave(list) {
    return normalizePriceRows(list).map((item) => {
      const payloadRow = {
        id: item.id,
        title: item.title,
        description: item.description,
        amount: item.amount,
        unit: item.unit
      };
      if (item._persistIndexFields) {
        if (Number.isInteger(item.baseYear)) payloadRow.baseYear = item.baseYear;
        if (typeof item.annualIncreasePercent === "number") payloadRow.annualIncreasePercent = item.annualIncreasePercent;
      }
      return payloadRow;
    });
  }

  async function fetchPublicPriceData() {
    const cacheBuster = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const response = await fetch(`${PRICE_DATA_URL}&_=${cacheBuster}`, {
      headers: { Accept: "application/vnd.github.raw+json", "X-GitHub-Api-Version": API_VERSION },
      cache: "no-store"
    });
    if (!response.ok) {
      if (response.status === 403 && response.headers?.get("X-RateLimit-Remaining") === "0") {
        throw new Error("GitHubs offentlige API har midlertidigt nået sin grænse. Prøv igen om lidt.");
      }
      throw new Error(`Prisbladet kunne ikke hentes (HTTP ${response.status}). Kontroller, at generalforsamling/prisblad.json er lagt i repositoryet bestyrelsen.`);
    }
    const parsed = await response.json();
    if (!parsed || parsed.schemaVersion !== 1 || !Array.isArray(parsed.rows)) throw new Error("prisblad.json har ikke det forventede format.");
    return { rows: normalizePriceRows(parsed.rows), updatedAt: parsed.updatedAt || null };
  }

  async function fetchSavedPriceData(expectedUpdatedAt) {
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const data = await fetchPublicPriceData();
      if (data.updatedAt === expectedUpdatedAt) return data;
      if (attempt < 4) await sleep(800);
    }
    throw new Error("Prisworkflowet er gennemført, men GitHub har endnu ikke vist den nye prisfil. Prøv at genindlæse om et øjeblik.");
  }

  function sleep(ms) { return new Promise((resolve) => window.setTimeout(resolve, ms)); }

  function normalizeCellarRooms(value) {
    if (!Array.isArray(value) || value.length !== CELLAR_DEFAULTS.length) {
      throw new Error(`Kælderrumsdataene skal indeholde præcis ${CELLAR_DEFAULTS.length} faste lokaler.`);
    }
    return CELLAR_DEFAULTS.map((fixed, index) => {
      const item = value[index];
      if (!item || item.id !== fixed.id || item.roomNumber !== fixed.roomNumber) {
        throw new Error(`Kælderrum ${fixed.roomNumber} mangler eller står i forkert rækkefølge.`);
      }
      // Arealet er fastlagt for hvert lokale og kan ikke ændres i administrationen.
      // Brug altid den godkendte størrelse fra CELLAR_DEFAULTS, også hvis ældre data
      // indeholder en forkert værdi fra den tidligere redigerbare m²-funktion.
      const storedAddress = String(item.tenantAddress ?? "").trim();
      const tenantAddress = CELLAR_LEGACY_ADDRESS_MAP.get(storedAddress) || storedAddress;
      if (tenantAddress && !CELLAR_ADDRESS_OPTIONS.has(tenantAddress)) {
        throw new Error(`Lejeradressen for lokale ${fixed.roomNumber} findes ikke på adresselisten. Vælg en adresse fra dropdown-listen.`);
      }
      return { ...fixed, tenantAddress };
    });
  }

  async function fetchPublicCellarData() {
    const cacheBuster = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const response = await fetch(`${CELLAR_DATA_URL}&_=${cacheBuster}`, {
      headers: { Accept: "application/vnd.github.raw+json", "X-GitHub-Api-Version": API_VERSION },
      cache: "no-store"
    });
    if (!response.ok) {
      if (response.status === 403 && response.headers?.get("X-RateLimit-Remaining") === "0") {
        throw new Error("GitHubs offentlige API har midlertidigt nået sin grænse. Prøv igen om lidt.");
      }
      throw new Error(`Kælderrumsdata kunne ikke hentes (HTTP ${response.status}). Kontroller, at kaelderrum/data.json findes i repositoryet bestyrelsen.`);
    }
    const parsed = await response.json();
    if (!parsed || parsed.schemaVersion !== 1 || !Array.isArray(parsed.rooms)) throw new Error("kaelderrum/data.json har ikke det forventede format.");
    return {
      rooms: normalizeCellarRooms(parsed.rooms),
      updatedAt: parsed.updatedAt || null,
      showAddresses: parsed.showAddresses !== false,
      hasShowAddressesField: typeof parsed.showAddresses === "boolean"
    };
  }

  async function fetchSavedCellarData(expectedUpdatedAt) {
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const data = await fetchPublicCellarData();
      if (data.updatedAt === expectedUpdatedAt) return data;
      if (attempt < 4) await sleep(800);
    }
    throw new Error("Workflowet er gennemført, men GitHub har endnu ikke vist de nye kælderrumsdata. Prøv at genindlæse om et øjeblik.");
  }

  function normalizeCellarWaitlistRows(value) {
    const incoming = new Map();
    if (Array.isArray(value)) {
      value.forEach((item) => {
        const address = String(item?.address || "").trim();
        if (ADDRESSES.includes(address) && !incoming.has(address)) incoming.set(address, item);
      });
    }
    return ADDRESSES.map((address, index) => {
      const item = incoming.get(address) || {};
      return {
        id: String(item.id || `apt-${String(index + 1).padStart(3, "0")}`),
        address,
        waitlist: String(item.waitlist ?? "").trim()
      };
    });
  }

  async function fetchPublicCellarWaitlistData() {
    const cacheBuster = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const response = await fetch(`${CELLAR_WAITLIST_DATA_URL}&_=${cacheBuster}`, {
      headers: { Accept: "application/vnd.github.raw+json", "X-GitHub-Api-Version": API_VERSION },
      cache: "no-store"
    });
    if (response.status === 404) {
      return { rows: normalizeCellarWaitlistRows([]), updatedAt: null, missingInRepo: true };
    }
    if (!response.ok) {
      if (response.status === 403 && response.headers?.get("X-RateLimit-Remaining") === "0") {
        throw new Error("GitHubs offentlige API har midlertidigt nået sin grænse. Prøv igen om lidt.");
      }
      throw new Error(`Kælderrumsventelisten kunne ikke hentes (HTTP ${response.status}).`);
    }
    const parsed = await response.json();
    if (!parsed || parsed.schemaVersion !== 1 || !Array.isArray(parsed.rows)) {
      throw new Error("kaelderrum/venteliste.json har ikke det forventede format.");
    }
    return { rows: normalizeCellarWaitlistRows(parsed.rows), updatedAt: parsed.updatedAt || null, missingInRepo: false };
  }

  async function fetchSavedCellarWaitlistData(expectedUpdatedAt) {
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const data = await fetchPublicCellarWaitlistData();
      if (!data.missingInRepo && data.updatedAt === expectedUpdatedAt) return data;
      if (attempt < 4) await sleep(800);
    }
    throw new Error("Workflowet er gennemført, men GitHub har endnu ikke vist den nye kælderrumsventeliste. Prøv at genindlæse om et øjeblik.");
  }

  function normalizeDepotText(value) {
    return String(value || "")
      .toLowerCase()
      .replace(/å/g, "aa")
      .replace(/æ/g, "ae")
      .replace(/ø/g, "oe")
      .replace(/[.,]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  const DEPOT_NORMALIZED_ADDRESS_MAP = new Map(
    ADDRESSES.map((address) => [normalizeDepotText(address), address])
  );

  function normalizeDepotAssignment(value) {
    const raw = String(value ?? "").trim();
    if (!raw || normalizeDepotText(raw) === "fyldt rum") return "";
    return DEPOT_NORMALIZED_ADDRESS_MAP.get(normalizeDepotText(raw)) || raw;
  }

  function normalizeDepotRooms(value) {
    if (!Array.isArray(value) || value.length !== DEPOT_DEFAULTS.length) {
      throw new Error(`Kælder-/depotrumsdataene skal indeholde præcis ${DEPOT_DEFAULTS.length} faste rum.`);
    }
    return DEPOT_DEFAULTS.map((fixed, index) => {
      const item = value[index];
      if (!item || item.id !== fixed.id || item.roomNumber !== fixed.roomNumber) {
        throw new Error(`Kælder-/depotrum ${fixed.roomNumber} mangler eller står i forkert rækkefølge.`);
      }
      const assignment = normalizeDepotAssignment(item.assignment);
      if (!DEPOT_ALLOWED_ASSIGNMENTS.has(assignment)) {
        throw new Error(`Lejligheden eller statussen for kælder-/depotrum ${fixed.roomNumber} findes ikke på listen. Vælg en værdi fra dropdown-listen.`);
      }
      return { id: fixed.id, roomNumber: fixed.roomNumber, assignment };
    });
  }

  async function fetchPublicDepotData() {
    const cacheBuster = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const response = await fetch(`${DEPOT_DATA_URL}&_=${cacheBuster}`, {
      headers: { Accept: "application/vnd.github.raw+json", "X-GitHub-Api-Version": API_VERSION },
      cache: "no-store"
    });
    if (response.status === 404) {
      return { rooms: normalizeDepotRooms(DEPOT_DEFAULTS), updatedAt: null, missingInRepo: true };
    }
    if (!response.ok) {
      if (response.status === 403 && response.headers?.get("X-RateLimit-Remaining") === "0") {
        throw new Error("GitHubs offentlige API har midlertidigt nået sin grænse. Prøv igen om lidt.");
      }
      throw new Error(`Kælder/depotrum kunne ikke hentes (HTTP ${response.status}).`);
    }
    const parsed = await response.json();
    if (!parsed || parsed.schemaVersion !== 1 || !Array.isArray(parsed.rooms)) {
      throw new Error("depotrum/data.json har ikke det forventede format.");
    }
    return { rooms: normalizeDepotRooms(parsed.rooms), updatedAt: parsed.updatedAt || null, missingInRepo: false };
  }

  async function fetchSavedDepotData(expectedUpdatedAt) {
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const data = await fetchPublicDepotData();
      if (!data.missingInRepo && data.updatedAt === expectedUpdatedAt) return data;
      if (attempt < 4) await sleep(800);
    }
    throw new Error("Workflowet er gennemført, men GitHub har endnu ikke vist de nye kælder-/depotrumsdata. Prøv at genindlæse om et øjeblik.");
  }

  function isLocalPreviewHost() {
    const host = window.location.hostname;
    return host === "localhost" || host === "127.0.0.1" || host.endsWith(".run.app");
  }

  async function fetchPublicChatbotConfig() {
    const cacheBuster = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    if (!isLocalPreviewHost()) {
      try {
        const ghResponse = await fetch(`${CHATBOT_DATA_URL}&_=${cacheBuster}`, {
          headers: { Accept: "application/vnd.github.raw+json", "X-GitHub-Api-Version": API_VERSION },
          cache: "no-store"
        });
        if (ghResponse.ok) {
          const parsed = await ghResponse.json();
          if (parsed && typeof parsed.enabled === "boolean") {
            return { enabled: parsed.enabled, updatedAt: parsed.updatedAt || null, source: "github" };
          }
        }
      } catch (_error) {
        // Falder tilbage til sidens lokale config.json, hvis bestyrelsen/chatbot/config.json endnu ikke findes.
      }
    }

    const localUrl = new URL(LOCAL_CHATBOT_CONFIG_URL, window.location.origin);
    localUrl.searchParams.set("_", cacheBuster);
    const localResponse = await fetch(localUrl, { cache: "no-store" });
    if (!localResponse.ok) {
      throw new Error(`Chatbot-indstillingen kunne ikke hentes (HTTP ${localResponse.status}).`);
    }
    const parsed = await localResponse.json();
    if (!parsed || typeof parsed.enabled !== "boolean") {
      throw new Error("chatbot/config/config.json har ikke det forventede format.");
    }
    return { enabled: parsed.enabled, updatedAt: parsed.updatedAt || null, source: "local" };
  }

  async function fetchSavedChatbotConfig(expectedUpdatedAt) {
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const cacheBuster = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const response = await fetch(`${CHATBOT_DATA_URL}&_=${cacheBuster}`, {
        headers: { Accept: "application/vnd.github.raw+json", "X-GitHub-Api-Version": API_VERSION },
        cache: "no-store"
      });
      if (response.ok) {
        const parsed = await response.json();
        if (parsed && parsed.updatedAt === expectedUpdatedAt) {
          return { enabled: parsed.enabled !== false, updatedAt: parsed.updatedAt || null, source: "github" };
        }
      }
      if (attempt < 4) await sleep(800);
    }
    throw new Error("Workflowet er gennemført, men GitHub har endnu ikke vist den nye chatbot-indstilling. Prøv at genindlæse om et øjeblik.");
  }

  async function waitForWorkflowById(runId, token) {
    const startedAt = Date.now();
    while (Date.now() - startedAt < RUN_TIMEOUT_MS) {
      const run = await githubRequest(`${API_ROOT}/actions/runs/${encodeURIComponent(runId)}`, token);
      if (run.status === "completed") {
        if (run.conclusion !== "success") throw new Error(`GitHub-workflowet sluttede med status: ${run.conclusion || "ukendt"}. Se Actions i repositoryet bestyrelsen for fejlen.`);
        return run;
      }
      setStatus(mainStatus, "GitHub behandler ændringerne …");
      await sleep(POLL_INTERVAL_MS);
    }
    throw new Error("GitHub accepterede gemmeanmodningen, men workflowet blev ikke færdigt inden for tidsgrænsen. Kontroller Actions i repositoryet bestyrelsen.");
  }

  async function waitForWorkflowByRequestId(requestId, token) {
    const startedAt = Date.now();
    const runsUrl = `${API_ROOT}/actions/workflows/${encodeURIComponent(WORKFLOW_FILE)}/runs?branch=${encodeURIComponent(GITHUB_BRANCH)}&event=workflow_dispatch&per_page=100`;
    const expectedTitle = `${RUN_NAME_PREFIX}${requestId}`;
    while (Date.now() - startedAt < RUN_TIMEOUT_MS) {
      const result = await githubRequest(runsUrl, token);
      const run = Array.isArray(result?.workflow_runs) ? result.workflow_runs.find((item) => item.display_title === expectedTitle) : null;
      if (run) {
        if (run.status === "completed") {
          if (run.conclusion !== "success") throw new Error(`GitHub-workflowet sluttede med status: ${run.conclusion || "ukendt"}. Se Actions i repositoryet bestyrelsen for fejlen.`);
          return run;
        }
        setStatus(mainStatus, "GitHub behandler ændringerne …");
      }
      await sleep(POLL_INTERVAL_MS);
    }
    throw new Error("GitHub modtog gemmeanmodningen, men workflowet blev ikke færdigt inden for tidsgrænsen. Kontroller Actions i repositoryet bestyrelsen.");
  }

  async function dispatchWorkflow(token, data) {
    const payload = JSON.stringify(data);
    if (payload.length > 60000) throw new Error("Parkeringsdataene er for store til at blive sendt til GitHub.");
    const requestId = `save-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    const result = await githubRequest(DISPATCH_URL, token, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ref: GITHUB_BRANCH, inputs: { payload, request_id: requestId } })
    });
    if (result && Number.isInteger(result.workflow_run_id)) return waitForWorkflowById(result.workflow_run_id, token);
    if (result === null) return waitForWorkflowByRequestId(requestId, token);
    throw new Error("GitHub returnerede et uventet svar på workflow-anmodningen.");
  }

  async function waitForPriceWorkflowById(runId, token) {
    const startedAt = Date.now();
    while (Date.now() - startedAt < RUN_TIMEOUT_MS) {
      const run = await githubRequest(`${API_ROOT}/actions/runs/${encodeURIComponent(runId)}`, token);
      if (run.status === "completed") {
        if (run.conclusion !== "success") throw new Error(`Prisworkflowet sluttede med status: ${run.conclusion || "ukendt"}. Se Actions i repositoryet bestyrelsen for fejlen.`);
        return run;
      }
      setStatus(priceStatus, "GitHub opdaterer prisbladet …");
      await sleep(POLL_INTERVAL_MS);
    }
    throw new Error("GitHub accepterede prisændringerne, men workflowet blev ikke færdigt inden for tidsgrænsen. Kontroller Actions i repositoryet bestyrelsen.");
  }

  async function waitForPriceWorkflowByRequestId(requestId, token) {
    const startedAt = Date.now();
    const runsUrl = `${API_ROOT}/actions/workflows/${encodeURIComponent(PRICE_WORKFLOW_FILE)}/runs?branch=${encodeURIComponent(GITHUB_BRANCH)}&event=workflow_dispatch&per_page=100`;
    const expectedTitle = `${PRICE_RUN_NAME_PREFIX}${requestId}`;
    while (Date.now() - startedAt < RUN_TIMEOUT_MS) {
      const result = await githubRequest(runsUrl, token);
      const run = Array.isArray(result?.workflow_runs) ? result.workflow_runs.find((item) => item.display_title === expectedTitle) : null;
      if (run) {
        if (run.status === "completed") {
          if (run.conclusion !== "success") throw new Error(`Prisworkflowet sluttede med status: ${run.conclusion || "ukendt"}. Se Actions i repositoryet bestyrelsen for fejlen.`);
          return run;
        }
        setStatus(priceStatus, "GitHub opdaterer prisbladet …");
      }
      await sleep(POLL_INTERVAL_MS);
    }
    throw new Error("GitHub modtog prisændringerne, men workflowet blev ikke færdigt inden for tidsgrænsen. Kontroller Actions i repositoryet bestyrelsen.");
  }

  async function dispatchPriceWorkflow(token, data) {
    const payload = JSON.stringify(data);
    if (payload.length > 30000) throw new Error("Prisbladet er for stort til at blive sendt til GitHub.");
    const requestId = `save-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    const result = await githubRequest(PRICE_DISPATCH_URL, token, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ref: GITHUB_BRANCH, inputs: { payload, request_id: requestId } })
    });
    if (result && Number.isInteger(result.workflow_run_id)) return waitForPriceWorkflowById(result.workflow_run_id, token);
    if (result === null) return waitForPriceWorkflowByRequestId(requestId, token);
    throw new Error("GitHub returnerede et uventet svar på prisworkflow-anmodningen.");
  }

  async function waitForCellarWorkflowById(runId, token) {
    const startedAt = Date.now();
    while (Date.now() - startedAt < RUN_TIMEOUT_MS) {
      const run = await githubRequest(`${API_ROOT}/actions/runs/${encodeURIComponent(runId)}`, token);
      if (run.status === "completed") {
        if (run.conclusion !== "success") throw new Error(`Kælderrumsworkflowet sluttede med status: ${run.conclusion || "ukendt"}. Se Actions i repositoryet bestyrelsen.`);
        return run;
      }
      setStatus(cellarStatus, "GitHub opdaterer kælderrummene …");
      await sleep(POLL_INTERVAL_MS);
    }
    throw new Error("GitHub accepterede ændringerne, men kælderrumsworkflowet blev ikke færdigt inden for tidsgrænsen.");
  }

  async function waitForCellarWorkflowByRequestId(requestId, token) {
    const startedAt = Date.now();
    const runsUrl = `${API_ROOT}/actions/workflows/${encodeURIComponent(CELLAR_WORKFLOW_FILE)}/runs?branch=${encodeURIComponent(GITHUB_BRANCH)}&event=workflow_dispatch&per_page=100`;
    const expectedTitle = `${CELLAR_RUN_NAME_PREFIX}${requestId}`;
    while (Date.now() - startedAt < RUN_TIMEOUT_MS) {
      const result = await githubRequest(runsUrl, token);
      const run = Array.isArray(result?.workflow_runs) ? result.workflow_runs.find((item) => item.display_title === expectedTitle) : null;
      if (run) {
        if (run.status === "completed") {
          if (run.conclusion !== "success") throw new Error(`Kælderrumsworkflowet sluttede med status: ${run.conclusion || "ukendt"}. Se Actions i repositoryet bestyrelsen.`);
          return run;
        }
        setStatus(cellarStatus, "GitHub opdaterer kælderrummene …");
      }
      await sleep(POLL_INTERVAL_MS);
    }
    throw new Error("GitHub modtog gemmeanmodningen, men kælderrumsworkflowet blev ikke færdigt inden for tidsgrænsen.");
  }

  async function dispatchCellarWorkflow(token, data) {
    const payload = JSON.stringify(data);
    if (payload.length > 20000) throw new Error("Kælderrumsdataene er for store til at blive sendt til GitHub.");
    const requestId = `save-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    const result = await githubRequest(CELLAR_DISPATCH_URL, token, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ref: GITHUB_BRANCH, inputs: { payload, request_id: requestId } })
    });
    if (result && Number.isInteger(result.workflow_run_id)) return waitForCellarWorkflowById(result.workflow_run_id, token);
    if (result === null) return waitForCellarWorkflowByRequestId(requestId, token);
    throw new Error("GitHub returnerede et uventet svar på kælderrumsworkflow-anmodningen.");
  }

  async function waitForCellarWaitlistWorkflowById(runId, token) {
    const startedAt = Date.now();
    while (Date.now() - startedAt < RUN_TIMEOUT_MS) {
      const run = await githubRequest(`${API_ROOT}/actions/runs/${encodeURIComponent(runId)}`, token);
      if (run.status === "completed") {
        if (run.conclusion !== "success") throw new Error(`Kælderrumsventeliste-workflowet sluttede med status: ${run.conclusion || "ukendt"}. Se Actions i repositoryet bestyrelsen.`);
        return run;
      }
      if (cellarWaitlistStatus) setStatus(cellarWaitlistStatus, "GitHub opdaterer ventelisten til kælderrum …");
      await sleep(POLL_INTERVAL_MS);
    }
    throw new Error("GitHub accepterede ændringerne, men venteliste-workflowet blev ikke færdigt inden for tidsgrænsen.");
  }

  async function waitForCellarWaitlistWorkflowByRequestId(requestId, token) {
    const startedAt = Date.now();
    const runsUrl = `${API_ROOT}/actions/workflows/${encodeURIComponent(CELLAR_WAITLIST_WORKFLOW_FILE)}/runs?branch=${encodeURIComponent(GITHUB_BRANCH)}&event=workflow_dispatch&per_page=100`;
    const expectedTitle = `${CELLAR_WAITLIST_RUN_NAME_PREFIX}${requestId}`;
    while (Date.now() - startedAt < RUN_TIMEOUT_MS) {
      const result = await githubRequest(runsUrl, token);
      const run = Array.isArray(result?.workflow_runs) ? result.workflow_runs.find((item) => item.display_title === expectedTitle) : null;
      if (run) {
        if (run.status === "completed") {
          if (run.conclusion !== "success") throw new Error(`Kælderrumsventeliste-workflowet sluttede med status: ${run.conclusion || "ukendt"}. Se Actions i repositoryet bestyrelsen.`);
          return run;
        }
        if (cellarWaitlistStatus) setStatus(cellarWaitlistStatus, "GitHub opdaterer ventelisten til kælderrum …");
      }
      await sleep(POLL_INTERVAL_MS);
    }
    throw new Error("GitHub modtog gemmeanmodningen, men venteliste-workflowet blev ikke færdigt inden for tidsgrænsen.");
  }

  async function dispatchCellarWaitlistWorkflow(token, data) {
    const payload = JSON.stringify(data);
    if (payload.length > 40000) throw new Error("Kælderrumsventelisten er for stor til at blive sendt til GitHub.");
    const requestId = `save-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    const result = await githubRequest(CELLAR_WAITLIST_DISPATCH_URL, token, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ref: GITHUB_BRANCH, inputs: { payload, request_id: requestId } })
    });
    if (result && Number.isInteger(result.workflow_run_id)) return waitForCellarWaitlistWorkflowById(result.workflow_run_id, token);
    if (result === null) return waitForCellarWaitlistWorkflowByRequestId(requestId, token);
    throw new Error("GitHub returnerede et uventet svar på venteliste-workflow-anmodningen.");
  }

  async function waitForDepotWorkflowById(runId, token) {
    const startedAt = Date.now();
    while (Date.now() - startedAt < RUN_TIMEOUT_MS) {
      const run = await githubRequest(`${API_ROOT}/actions/runs/${encodeURIComponent(runId)}`, token);
      if (run.status === "completed") {
        if (run.conclusion !== "success") throw new Error(`Kælder-/depotrumworkflowet sluttede med status: ${run.conclusion || "ukendt"}. Se Actions i repositoryet bestyrelsen.`);
        return run;
      }
      if (depotStatus) setStatus(depotStatus, "GitHub opdaterer kælder/depotrum …");
      await sleep(POLL_INTERVAL_MS);
    }
    throw new Error("GitHub accepterede ændringerne, men kælder-/depotrumworkflowet blev ikke færdigt inden for tidsgrænsen.");
  }

  async function waitForDepotWorkflowByRequestId(requestId, token) {
    const startedAt = Date.now();
    const runsUrl = `${API_ROOT}/actions/workflows/${encodeURIComponent(DEPOT_WORKFLOW_FILE)}/runs?branch=${encodeURIComponent(GITHUB_BRANCH)}&event=workflow_dispatch&per_page=100`;
    const expectedTitle = `${DEPOT_RUN_NAME_PREFIX}${requestId}`;
    while (Date.now() - startedAt < RUN_TIMEOUT_MS) {
      const result = await githubRequest(runsUrl, token);
      const run = Array.isArray(result?.workflow_runs) ? result.workflow_runs.find((item) => item.display_title === expectedTitle) : null;
      if (run) {
        if (run.status === "completed") {
          if (run.conclusion !== "success") throw new Error(`Kælder-/depotrumworkflowet sluttede med status: ${run.conclusion || "ukendt"}. Se Actions i repositoryet bestyrelsen.`);
          return run;
        }
        if (depotStatus) setStatus(depotStatus, "GitHub opdaterer kælder/depotrum …");
      }
      await sleep(POLL_INTERVAL_MS);
    }
    throw new Error("GitHub modtog gemmeanmodningen, men kælder-/depotrumworkflowet blev ikke færdigt inden for tidsgrænsen.");
  }

  async function dispatchDepotWorkflow(token, data) {
    const payload = JSON.stringify(data);
    if (payload.length > 25000) throw new Error("Kælder-/depotrumsdataene er for store til at blive sendt til GitHub.");
    const requestId = `save-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    const result = await githubRequest(DEPOT_DISPATCH_URL, token, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ref: GITHUB_BRANCH, inputs: { payload, request_id: requestId } })
    });
    if (result && Number.isInteger(result.workflow_run_id)) return waitForDepotWorkflowById(result.workflow_run_id, token);
    if (result === null) return waitForDepotWorkflowByRequestId(requestId, token);
    throw new Error("GitHub returnerede et uventet svar på kælder-/depotrumworkflow-anmodningen.");
  }

  async function waitForChatbotWorkflowById(runId, token) {
    const startedAt = Date.now();
    while (Date.now() - startedAt < RUN_TIMEOUT_MS) {
      const run = await githubRequest(`${API_ROOT}/actions/runs/${encodeURIComponent(runId)}`, token);
      if (run.status === "completed") {
        if (run.conclusion !== "success") throw new Error(`Chatbot-workflowet sluttede med status: ${run.conclusion || "ukendt"}. Se Actions i repositoryet bestyrelsen for fejlen.`);
        return run;
      }
      setStatus(chatbotStatus, "GitHub opdaterer chatbot-indstillingen …");
      await sleep(POLL_INTERVAL_MS);
    }
    throw new Error("GitHub accepterede chatbot-ændringen, men workflowet blev ikke færdigt inden for tidsgrænsen.");
  }

  async function waitForChatbotWorkflowByRequestId(requestId, token) {
    const startedAt = Date.now();
    const runsUrl = `${API_ROOT}/actions/workflows/${encodeURIComponent(CHATBOT_WORKFLOW_FILE)}/runs?branch=${encodeURIComponent(GITHUB_BRANCH)}&event=workflow_dispatch&per_page=100`;
    const expectedTitle = `${CHATBOT_RUN_NAME_PREFIX}${requestId}`;
    while (Date.now() - startedAt < RUN_TIMEOUT_MS) {
      const result = await githubRequest(runsUrl, token);
      const run = Array.isArray(result?.workflow_runs) ? result.workflow_runs.find((item) => item.display_title === expectedTitle) : null;
      if (run) {
        if (run.status === "completed") {
          if (run.conclusion !== "success") throw new Error(`Chatbot-workflowet sluttede med status: ${run.conclusion || "ukendt"}. Se Actions i repositoryet bestyrelsen for fejlen.`);
          return run;
        }
        setStatus(chatbotStatus, "GitHub opdaterer chatbot-indstillingen …");
      }
      await sleep(POLL_INTERVAL_MS);
    }
    throw new Error("GitHub modtog chatbot-ændringen, men workflowet blev ikke færdigt inden for tidsgrænsen.");
  }

  async function dispatchChatbotWorkflow(token, data) {
    const payload = JSON.stringify(data);
    const requestId = `save-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    const result = await githubRequest(CHATBOT_DISPATCH_URL, token, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ref: GITHUB_BRANCH, inputs: { payload, request_id: requestId } })
    });
    if (result && Number.isInteger(result.workflow_run_id)) return waitForChatbotWorkflowById(result.workflow_run_id, token);
    if (result === null) return waitForChatbotWorkflowByRequestId(requestId, token);
    throw new Error("GitHub returnerede et uventet svar på chatbot-workflow-anmodningen.");
  }

  function formatTodayInCopenhagen() {
    const parts = new Intl.DateTimeFormat("da-DK", {
      timeZone: "Europe/Copenhagen", day: "2-digit", month: "2-digit", year: "numeric"
    }).formatToParts(new Date());
    const part = (type) => parts.find((item) => item.type === type)?.value || "";
    return `${part("day")}/${part("month")}/${part("year")}`;
  }

  function getSelectedRow() {
    const address = addressInput.value.trim();
    const key = vehicleTypeInput.value;
    if (!address || !VEHICLE_KEYS.includes(key)) return null;
    const row = rows.find((item) => item.address === address);
    return row ? { row, key, value: String(row[key] || "").trim() } : null;
  }

  function updateRegistrationField() {
    const selection = getSelectedRow();
    if (!selection) {
      registrationLabel.textContent = "Ventelistedato / nummerplade";
      registrationInput.value = "";
      registrationInput.disabled = true;
      registrationInput.readOnly = true;
      registrationInput.placeholder = "Vælg først adresse og køretøjstype";
      registrationHelp.textContent = "Når du tilmelder en bolig til ventelisten, registreres dags dato automatisk. Når en parkeringsplads tildeles, erstattes datoen med nummerpladen.";
      rowSubmit.disabled = true;
      rowSubmit.textContent = "Tilmeld på venteliste";
      rowClear.hidden = true;
      return;
    }

    const vehicleLabel = selection.key === "car" ? "Bil" : "MC/scooter";
    registrationInput.disabled = false;
    rowSubmit.disabled = false;
    if (!selection.value) {
      registrationLabel.textContent = `Ventelistedato - ${vehicleLabel}`;
      registrationInput.value = formatTodayInCopenhagen();
      registrationInput.readOnly = true;
      registrationInput.placeholder = "Dags dato sættes automatisk";
      registrationHelp.textContent = `Når du tilmelder ${selection.row.address} til ventelisten for ${vehicleLabel.toLowerCase()}, registreres dags dato automatisk. Når pladsen tildeles, kan datoen erstattes med nummerpladen.`;
      rowSubmit.textContent = "Tilmeld på venteliste";
      rowClear.hidden = true;
    } else {
      registrationLabel.textContent = `Ventelistedato / nummerplade - ${vehicleLabel}`;
      registrationInput.value = selection.value;
      registrationInput.readOnly = false;
      registrationInput.placeholder = "Skriv nummerpladen, når pladsen tildeles";
      registrationHelp.textContent = `Nuværende værdi for ${selection.row.address}: ${selection.value}. Når parkeringspladsen tildeles, erstatter du ventelistedatoen med nummerpladen og vælger Opdater.`;
      rowSubmit.textContent = "Opdater dato / nummerplade";
      rowClear.hidden = false;
    }
  }

  function renderVisibilityToggle(button, visible) {
    if (!button) return;
    const isVisible = visible !== false;
    button.setAttribute("aria-checked", isVisible ? "true" : "false");
    const label = button.querySelector(".admin-visibility-state");
    if (label) {
      label.textContent = isVisible ? "Adresser vises" : "Adresser skjules";
    }
  }

  function renderParkingVisibilityToggle() {
    renderVisibilityToggle(parkingAddressToggle, parkingShowAddresses);
  }

  function getSavedParkingHelpText() {
    return updatedAt
      ? `Seneste gemte ændring: ${new Intl.DateTimeFormat("da-DK", { dateStyle: "medium", timeStyle: "short" }).format(new Date(updatedAt))}.`
      : "Standardoversigten indeholder alle 69 boliger med tomme felter.";
  }

  function syncParkingDirtyState() {
    hasUnsavedChanges = hasParkingRowChanges || parkingShowAddresses !== savedParkingShowAddresses;
    saveButton.disabled = !hasUnsavedChanges;
    if (hasUnsavedChanges) {
      changeState.textContent = "Du har ændringer, som ikke er gemt";
      saveHelp.textContent = "Når du gemmer, starter et kontrolleret GitHub Actions-workflow. Det opdaterer kun parkeringsoversigtens data.json.";
    } else {
      changeState.textContent = "Ingen ikke-gemte ændringer";
      saveHelp.textContent = getSavedParkingHelpText();
    }
    updateTabDirtyIndicators();
  }

  function markDirty() {
    hasParkingRowChanges = true;
    syncParkingDirtyState();
  }

  function clearEditor() {
    addressInput.value = "";
    vehicleTypeInput.value = "";
    updateRegistrationField();
  }

  function createActionButton(label, rowId, vehicleType) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.dataset.action = "select";
    button.dataset.rowId = rowId;
    button.dataset.vehicleType = vehicleType;
    return button;
  }

  function renderRows() {
    const fragment = document.createDocumentFragment();
    rows.forEach((item) => {
      const tr = document.createElement("tr");
      [item.address, item.car, item.motorcycle].forEach((value) => {
        const cell = document.createElement("td");
        cell.textContent = value || "";
        tr.appendChild(cell);
      });
      const actionCell = document.createElement("td");
      const actions = document.createElement("div");
      actions.className = "admin-row-actions";
      actions.appendChild(createActionButton("Vælg bil", item.id, "car"));
      actions.appendChild(createActionButton("Vælg MC/scooter", item.id, "motorcycle"));
      actionCell.appendChild(actions);
      tr.appendChild(actionCell);
      fragment.appendChild(tr);
    });
    rowsBody.replaceChildren(fragment);
    const registrations = rows.reduce((count, item) => count + (item.car ? 1 : 0) + (item.motorcycle ? 1 : 0), 0);
    rowCount.textContent = `${rows.length} boliger · ${registrations} venteliste-/parkeringsregistreringer`;
  }

  function applyData(data) {
    rows = normalizeRows(data.rows);
    updatedAt = data.updatedAt || null;
    savedParkingShowAddresses = data.showAddresses !== false;
    parkingShowAddresses = savedParkingShowAddresses;
    parkingHasShowAddressesField = Boolean(data.hasShowAddressesField);
    hasParkingRowChanges = false;
    clearEditor();
    renderRows();
    renderParkingVisibilityToggle();
    syncParkingDirtyState();
  }

  function formatAdminPrice(row) {
    if (pricing) {
      return pricing.formatRowPrice(row, "prisblad");
    }
    const amount = new Intl.NumberFormat("da-DK", { maximumFractionDigits: 2 }).format(row.amount);
    return `Kr. ${amount},-${row.unit ? ` ${row.unit}` : ""}`;
  }

  function renderPriceRows() {
    const fragment = document.createDocumentFragment();
    priceRows.forEach((item) => {
      const tr = document.createElement("tr");
      const nameCell = document.createElement("td");
      const title = document.createElement("strong");
      title.textContent = item.title;
      nameCell.appendChild(title);
      if (item.description) {
        const description = document.createElement("div");
        description.className = "admin-price-description";
        description.textContent = item.description;
        nameCell.appendChild(description);
      }
      if (pricing) {
        const regNote = pricing.formatRegulationNote(item);
        if (regNote) {
          const regulation = document.createElement("div");
          regulation.className = "admin-price-description";
          regulation.textContent = regNote;
          nameCell.appendChild(regulation);
        }
      }
      const amountCell = document.createElement("td");
      amountCell.className = "admin-price-amount";
      amountCell.textContent = formatAdminPrice(item);
      const actionCell = document.createElement("td");
      const actions = document.createElement("div");
      actions.className = "admin-price-actions";
      const edit = document.createElement("button");
      edit.type = "button";
      edit.textContent = "Rediger";
      edit.dataset.priceAction = "edit";
      edit.dataset.priceId = item.id;
      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "Slet";
      remove.dataset.priceAction = "delete";
      remove.dataset.priceId = item.id;
      actions.append(edit, remove);
      actionCell.appendChild(actions);
      tr.append(nameCell, amountCell, actionCell);
      fragment.appendChild(tr);
    });
    priceRowsBody.replaceChildren(fragment);
    priceCount.textContent = `${priceRows.length} ydelser i prisbladet`;
  }

  function clearPriceEditor() {
    priceForm.reset();
    priceRowIdInput.value = "";
    if (priceIndexationFields) priceIndexationFields.hidden = false;
    const defaultBaseYear = pricing ? pricing.getCurrentCopenhagenYear() : new Date().getFullYear();
    if (priceBaseYearInput) priceBaseYearInput.value = String(defaultBaseYear);
    if (priceAnnualIncreaseInput) priceAnnualIncreaseInput.value = "0";
    priceFormHeading.textContent = "Tilføj pris";
    priceFormSubmit.textContent = "Tilføj pris";
    priceFormCancel.hidden = true;
  }

  function markPriceDirty() {
    hasUnsavedPriceChanges = true;
    priceSaveButton.disabled = false;
    priceChangeState.textContent = "Du har prisændringer, som ikke er gemt";
    priceSaveHelp.textContent = "Når du gemmer, starter et separat GitHub Actions-workflow. Det opdaterer kun generalforsamling/prisblad.json og ændrer ikke parkeringsdataene.";
    updateTabDirtyIndicators();
  }

  function getCellarPriceRow() {
    return priceRows.find((item) => item.id === CELLAR_PRICE_ID) || null;
  }

  function getActiveCellarYear() {
    return pricing ? pricing.getCurrentCopenhagenYear() : new Date().getFullYear();
  }

  function getCellarPricePerM2(year = getActiveCellarYear()) {
    const price = getCellarPriceRow();
    if (!price) return null;
    return pricing ? pricing.calculateIndexedAmount(price, year) : price.amount;
  }

  function formatCellarMoney(amount) {
    if (pricing) {
      return `${pricing.formatCurrency(amount, { style: "currency" })} / md.`;
    }
    return `${new Intl.NumberFormat("da-DK", { maximumFractionDigits: 2 }).format(amount)} kr. / md.`;
  }

  function updateAdminCellarRateSummary() {
    if (!cellarRateSummary) return;
    const price = getCellarPriceRow();
    if (!price) {
      cellarRateSummary.textContent = "M²-pris fra prisbladet afventer indlæsning.";
      return;
    }
    const currentYear = getActiveCellarYear();
    const rule = pricing ? pricing.getIndexationRule(price) : { isIndexed: false, baseYear: 2026, annualIncreasePercent: 0, baseAmount: price.amount };
    const activeRate = getCellarPricePerM2(currentYear);
    if (rule.isIndexed) {
      const rateText = pricing ? pricing.formatCurrency(activeRate, { style: "currency" }) : `${activeRate} kr.`;
      const baseText = pricing ? pricing.formatCurrency(rule.baseAmount, { style: "currency" }) : `${rule.baseAmount} kr.`;
      const pctText = pricing ? pricing.formatDanishNumber(rule.annualIncreasePercent) : "2";
      cellarRateSummary.textContent = `Gældende takst i ${currentYear}: ${rateText} pr. m² pr. md. (+${pctText} % automatisk pr. 1. januar fra basisår ${rule.baseYear}: ${baseText}/m²).`;
    } else {
      cellarRateSummary.textContent = `Gældende takst: ${formatCellarMoney(activeRate)} pr. m².`;
    }
  }

  function setCellarRowCalculatedCells(tr, room) {
    const currentYear = getActiveCellarYear();
    const price = getCellarPriceRow();
    const rate = getCellarPricePerM2(currentYear);
    const rentCell = tr.querySelector("[data-cellar-rent]");
    const stateCell = tr.querySelector("[data-cellar-state]");
    const validArea = Number.isFinite(Number(room.areaM2)) && Number(room.areaM2) > 0;
    if (rate === null || !validArea) {
      rentCell.textContent = "Pris ikke tilgængelig";
    } else {
      const monthlyRent = pricing
        ? pricing.calculateRoomMonthlyRent(room.areaM2, price, currentYear)
        : Number(room.areaM2) * rate;
      rentCell.textContent = formatCellarMoney(monthlyRent);
    }
    const rented = String(room.tenantAddress || "").trim().length > 0;
    stateCell.textContent = rented ? "Udlejet" : "Ledigt";
    stateCell.classList.toggle("is-rented", rented);
    stateCell.classList.toggle("is-available", !rented);
  }

  function renderCellarRooms() {
    updateAdminCellarRateSummary();
    if (!cellarRowsBody) return;
    const fragment = document.createDocumentFragment();
    cellarRooms.forEach((room) => {
      const tr = document.createElement("tr");
      tr.dataset.roomId = room.id;
      const numberCell = document.createElement("td");
      numberCell.textContent = String(room.roomNumber);
      const addressCell = document.createElement("td");
      const addressSelect = document.createElement("select");
      addressSelect.setAttribute("aria-label", `Lejeradresse for lokale ${room.roomNumber}`);
      addressSelect.dataset.cellarField = "tenantAddress";
      addressSelect.dataset.roomId = room.id;
      const emptyOption = document.createElement("option");
      emptyOption.value = "";
      emptyOption.textContent = "Ledigt / vælg adresse …";
      addressSelect.appendChild(emptyOption);
      ADDRESSES.forEach((address) => {
        const option = document.createElement("option");
        option.value = address;
        option.textContent = address;
        addressSelect.appendChild(option);
      });
      const externalOption = document.createElement("option");
      externalOption.value = CELLAR_EXTERNAL_ADDRESS;
      externalOption.textContent = CELLAR_EXTERNAL_ADDRESS;
      addressSelect.appendChild(externalOption);
      addressSelect.value = room.tenantAddress;
      addressCell.appendChild(addressSelect);
      const areaCell = document.createElement("td");
      areaCell.className = "admin-cellar-area";
      areaCell.textContent = `${new Intl.NumberFormat("da-DK", { maximumFractionDigits: 2 }).format(room.areaM2)} m²`;
      const rentCell = document.createElement("td");
      rentCell.className = "admin-cellar-rent";
      rentCell.dataset.cellarRent = "true";
      const stateCell = document.createElement("td");
      stateCell.className = "admin-cellar-status";
      stateCell.dataset.cellarState = "true";
      tr.append(numberCell, addressCell, areaCell, rentCell, stateCell);
      setCellarRowCalculatedCells(tr, room);
      fragment.appendChild(tr);
    });
    cellarRowsBody.replaceChildren(fragment);
  }

  function renderCellarVisibilityToggle() {
    renderVisibilityToggle(cellarAddressToggle, cellarShowAddresses);
  }

  function getSavedCellarHelpText() {
    return cellarUpdatedAt
      ? `Seneste gemte ændring: ${new Intl.DateTimeFormat("da-DK", { dateStyle: "medium", timeStyle: "short" }).format(new Date(cellarUpdatedAt))}. Lokalenumre og m²-størrelser er faste.`
      : "Alle 11 lokaler og deres m²-størrelser er faste. En tom adresse betyder ledigt; en udfyldt adresse betyder udlejet.";
  }

  function syncCellarDirtyState() {
    hasUnsavedCellarChanges = hasCellarRoomChanges || cellarShowAddresses !== savedCellarShowAddresses;
    cellarSaveButton.disabled = !hasUnsavedCellarChanges;
    if (hasUnsavedCellarChanges) {
      cellarChangeState.textContent = "Du har kælderrumsændringer, som ikke er gemt";
      cellarSaveHelp.textContent = "Gemningen opdaterer kun kaelderrum/data.json. Lokalerne har faste m²-størrelser; ændr den fælles m²-pris i prisbladet via posten “Leje af kælderrum”.";
    } else {
      cellarChangeState.textContent = "Ingen ikke-gemte ændringer";
      cellarSaveHelp.textContent = getSavedCellarHelpText();
    }
    updateTabDirtyIndicators();
  }

  function markCellarDirty() {
    hasCellarRoomChanges = true;
    syncCellarDirtyState();
  }

  function applyCellarData(data) {
    cellarRooms = normalizeCellarRooms(data.rooms);
    cellarUpdatedAt = data.updatedAt || null;
    savedCellarShowAddresses = data.showAddresses !== false;
    cellarShowAddresses = savedCellarShowAddresses;
    cellarHasShowAddressesField = Boolean(data.hasShowAddressesField);
    hasCellarRoomChanges = false;
    renderCellarRooms();
    renderCellarVisibilityToggle();
    syncCellarDirtyState();
  }

  function applyPriceData(data) {
    priceRows = normalizePriceRows(data.rows);
    priceUpdatedAt = data.updatedAt || null;
    const cellarPriceMissing = !priceRows.some((item) => item.id === CELLAR_PRICE_ID);
    if (cellarPriceMissing) priceRows.push({ ...CELLAR_PRICE_DEFAULT });
    hasUnsavedPriceChanges = cellarPriceMissing;
    clearPriceEditor();
    renderPriceRows();
    priceSaveButton.disabled = !hasUnsavedPriceChanges;
    priceChangeState.textContent = cellarPriceMissing
      ? "Ny prispost til kælderrum er tilføjet - husk at gemme prisbladet"
      : "Ingen ikke-gemte prisændringer";
    priceSaveHelp.textContent = cellarPriceMissing
      ? "Prisposten “Leje af kælderrum” er tilføjet som kladde til 20 kr. pr. m² pr. måned. Klik Gem prisblad for at gøre prisen aktiv på hjemmesiden. Eksisterende priser er bevaret."
      : (priceUpdatedAt
        ? `Seneste gemte prisændring: ${new Intl.DateTimeFormat("da-DK", { dateStyle: "medium", timeStyle: "short" }).format(new Date(priceUpdatedAt))}. Kun prisbladet gemmes, separat fra parkering.`
        : "Prisbladet indeholder de gældende ydelser og priser.");
    renderCellarRooms();
    updateTabDirtyIndicators();
  }

  async function loadCurrentPriceData() {
    const data = await fetchPublicPriceData();
    applyPriceData(data);
    setStatus(priceStatus, "Prisbladet er indlæst fra repositoryet bestyrelsen.", "success");
  }

  async function loadCurrentData() {
    const data = await fetchPublicData();
    applyData(data);
    setStatus(mainStatus, "Alle 69 adresser er indlæst fra repositoryet bestyrelsen.", "success");
  }

  async function loadCurrentCellarData() {
    const data = await fetchPublicCellarData();
    applyCellarData(data);
    setStatus(cellarStatus, "Alle 11 kælderrum er indlæst fra repositoryet bestyrelsen.", "success");
  }

  function populateCellarWaitlistAddressOptions() {
    if (!cellarWaitlistAddressInput) return;
    const currentValue = cellarWaitlistAddressInput.value;
    const statusByAddress = new Map(
      cellarWaitlistRows
        .filter((item) => Boolean(item && item.address && item.waitlist))
        .map((item) => [item.address, String(item.waitlist).trim()])
    );
    const fragment = document.createDocumentFragment();
    const emptyOption = document.createElement("option");
    emptyOption.value = "";
    emptyOption.textContent = "Vælg adresse …";
    fragment.appendChild(emptyOption);
    ADDRESSES.forEach((address) => {
      const option = document.createElement("option");
      option.value = address;
      const existing = statusByAddress.get(address);
      option.textContent = existing ? `${address} (${existing})` : address;
      fragment.appendChild(option);
    });
    cellarWaitlistAddressInput.replaceChildren(fragment);
    cellarWaitlistAddressInput.value = ADDRESSES.includes(currentValue) ? currentValue : "";
  }

  function getSelectedCellarWaitlistRow() {
    if (!cellarWaitlistAddressInput) return null;
    const address = cellarWaitlistAddressInput.value.trim();
    if (!address) return null;
    const row = cellarWaitlistRows.find((item) => item.address === address);
    return row ? { row, value: String(row.waitlist || "").trim() } : null;
  }

  function updateCellarWaitlistField() {
    if (!cellarWaitlistValueInput) return;
    const selection = getSelectedCellarWaitlistRow();
    if (!selection) {
      cellarWaitlistValueLabel.textContent = "Ventelistedato / lokale nr.";
      cellarWaitlistValueInput.value = "";
      cellarWaitlistValueInput.disabled = true;
      cellarWaitlistValueInput.readOnly = true;
      cellarWaitlistValueInput.placeholder = "Vælg først adresse";
      cellarWaitlistHelp.textContent = "Når du tilmelder en bolig til ventelisten, registreres dags dato automatisk. Når et kælderrum tildeles, erstattes datoen med lokale nr. (fx Kælderrum 33).";
      cellarWaitlistSubmit.disabled = true;
      cellarWaitlistSubmit.textContent = "Tilmeld på venteliste";
      cellarWaitlistClear.hidden = true;
      return;
    }

    cellarWaitlistValueInput.disabled = false;
    cellarWaitlistSubmit.disabled = false;
    if (!selection.value) {
      cellarWaitlistValueLabel.textContent = "Ventelistedato - kælderrum";
      cellarWaitlistValueInput.value = formatTodayInCopenhagen();
      cellarWaitlistValueInput.readOnly = true;
      cellarWaitlistValueInput.placeholder = "Dags dato sættes automatisk";
      cellarWaitlistHelp.textContent = `Når du tilmelder ${selection.row.address} til kælderrumsventelisten, registreres dags dato automatisk. Når et kælderrum tildeles, kan datoen erstattes med lokale nr.`;
      cellarWaitlistSubmit.textContent = "Tilmeld på venteliste";
      cellarWaitlistClear.hidden = true;
    } else {
      cellarWaitlistValueLabel.textContent = "Ventelistedato / lokale nr.";
      cellarWaitlistValueInput.value = selection.value;
      cellarWaitlistValueInput.readOnly = false;
      cellarWaitlistValueInput.placeholder = "Fx Kælderrum 33";
      cellarWaitlistHelp.textContent = `Nuværende værdi for ${selection.row.address}: ${selection.value}. Når et kælderrum tildeles, erstatter du ventelistedatoen med lokale nr. og vælger Opdater.`;
      cellarWaitlistSubmit.textContent = "Opdater dato / lokale nr.";
      cellarWaitlistClear.hidden = false;
    }
  }

  function clearCellarWaitlistEditor() {
    if (!cellarWaitlistAddressInput) return;
    cellarWaitlistAddressInput.value = "";
    updateCellarWaitlistField();
  }

  function markCellarWaitlistDirty() {
    hasUnsavedCellarWaitlistChanges = true;
    if (cellarWaitlistSaveButton) cellarWaitlistSaveButton.disabled = false;
    if (cellarWaitlistChangeState) cellarWaitlistChangeState.textContent = "Du har ændringer i kælderrumsventelisten, som ikke er gemt";
    if (cellarWaitlistSaveHelp) cellarWaitlistSaveHelp.textContent = "Når du gemmer, starter et kontrolleret GitHub Actions-workflow. Det opdaterer kun kaelderrum/venteliste.json.";
    updateTabDirtyIndicators();
  }

  function renderCellarWaitlistRows() {
    populateCellarWaitlistAddressOptions();
    const activeEntries = cellarWaitlistRows.filter((item) => Boolean(item.waitlist));
    if (cellarWaitlistCount) {
      cellarWaitlistCount.textContent = activeEntries.length > 0
        ? `Aktive registreringer (${activeEntries.length}): ${activeEntries.map((item) => `${item.address} (${item.waitlist})`).join(" · ")}`
        : "Ingen boliger er registreret på ventelisten endnu.";
    }
  }

  function applyCellarWaitlistData(data) {
    cellarWaitlistRows = normalizeCellarWaitlistRows(data.rows);
    cellarWaitlistUpdatedAt = data.updatedAt || null;
    hasUnsavedCellarWaitlistChanges = false;
    clearCellarWaitlistEditor();
    renderCellarWaitlistRows();
    if (cellarWaitlistSaveButton) cellarWaitlistSaveButton.disabled = true;
    if (cellarWaitlistChangeState) cellarWaitlistChangeState.textContent = "Ingen ikke-gemte ændringer";
    if (cellarWaitlistSaveHelp) {
      if (data.missingInRepo) {
        cellarWaitlistSaveHelp.textContent = "Viser standardoversigten med tomme felter. Læg kaelderrum/venteliste.json og update-cellar-waitlist.yml i repositoryet bestyrelsen for at gemme live via GitHub Actions.";
      } else {
        cellarWaitlistSaveHelp.textContent = cellarWaitlistUpdatedAt
          ? `Seneste gemte ændring: ${new Intl.DateTimeFormat("da-DK", { dateStyle: "medium", timeStyle: "short" }).format(new Date(cellarWaitlistUpdatedAt))}. Kun kaelderrum/venteliste.json bliver opdateret her.`
          : "Standardoversigten indeholder alle 69 boliger med tomme felter. Kun kaelderrum/venteliste.json bliver opdateret her.";
      }
    }
    updateTabDirtyIndicators();
  }

  async function loadCurrentCellarWaitlistData() {
    const data = await fetchPublicCellarWaitlistData();
    applyCellarWaitlistData(data);
    if (cellarWaitlistStatus) {
      if (data.missingInRepo) {
        setStatus(cellarWaitlistStatus, "Standardoversigten for ventelisten er indlæst. Læg kaelderrum/venteliste.json og update-cellar-waitlist.yml i repositoryet bestyrelsen for at gemme live.", "");
      } else {
        setStatus(cellarWaitlistStatus, "Kælderrumsventelisten er indlæst fra repositoryet bestyrelsen.", "success");
      }
    }
  }

  function renderChatbotRadios() {
    if (!chatbotEnabledTrue || !chatbotEnabledFalse) return;
    chatbotEnabledTrue.checked = chatbotEnabled === true;
    chatbotEnabledFalse.checked = chatbotEnabled === false;
  }

  function updateChatbotDirtyState() {
    hasUnsavedChatbotChanges = chatbotEnabled !== savedChatbotEnabled;
    if (chatbotSaveButton) chatbotSaveButton.disabled = !hasUnsavedChatbotChanges;
    if (chatbotChangeState) {
      chatbotChangeState.textContent = hasUnsavedChatbotChanges
        ? "Du har ændringer i chatbot-status, som ikke er gemt"
        : "Ingen ikke-gemte ændringer";
    }
    if (chatbotSaveHelp) {
      if (hasUnsavedChatbotChanges) {
        chatbotSaveHelp.textContent = `Ny indstilling: Chatbotten bliver ${chatbotEnabled ? "aktiveret (synlig)" : "deaktiveret (skjult)"} på hjemmesiden, når du gemmer.`;
      } else {
        chatbotSaveHelp.textContent = chatbotUpdatedAt
          ? `Chatbotten er lige nu ${savedChatbotEnabled ? "aktiveret (synlig)" : "deaktiveret (skjult)"}. Senest gemt: ${new Intl.DateTimeFormat("da-DK", { dateStyle: "medium", timeStyle: "short" }).format(new Date(chatbotUpdatedAt))}.`
          : `Chatbotten er lige nu ${savedChatbotEnabled ? "aktiveret (synlig)" : "deaktiveret (skjult)"} på hjemmesiden.`;
      }
    }
    updateTabDirtyIndicators();
  }

  function applyChatbotConfig(data) {
    savedChatbotEnabled = data.enabled !== false;
    chatbotEnabled = savedChatbotEnabled;
    chatbotUpdatedAt = data.updatedAt || null;
    renderChatbotRadios();
    updateChatbotDirtyState();
  }

  async function loadCurrentChatbotConfig() {
    const data = await fetchPublicChatbotConfig();
    applyChatbotConfig(data);
    setStatus(
      chatbotStatus,
      `Chatbot-status er indlæst (${savedChatbotEnabled ? "Aktiveret" : "Deaktiveret"}).`,
      "success"
    );
  }

  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    setStatus(loginStatus, "Kontrollerer GitHub-adgangen …");
    loginButton.disabled = true;
    const username = usernameInput.value.trim().toLowerCase();
    const candidateToken = tokenInput.value.trim();
    tokenInput.value = "";

    if (username !== SHARED_USERNAME) {
      setStatus(loginStatus, "Brugernavnet er ikke korrekt.", "error");
      loginButton.disabled = false;
      return;
    }
    if (!candidateToken) {
      setStatus(loginStatus, "Indsæt bestyrelsens GitHub-adgangsnøgle.", "error");
      loginButton.disabled = false;
      return;
    }
    try {
      const githubUser = await verifyGitHubToken(candidateToken);
      sessionToken = candidateToken;
      await Promise.all([loadCurrentData(), loadCurrentPriceData(), loadCurrentCellarData(), loadCurrentCellarWaitlistData(), loadCurrentChatbotConfig(), loadCurrentDepotData()]);
      signedInAs.textContent = `GitHub-token bekræftet for ${githubUser.login}.`;
      loginView.hidden = true;
      adminView.hidden = false;
      setActiveTab(resolveInitialTab(), { updateHash: false });
      setStatus(globalStatus || mainStatus, "Du er logget ind. Alle faner er indlæst.", "success");
    } catch (error) {
      sessionToken = "";
      setStatus(loginStatus, error.message || "Login mislykkedes.", "error");
    } finally {
      loginButton.disabled = false;
    }
  });

  addressInput.addEventListener("change", updateRegistrationField);
  vehicleTypeInput.addEventListener("change", updateRegistrationField);

  rowForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const selection = getSelectedRow();
    if (!selection) {
      setStatus(mainStatus, "Vælg først en adresse og køretøjstype.", "error");
      return;
    }

    const { row, key, value: currentValue } = selection;
    if (!currentValue) {
      // Første tilmelding: datoen sættes automatisk til dansk dags dato.
      row[key] = formatTodayInCopenhagen();
      setStatus(mainStatus, `${row.address} er tilmeldt ventelisten for ${key === "car" ? "bil" : "MC/scooter"} med datoen ${row[key]}.`);
    } else {
      const nextValue = registrationInput.value.trim();
      if (!nextValue) {
        setStatus(mainStatus, "Feltet kan ikke gemmes tomt her. Brug Ryd felt, hvis registreringen skal fjernes.", "error");
        return;
      }
      if (nextValue === currentValue) {
        setStatus(mainStatus, "Værdien er uændret.");
        return;
      }
      row[key] = nextValue;
      setStatus(mainStatus, `${row.address}: værdien er opdateret. Husk at gemme ændringerne.`);
    }

    renderRows();
    updateRegistrationField();
    markDirty();
  });

  rowClear.addEventListener("click", () => {
    const selection = getSelectedRow();
    if (!selection || !selection.value) return;
    const { row, key, value } = selection;
    if (!window.confirm(`Vil du fjerne værdien “${value}” for ${row.address} (${key === "car" ? "Bil" : "MC/scooter"})? Adressen bliver stående i oversigten.`)) return;
    row[key] = "";
    renderRows();
    updateRegistrationField();
    markDirty();
    setStatus(mainStatus, `Registreringen for ${row.address} er fjernet fra kladden. Adressen er bevaret. Husk at gemme.`);
  });

  rowsBody.addEventListener("click", (event) => {
    const button = event.target.closest('button[data-action="select"]');
    if (!button) return;
    const row = rows.find((item) => item.id === button.dataset.rowId);
    if (!row) return;
    addressInput.value = row.address;
    vehicleTypeInput.value = button.dataset.vehicleType;
    updateRegistrationField();
    document.querySelector(".admin-editor-card")?.scrollIntoView({ behavior: "smooth", block: "start" });
    registrationInput.focus();
  });

  rowCancel.addEventListener("click", clearEditor);

  if (adminTabsBar) {
    adminTabsBar.addEventListener("click", (event) => {
      const button = event.target.closest(".admin-tab-btn[data-tab]");
      if (!button) return;
      setActiveTab(button.dataset.tab, { updateHash: true, focusTab: false });
    });

    adminTabsBar.addEventListener("keydown", (event) => {
      const button = event.target.closest(".admin-tab-btn[data-tab]");
      if (!button) return;
      const currentIndex = adminTabButtons.indexOf(button);
      if (currentIndex < 0) return;
      let nextIndex = null;
      if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % adminTabButtons.length;
      else if (event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + adminTabButtons.length) % adminTabButtons.length;
      else if (event.key === "Home") nextIndex = 0;
      else if (event.key === "End") nextIndex = adminTabButtons.length - 1;
      if (nextIndex === null) return;
      event.preventDefault();
      setActiveTab(adminTabButtons[nextIndex].dataset.tab, { updateHash: true, focusTab: true });
    });
  }

  refreshButton.addEventListener("click", async () => {
    if ((hasUnsavedChanges || hasUnsavedPriceChanges || hasUnsavedCellarChanges || hasUnsavedCellarWaitlistChanges || hasUnsavedDepotChanges || hasUnsavedChatbotChanges) && !window.confirm("Dine ikke-gemte ændringer i chatbot, parkering, prisblad, kælderrum, venteliste eller kælder/depotrum bliver kasseret. Vil du fortsætte?")) return;
    refreshButton.disabled = true;
    priceRefreshButton.disabled = true;
    cellarRefreshButton.disabled = true;
    if (cellarWaitlistRefreshButton) cellarWaitlistRefreshButton.disabled = true;
    if (depotRefreshButton) depotRefreshButton.disabled = true;
    if (chatbotRefreshButton) chatbotRefreshButton.disabled = true;
    setStatus(globalStatus || mainStatus, "Genindlæser alle faner …");
    try {
      await Promise.all([loadCurrentData(), loadCurrentPriceData(), loadCurrentCellarData(), loadCurrentCellarWaitlistData(), loadCurrentChatbotConfig(), loadCurrentDepotData()]);
      setStatus(globalStatus || mainStatus, "Alle data på fanerne er genindlæst.", "success");
    } catch (error) { setStatus(globalStatus || mainStatus, error.message || "Data kunne ikke genindlæses.", "error"); }
    finally {
      refreshButton.disabled = false;
      priceRefreshButton.disabled = false;
      cellarRefreshButton.disabled = false;
      if (cellarWaitlistRefreshButton) cellarWaitlistRefreshButton.disabled = false;
      if (depotRefreshButton) depotRefreshButton.disabled = false;
      if (chatbotRefreshButton) chatbotRefreshButton.disabled = false;
    }
  });

  function onChatbotRadioChange(event) {
    chatbotEnabled = event.target.value === "true";
    updateChatbotDirtyState();
    setStatus(
      chatbotStatus,
      hasUnsavedChatbotChanges
        ? `Valgt: ${chatbotEnabled ? "Aktiveret" : "Deaktiveret"}. Husk at gemme ændringen.`
        : "Chatbot-status svarer til den gemte indstilling."
    );
  }

  if (chatbotEnabledTrue) chatbotEnabledTrue.addEventListener("change", onChatbotRadioChange);
  if (chatbotEnabledFalse) chatbotEnabledFalse.addEventListener("change", onChatbotRadioChange);

  if (chatbotRefreshButton) {
    chatbotRefreshButton.addEventListener("click", async () => {
      if (hasUnsavedChatbotChanges && !window.confirm("Din ikke-gemte ændring af chatbot-status bliver kasseret. Vil du fortsætte?")) return;
      chatbotRefreshButton.disabled = true;
      setStatus(chatbotStatus, "Genindlæser chatbot-status …");
      try { await loadCurrentChatbotConfig(); }
      catch (error) { setStatus(chatbotStatus, error.message || "Chatbot-status kunne ikke genindlæses.", "error"); }
      finally { chatbotRefreshButton.disabled = false; }
    });
  }

  if (chatbotSaveButton) {
    chatbotSaveButton.addEventListener("click", async () => {
      if (!sessionToken || !hasUnsavedChatbotChanges) return;
      chatbotSaveButton.disabled = true;
      if (chatbotRefreshButton) chatbotRefreshButton.disabled = true;
      setStatus(chatbotStatus, "Gemmer chatbot-indstilling …");
      const nextData = {
        schemaVersion: 1,
        enabled: chatbotEnabled,
        updatedAt: new Date().toISOString()
      };
      try {
        if (isLocalPreviewHost()) {
          const localRes = await fetch(LOCAL_CHATBOT_SAVE_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ enabled: nextData.enabled })
          });
          if (!localRes.ok) {
            throw new Error(`Kunne ikke gemme lokal chatbot-indstilling (HTTP ${localRes.status}).`);
          }
          const savedLocal = await localRes.json();
          applyChatbotConfig({ enabled: savedLocal.enabled, updatedAt: savedLocal.updatedAt });
          setStatus(
            chatbotStatus,
            `Chatbotten er nu ${savedLocal.enabled ? "aktiveret" : "deaktiveret"} i chatbot/config/config.json.`,
            "success"
          );
          return;
        }

        await dispatchChatbotWorkflow(sessionToken, nextData);
        const savedData = await fetchSavedChatbotConfig(nextData.updatedAt);
        applyChatbotConfig(savedData);
        setStatus(
          chatbotStatus,
          `Chatbot-status er gemt (${savedData.enabled ? "Aktiveret" : "Deaktiveret"}).`,
          "success"
        );
      } catch (error) {
        chatbotSaveButton.disabled = !hasUnsavedChatbotChanges;
        setStatus(chatbotStatus, error.message || "Chatbot-indstillingen kunne ikke gemmes.", "error");
      } finally {
        if (chatbotRefreshButton) chatbotRefreshButton.disabled = false;
      }
    });
  }

  cellarRefreshButton.addEventListener("click", async () => {
    if (hasUnsavedCellarChanges && !window.confirm("Dine ikke-gemte ændringer i kælderrummene bliver kasseret. Vil du fortsætte?")) return;
    cellarRefreshButton.disabled = true;
    setStatus(cellarStatus, "Genindlæser kælderrummene …");
    try { await loadCurrentCellarData(); }
    catch (error) { setStatus(cellarStatus, error.message || "Kælderrummene kunne ikke genindlæses.", "error"); }
    finally { cellarRefreshButton.disabled = false; }
  });

  function updateCellarFieldValue(field) {
    const room = cellarRooms.find((item) => item.id === field.dataset.roomId);
    if (!room) return;
    if (field.dataset.cellarField === "tenantAddress") room.tenantAddress = field.value;
    else return;
    const rowElement = cellarRowsBody.querySelector(`tr[data-room-id="${CSS.escape(room.id)}"]`);
    if (rowElement) setCellarRowCalculatedCells(rowElement, room);
    markCellarDirty();
  }

  if (cellarAddressToggle) {
    cellarAddressToggle.addEventListener("click", () => {
      cellarShowAddresses = !cellarShowAddresses;
      renderCellarVisibilityToggle();
      syncCellarDirtyState();
      setStatus(
        cellarStatus,
        cellarShowAddresses !== savedCellarShowAddresses
          ? `Offentlig adressevisning for kælderrum: ${cellarShowAddresses ? "Adresser vises" : "Adresser skjules"}. Husk at klikke på Gem kælderrum.`
          : "Adressevisning svarer til den gemte indstilling."
      );
    });
  }

  cellarRowsBody.addEventListener("change", (event) => {
    const field = event.target.closest('select[data-cellar-field="tenantAddress"][data-room-id]');
    if (field) updateCellarFieldValue(field);
  });

  cellarSaveButton.addEventListener("click", async () => {
    if (!sessionToken || !hasUnsavedCellarChanges) return;
    cellarSaveButton.disabled = true;
    cellarRefreshButton.disabled = true;
    setStatus(cellarStatus, "Sender kælderrumsændringerne til GitHub Actions …");
    try {
      const nextData = {
        schemaVersion: 1,
        updatedAt: new Date().toISOString(),
        rooms: normalizeCellarRooms(cellarRooms)
      };
      if (cellarHasShowAddressesField || cellarShowAddresses !== savedCellarShowAddresses || cellarShowAddresses === false) {
        nextData.showAddresses = cellarShowAddresses;
      }
      await dispatchCellarWorkflow(sessionToken, nextData);
      const savedData = await fetchSavedCellarData(nextData.updatedAt);
      applyCellarData(savedData);
      setStatus(cellarStatus, "Kælderrummene er gemt. Kun kaelderrum/data.json er opdateret.", "success");
    } catch (error) {
      cellarSaveButton.disabled = !hasUnsavedCellarChanges;
      setStatus(cellarStatus, error.message || "Kælderrummene kunne ikke gemmes.", "error");
    } finally { cellarRefreshButton.disabled = false; }
  });

  if (cellarWaitlistAddressInput) {
    cellarWaitlistAddressInput.addEventListener("change", updateCellarWaitlistField);
  }

  if (cellarWaitlistForm) {
    cellarWaitlistForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const selection = getSelectedCellarWaitlistRow();
      if (!selection) {
        if (cellarWaitlistStatus) setStatus(cellarWaitlistStatus, "Vælg først en adresse.", "error");
        return;
      }

      const { row, value: currentValue } = selection;
      if (!currentValue) {
        row.waitlist = formatTodayInCopenhagen();
        if (cellarWaitlistStatus) {
          setStatus(cellarWaitlistStatus, `${row.address} er tilmeldt kælderrumsventelisten med datoen ${row.waitlist}. Husk at gemme.`);
        }
      } else {
        const nextValue = cellarWaitlistValueInput.value.trim();
        if (!nextValue) {
          if (cellarWaitlistStatus) {
            setStatus(cellarWaitlistStatus, "Feltet kan ikke gemmes tomt her. Brug Ryd felt, hvis registreringen skal fjernes.", "error");
          }
          return;
        }
        if (nextValue === currentValue) {
          if (cellarWaitlistStatus) setStatus(cellarWaitlistStatus, "Værdien er uændret.");
          return;
        }
        row.waitlist = nextValue;
        if (cellarWaitlistStatus) setStatus(cellarWaitlistStatus, `${row.address}: værdien er opdateret. Husk at gemme ventelisten.`);
      }

      renderCellarWaitlistRows();
      updateCellarWaitlistField();
      markCellarWaitlistDirty();
    });
  }

  if (cellarWaitlistClear) {
    cellarWaitlistClear.addEventListener("click", () => {
      const selection = getSelectedCellarWaitlistRow();
      if (!selection || !selection.value) return;
      const { row, value } = selection;
      if (!window.confirm(`Vil du fjerne værdien “${value}” for ${row.address} fra kælderrumsventelisten? Adressen bliver stående i oversigten.`)) return;
      row.waitlist = "";
      renderCellarWaitlistRows();
      updateCellarWaitlistField();
      markCellarWaitlistDirty();
      if (cellarWaitlistStatus) setStatus(cellarWaitlistStatus, `Registreringen for ${row.address} er fjernet fra kladden. Husk at gemme.`);
    });
  }

  if (cellarWaitlistCancel) {
    cellarWaitlistCancel.addEventListener("click", clearCellarWaitlistEditor);
  }

  if (cellarWaitlistRefreshButton) {
    cellarWaitlistRefreshButton.addEventListener("click", async () => {
      if (hasUnsavedCellarWaitlistChanges && !window.confirm("Dine ikke-gemte ændringer i kælderrumsventelisten bliver kasseret. Vil du fortsætte?")) return;
      cellarWaitlistRefreshButton.disabled = true;
      if (cellarWaitlistStatus) setStatus(cellarWaitlistStatus, "Genindlæser ventelisten …");
      try { await loadCurrentCellarWaitlistData(); }
      catch (error) { if (cellarWaitlistStatus) setStatus(cellarWaitlistStatus, error.message || "Ventelisten kunne ikke genindlæses.", "error"); }
      finally { cellarWaitlistRefreshButton.disabled = false; }
    });
  }

  if (cellarWaitlistSaveButton) {
    cellarWaitlistSaveButton.addEventListener("click", async () => {
      if (!sessionToken || !hasUnsavedCellarWaitlistChanges) return;
      cellarWaitlistSaveButton.disabled = true;
      if (cellarWaitlistRefreshButton) cellarWaitlistRefreshButton.disabled = true;
      if (cellarWaitlistStatus) setStatus(cellarWaitlistStatus, "Sender ventelisteændringerne til GitHub Actions …");
      try {
        const nextData = {
          schemaVersion: 1,
          updatedAt: new Date().toISOString(),
          rows: normalizeCellarWaitlistRows(cellarWaitlistRows)
        };
        await dispatchCellarWaitlistWorkflow(sessionToken, nextData);
        const savedData = await fetchSavedCellarWaitlistData(nextData.updatedAt);
        applyCellarWaitlistData(savedData);
        if (cellarWaitlistStatus) setStatus(cellarWaitlistStatus, "Kælderrumsventelisten er gemt. Kun kaelderrum/venteliste.json er opdateret.", "success");
      } catch (error) {
        cellarWaitlistSaveButton.disabled = !hasUnsavedCellarWaitlistChanges;
        if (cellarWaitlistStatus) setStatus(cellarWaitlistStatus, error.message || "Kælderrumsventelisten kunne ikke gemmes.", "error");
      } finally {
        if (cellarWaitlistRefreshButton) cellarWaitlistRefreshButton.disabled = false;
      }
    });
  }

  priceForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const id = priceRowIdInput.value.trim();
    const title = priceTitleInput.value.trim();
    const description = priceDescriptionInput.value.trim();
    const rawAmount = Number(String(priceAmountInput.value).replace(",", "."));
    const unit = priceUnitInput.value.trim();
    if (!title || title.length > 160 || description.length > 400 || !Number.isFinite(rawAmount) || rawAmount < 0 || rawAmount > 1000000 || unit.length > 40) {
      setStatus(priceStatus, "Kontroller ydelse, beskrivelse og pris. Prisen skal være mellem 0 og 1.000.000 kr.", "error");
      return;
    }
    const amount = roundPriceAmount(rawAmount);
    const defaultBaseYear = pricing ? pricing.getCurrentCopenhagenYear() : new Date().getFullYear();
    let baseYear = defaultBaseYear;
    let annualIncreasePercent = 0;
    if (priceBaseYearInput && priceAnnualIncreaseInput) {
      baseYear = Number(priceBaseYearInput.value || defaultBaseYear);
      annualIncreasePercent = Number(String(priceAnnualIncreaseInput.value || "0").replace(",", "."));
      if (!Number.isInteger(baseYear) || baseYear < 2000 || baseYear > 2100) {
        setStatus(priceStatus, "Basisår skal være et helt årstal mellem 2000 og 2100.", "error");
        return;
      }
      if (!Number.isFinite(annualIncreasePercent) || annualIncreasePercent < 0 || annualIncreasePercent > 50) {
        setStatus(priceStatus, "Årlig stigning skal være mellem 0 og 50 %.", "error");
        return;
      }
      annualIncreasePercent = roundPriceAmount(annualIncreasePercent);
    }

    if (id) {
      const index = priceRows.findIndex((item) => item.id === id);
      if (index < 0) { setStatus(priceStatus, "Den valgte prispost findes ikke længere. Genindlæs prisbladet.", "error"); return; }
      const existing = priceRows[index];
      const updatedRow = { id, title, description, amount, unit };
      if (annualIncreasePercent > 0 || id === CELLAR_PRICE_ID || existing._persistIndexFields) {
        updatedRow.baseYear = baseYear;
        updatedRow.annualIncreasePercent = annualIncreasePercent;
        updatedRow._persistIndexFields = true;
      }
      priceRows[index] = updatedRow;
      setStatus(priceStatus, `“${title}” er ændret i kladden. Husk at gemme prisbladet.`);
    } else {
      if (priceRows.length >= 100) {
        setStatus(priceStatus, "Prisbladet kan højst indeholde 100 ydelser.", "error");
        return;
      }
      const newId = `price-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const newRow = { id: newId, title, description, amount, unit };
      if (annualIncreasePercent > 0) {
        newRow.baseYear = baseYear;
        newRow.annualIncreasePercent = annualIncreasePercent;
        newRow._persistIndexFields = true;
      }
      priceRows.push(newRow);
      setStatus(priceStatus, `“${title}” er tilføjet i kladden. Husk at gemme prisbladet.`);
    }
    clearPriceEditor();
    renderPriceRows();
    renderCellarRooms();
    markPriceDirty();
  });

  priceRowsBody.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-price-action]");
    if (!button) return;
    const item = priceRows.find((row) => row.id === button.dataset.priceId);
    if (!item) return;
    if (button.dataset.priceAction === "edit") {
      priceRowIdInput.value = item.id;
      priceTitleInput.value = item.title;
      priceDescriptionInput.value = item.description;
      priceAmountInput.value = String(item.amount);
      priceUnitInput.value = item.unit;
      if (priceIndexationFields) {
        priceIndexationFields.hidden = false;
        const hasIndexRule = item.id === CELLAR_PRICE_ID || Number.isInteger(item.baseYear) || typeof item.annualIncreasePercent === "number";
        if (hasIndexRule && pricing) {
          const rule = pricing.getIndexationRule(item);
          priceBaseYearInput.value = String(rule.baseYear);
          priceAnnualIncreaseInput.value = String(rule.annualIncreasePercent);
        } else {
          priceBaseYearInput.value = String(Number.isInteger(item.baseYear) ? item.baseYear : (pricing ? pricing.getCurrentCopenhagenYear() : new Date().getFullYear()));
          priceAnnualIncreaseInput.value = String(typeof item.annualIncreasePercent === "number" ? item.annualIncreasePercent : 0);
        }
      }
      priceFormHeading.textContent = "Rediger pris";
      priceFormSubmit.textContent = "Opdater pris";
      priceFormCancel.hidden = false;
      priceTitleInput.focus();
      document.querySelector(".admin-price-section")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    if (button.dataset.priceAction === "delete") {
      if (item.id === CELLAR_PRICE_ID) {
        setStatus(priceStatus, "Prisposten “Leje af kælderrum” er knyttet til kælderrumsoversigten og kan ikke slettes. Du kan ændre beløbet.", "error");
        return;
      }
      if (priceRows.length <= 1) {
        setStatus(priceStatus, "Prisbladet skal mindst indeholde en ydelse. Rediger den sidste række i stedet for at slette den.", "error");
        return;
      }
      if (!window.confirm(`Vil du slette “${item.title}” fra prisbladet? Ændringen træder først i kraft, når du gemmer.`)) return;
      priceRows = priceRows.filter((row) => row.id !== item.id);
      clearPriceEditor();
      renderPriceRows();
      renderCellarRooms();
      markPriceDirty();
      setStatus(priceStatus, `“${item.title}” er fjernet fra kladden. Husk at gemme prisbladet.`);
    }
  });

  priceFormCancel.addEventListener("click", clearPriceEditor);

  priceRefreshButton.addEventListener("click", async () => {
    if (hasUnsavedPriceChanges && !window.confirm("Dine ikke-gemte prisændringer bliver kasseret. Vil du fortsætte?")) return;
    priceRefreshButton.disabled = true;
    setStatus(priceStatus, "Genindlæser prisblad …");
    try { await loadCurrentPriceData(); }
    catch (error) { setStatus(priceStatus, error.message || "Prisbladet kunne ikke genindlæses.", "error"); }
    finally { priceRefreshButton.disabled = false; }
  });

  priceSaveButton.addEventListener("click", async () => {
    if (!sessionToken || !hasUnsavedPriceChanges) return;
    priceSaveButton.disabled = true;
    priceRefreshButton.disabled = true;
    setStatus(priceStatus, "Sender prisændringerne til GitHub Actions …");
    try {
      const nextData = {
        schemaVersion: 1,
        updatedAt: new Date().toISOString(),
        rows: serializePriceRowsForSave(priceRows)
      };
      await dispatchPriceWorkflow(sessionToken, nextData);
      const savedData = await fetchSavedPriceData(nextData.updatedAt);
      applyPriceData(savedData);
      setStatus(priceStatus, "Prisbladet er gemt. Kun generalforsamling/prisblad.json er opdateret.", "success");
    } catch (error) {
      priceSaveButton.disabled = !hasUnsavedPriceChanges;
      setStatus(priceStatus, error.message || "Prisbladet kunne ikke gemmes.", "error");
    } finally { priceRefreshButton.disabled = false; }
  });

  if (parkingAddressToggle) {
    parkingAddressToggle.addEventListener("click", () => {
      parkingShowAddresses = !parkingShowAddresses;
      renderParkingVisibilityToggle();
      syncParkingDirtyState();
      setStatus(
        mainStatus,
        parkingShowAddresses !== savedParkingShowAddresses
          ? `Offentlig adressevisning for parkering: ${parkingShowAddresses ? "Adresser vises" : "Adresser skjules"}. Husk at klikke på Gem ændringer.`
          : "Adressevisning svarer til den gemte indstilling."
      );
    });
  }

  saveButton.addEventListener("click", async () => {
    if (!sessionToken || !hasUnsavedChanges) return;
    saveButton.disabled = true;
    refreshButton.disabled = true;
    setStatus(mainStatus, "Sender ændringerne til GitHub Actions …");
    try {
      const nextData = {
        schemaVersion: 1,
        updatedAt: new Date().toISOString(),
        rows: normalizeRows(rows)
      };
      if (parkingHasShowAddressesField || parkingShowAddresses !== savedParkingShowAddresses || parkingShowAddresses === false) {
        nextData.showAddresses = parkingShowAddresses;
      }
      await dispatchWorkflow(sessionToken, nextData);
      const savedData = await fetchSavedData(nextData.updatedAt);
      applyData(savedData);
      setStatus(mainStatus, "Ventelisten er gemt. Alle 69 adresser er bevaret, og kun data.json er opdateret.", "success");
    } catch (error) {
      saveButton.disabled = !hasUnsavedChanges;
      setStatus(mainStatus, error.message || "Ændringerne kunne ikke gemmes.", "error");
    } finally { refreshButton.disabled = false; }
  });

  function isDepotApartment(assignment) {
    return Boolean(assignment);
  }

  function matchesDepotFilter(room, filter) {
    if (filter === "all") return true;
    if (filter === "unpaid") return isDepotApartment(room.assignment);
    if (filter === "empty") return !isDepotApartment(room.assignment);
    return true;
  }

  function formatDepotAddressDisplay(address) {
    return String(address || "").replace(/Skyttegaardvej/g, "Skyttegårdvej");
  }

  function getFilteredDepotRooms() {
    return depotRooms.filter((room) => matchesDepotFilter(room, depotFilter));
  }

  function updateDepotFilterAndSummary(filteredCount) {
    const unpaidAssignedCount = depotRooms.filter((item) => isDepotApartment(item.assignment)).length;
    const emptyCount = depotRooms.length - unpaidAssignedCount;

    if (depotFiltersWrap) {
      depotFiltersWrap.querySelectorAll("[data-depot-filter]").forEach((button) => {
        const filterKey = button.dataset.depotFilter;
        button.classList.toggle("is-active", filterKey === depotFilter);
        if (filterKey === "all") button.textContent = `Alle (${depotRooms.length})`;
        else if (filterKey === "unpaid") button.textContent = `Tildelte lejligheder (${unpaidAssignedCount})`;
        else if (filterKey === "empty") button.textContent = `Ikke tildelt (${emptyCount})`;
      });
    }

    if (!depotSummary) return;
    if (depotFilter === "all") {
      depotSummary.textContent =
        `Viser alle ${depotRooms.length} ikke betalte rum · ${unpaidAssignedCount} tildelte lejlighedsrum · ${emptyCount} ikke tildelt`;
    } else {
      depotSummary.textContent = `Viser ${filteredCount} af ${depotRooms.length} kælder-/depotrum`;
    }
  }

  function getDepotAssignedCounts() {
    const counts = new Map();
    depotRooms.forEach((item) => {
      if (!isDepotApartment(item.assignment)) return;
      const key = normalizeDepotText(item.assignment);
      counts.set(key, (counts.get(key) || 0) + 1);
    });
    return counts;
  }

  function populateDepotSelect(select, room, assignedCounts) {
    const counts = assignedCounts || getDepotAssignedCounts();
    const currentVal = room.assignment || "";
    const currentKey = normalizeDepotText(currentVal);

    select.replaceChildren();

    const emptyOption = document.createElement("option");
    emptyOption.value = "";
    emptyOption.textContent = "Ikke tildelt";
    select.appendChild(emptyOption);

    let currentFoundInAddresses = false;

    ADDRESSES.forEach((address) => {
      const addrKey = normalizeDepotText(address);
      const isCurrent = Boolean(currentKey && addrKey === currentKey);
      if (isCurrent) currentFoundInAddresses = true;
      const count = counts.get(addrKey) || 0;

      // Include if it is assigned to this room, or if unassigned anywhere
      if (isCurrent || count === 0) {
        const option = document.createElement("option");
        option.value = address;
        option.textContent = formatDepotAddressDisplay(address);
        select.appendChild(option);
      }
    });

    if (currentVal && !currentFoundInAddresses) {
      const customOption = document.createElement("option");
      customOption.value = currentVal;
      customOption.textContent = formatDepotAddressDisplay(currentVal);
      select.appendChild(customOption);
    }

    const canonicalCurrent = normalizeDepotAssignment(currentVal);
    select.value = canonicalCurrent;

    const isDuplicate = isDepotApartment(currentVal) && (counts.get(currentKey) || 0) > 1;
    select.classList.toggle("is-duplicate", Boolean(isDuplicate));
    select.title = isDuplicate
      ? "Denne lejlighed er tildelt flere rum. Vælg 'Ikke tildelt' eller en anden lejlighed for at fjerne dubletten."
      : "";

    const tr = select.closest("tr");
    if (tr) {
      tr.classList.toggle("is-duplicate", Boolean(isDuplicate));
    }
  }

  function updateAllDepotSelects() {
    if (!depotTablesContainer) return;
    const assignedCounts = getDepotAssignedCounts();
    depotTablesContainer
      .querySelectorAll('select[data-depot-field="assignment"][data-room-id]')
      .forEach((select) => {
        const room = depotRooms.find((item) => item.id === select.dataset.roomId);
        if (!room) return;
        populateDepotSelect(select, room, assignedCounts);
      });
  }

  function buildDepotTableCard(title, roomsList) {
    const card = document.createElement("section");
    card.className = "admin-depot-card";

    if (title) {
      const heading = document.createElement("h3");
      heading.className = "admin-depot-card-title";
      heading.textContent = title;
      card.appendChild(heading);
    }

    const wrap = document.createElement("div");
    wrap.className = "admin-table-wrap";

    const table = document.createElement("table");
    table.className = "admin-table admin-depot-table";

    const thead = document.createElement("thead");
    const headRow = document.createElement("tr");
    ["Nr.", "Lejlighed / status"].forEach((label) => {
      const th = document.createElement("th");
      th.textContent = label;
      headRow.appendChild(th);
    });
    thead.appendChild(headRow);
    table.appendChild(thead);

    const tbody = document.createElement("tbody");
    const assignedCounts = getDepotAssignedCounts();

    roomsList.forEach((room) => {
      const tr = document.createElement("tr");
      tr.dataset.roomId = room.id;

      const numCell = document.createElement("td");
      numCell.textContent = String(room.roomNumber);

      const assignCell = document.createElement("td");
      const assignSelect = document.createElement("select");
      assignSelect.setAttribute("aria-label", `Lejlighed eller status for rum ${room.roomNumber}`);
      assignSelect.dataset.depotField = "assignment";
      assignSelect.dataset.roomId = room.id;

      populateDepotSelect(assignSelect, room, assignedCounts);

      assignCell.appendChild(assignSelect);
      tr.append(numCell, assignCell);

      const currentKey = normalizeDepotText(room.assignment);
      const isDuplicate = isDepotApartment(room.assignment) && (assignedCounts.get(currentKey) || 0) > 1;
      if (isDuplicate) tr.classList.add("is-duplicate");

      tbody.appendChild(tr);
    });

    table.appendChild(tbody);
    wrap.appendChild(table);
    card.appendChild(wrap);
    return card;
  }

  function renderDepotMissingBox() {
    if (!depotMissingBox) return;
    const assignedRoomsByAddress = new Map();
    depotRooms.forEach((room) => {
      if (!isDepotApartment(room.assignment)) return;
      const key = normalizeDepotText(room.assignment);
      if (!assignedRoomsByAddress.has(key)) assignedRoomsByAddress.set(key, []);
      assignedRoomsByAddress.get(key).push(room.roomNumber);
    });

    const missingAddresses = ADDRESSES.filter((address) => !assignedRoomsByAddress.has(normalizeDepotText(address)));
    const duplicates = [];
    assignedRoomsByAddress.forEach((numbers, key) => {
      if (numbers.length > 1) {
        const sample = depotRooms.find((room) => normalizeDepotText(room.assignment) === key);
        duplicates.push({ address: sample ? formatDepotAddressDisplay(sample.assignment) : key, numbers });
      }
    });

    const title = document.createElement("p");
    title.className = "admin-depot-infobox-title";
    title.textContent = missingAddresses.length
      ? `Ejerlejligheder uden tildelt rum i oversigten (${missingAddresses.length} ud af ${ADDRESSES.length}):`
      : `Alle ${ADDRESSES.length} ejerlejligheder har et tildelt rum i oversigten.`;

    const children = [title];

    if (missingAddresses.length > 0) {
      const list = document.createElement("ul");
      list.className = "admin-depot-infobox-list";
      missingAddresses.forEach((address) => {
        const li = document.createElement("li");
        li.textContent = formatDepotAddressDisplay(address);
        list.appendChild(li);
      });
      children.push(list);
    }

    if (duplicates.length > 0) {
      const note = document.createElement("p");
      note.className = "admin-depot-infobox-note";
      const prefix = duplicates.length > 1 ? "Bemærk dubletter i listen: " : "Bemærk dublet i listen: ";
      const dupText = duplicates
        .map((item) => {
          const numList = item.numbers.length > 2
            ? `${item.numbers.slice(0, -1).join(", ")} og ${item.numbers[item.numbers.length - 1]}`
            : item.numbers.join(" og ");
          return `${item.address} (opført på nr. ${numList})`;
        })
        .join("; ");
      const strong = document.createElement("strong");
      strong.textContent = prefix;
      note.append(strong, document.createTextNode(`${dupText}.`));
      children.push(note);
    }

    depotMissingBox.replaceChildren(...children);
  }

  function renderDepotRooms() {
    if (!depotTablesContainer || !depotSummary) return;
    renderDepotMissingBox();

    const filtered = getFilteredDepotRooms();
    updateDepotFilterAndSummary(filtered.length);

    if (depotFilter === "all") {
      depotTablesContainer.classList.remove("is-single");
      const splitIndex = Math.ceil(depotRooms.length / 2);
      const firstHalf = depotRooms.slice(0, splitIndex);
      const secondHalf = depotRooms.slice(splitIndex);
      const firstTitle = firstHalf.length
        ? `Kælderrum nr. ${firstHalf[0].roomNumber}-${firstHalf[firstHalf.length - 1].roomNumber} (${firstHalf.length} rum)`
        : "Kælderrum";
      const secondTitle = secondHalf.length
        ? `Kælderrum nr. ${secondHalf[0].roomNumber}-${secondHalf[secondHalf.length - 1].roomNumber} (${secondHalf.length} rum)`
        : "Kælderrum";
      depotTablesContainer.replaceChildren(
        buildDepotTableCard(firstTitle, firstHalf),
        buildDepotTableCard(secondTitle, secondHalf)
      );
      return;
    }

    depotTablesContainer.classList.add("is-single");

    if (filtered.length === 0) {
      const emptyBox = document.createElement("div");
      emptyBox.className = "admin-depot-empty-box";
      const message = document.createElement("p");
      message.textContent = "Ingen kælder-/depotrum matcher det valgte filter.";
      const resetButton = document.createElement("button");
      resetButton.type = "button";
      resetButton.className = "button";
      resetButton.textContent = `Vis alle rum (${depotRooms.length})`;
      resetButton.addEventListener("click", () => {
        depotFilter = "all";
        renderDepotRooms();
      });
      emptyBox.append(message, resetButton);
      depotTablesContainer.replaceChildren(emptyBox);
      return;
    }

    const activeBtn = depotFiltersWrap?.querySelector(`[data-depot-filter="${CSS.escape(depotFilter)}"]`);
    const titleLabel = activeBtn ? activeBtn.textContent : "Filtrerede rum";
    depotTablesContainer.replaceChildren(buildDepotTableCard(titleLabel, filtered));
  }

  function markDepotDirty() {
    hasUnsavedDepotChanges = true;
    if (depotSaveButton) depotSaveButton.disabled = false;
    if (depotChangeState) depotChangeState.textContent = "Du har ændringer i kælder/depotrum, som ikke er gemt";
    if (depotSaveHelp) depotSaveHelp.textContent = "Når du gemmer, starter et separat GitHub Actions-workflow. Kun depotrum/data.json bliver opdateret.";
    updateTabDirtyIndicators();
  }

  function applyDepotData(data) {
    depotRooms = normalizeDepotRooms(data.rooms);
    depotUpdatedAt = data.updatedAt || null;
    hasUnsavedDepotChanges = false;
    renderDepotRooms();
    if (depotSaveButton) depotSaveButton.disabled = true;
    if (depotChangeState) depotChangeState.textContent = "Ingen ikke-gemte ændringer";
    if (depotSaveHelp) {
      if (data.missingInRepo) {
        depotSaveHelp.textContent = "Viser standardoversigten. Læg depotrum/data.json og update-depot-rooms.yml i repositoryet bestyrelsen for at gemme ændringer via GitHub Actions.";
      } else {
        depotSaveHelp.textContent = depotUpdatedAt
          ? `Seneste gemte ændring: ${new Intl.DateTimeFormat("da-DK", { dateStyle: "medium", timeStyle: "short" }).format(new Date(depotUpdatedAt))}. Alle 69 rumnumre ligger fast.`
          : "Alle 69 rumnumre ligger fast. Vælg lejlighed eller “Ikke tildelt” i dropdown-listen. Kun depotrum/data.json bliver opdateret her.";
      }
    }
    updateTabDirtyIndicators();
  }

  async function loadCurrentDepotData() {
    const data = await fetchPublicDepotData();
    applyDepotData(data);
    if (depotStatus) {
      if (data.missingInRepo) {
        setStatus(depotStatus, "Standardoversigten er indlæst. Læg depotrum/data.json og update-depot-rooms.yml i repositoryet bestyrelsen for at gemme live.", "");
      } else {
        setStatus(depotStatus, "Alle 69 kælder-/depotrum er indlæst fra repositoryet bestyrelsen.", "success");
      }
    }
  }

  if (depotTablesContainer) {
    depotTablesContainer.addEventListener("change", (event) => {
      const field = event.target.closest('select[data-depot-field="assignment"][data-room-id]');
      if (!field) return;
      const room = depotRooms.find((item) => item.id === field.dataset.roomId);
      if (!room) return;
      room.assignment = normalizeDepotAssignment(field.value);
      renderDepotMissingBox();
      const filtered = getFilteredDepotRooms();
      updateDepotFilterAndSummary(filtered.length);
      markDepotDirty();
      updateAllDepotSelects();
      if (depotStatus) setStatus(depotStatus, `Rum ${room.roomNumber} er opdateret i kladden. Husk at gemme ændringerne.`);
    });
  }

  if (depotRefreshButton) {
    depotRefreshButton.addEventListener("click", async () => {
      if (hasUnsavedDepotChanges && !window.confirm("Dine ikke-gemte ændringer i kælder/depotrum bliver kasseret. Vil du fortsætte?")) return;
      depotRefreshButton.disabled = true;
      if (depotStatus) setStatus(depotStatus, "Genindlæser kælder/depotrum …");
      try { await loadCurrentDepotData(); }
      catch (error) { if (depotStatus) setStatus(depotStatus, error.message || "Kælder/depotrum kunne ikke genindlæses.", "error"); }
      finally { depotRefreshButton.disabled = false; }
    });
  }

  if (depotSaveButton) {
    depotSaveButton.addEventListener("click", async () => {
      if (!sessionToken || !hasUnsavedDepotChanges) return;
      depotSaveButton.disabled = true;
      if (depotRefreshButton) depotRefreshButton.disabled = true;
      if (depotStatus) setStatus(depotStatus, "Sender kælder-/depotrumsændringerne til GitHub Actions …");
      try {
        const nextData = {
          schemaVersion: 1,
          updatedAt: new Date().toISOString(),
          rooms: normalizeDepotRooms(depotRooms)
        };
        await dispatchDepotWorkflow(sessionToken, nextData);
        const savedData = await fetchSavedDepotData(nextData.updatedAt);
        applyDepotData(savedData);
        if (depotStatus) setStatus(depotStatus, "Kælder/depotrum er gemt. Kun depotrum/data.json er opdateret.", "success");
      } catch (error) {
        depotSaveButton.disabled = !hasUnsavedDepotChanges;
        if (depotStatus) setStatus(depotStatus, error.message || "Kælder/depotrum kunne ikke gemmes.", "error");
      } finally {
        if (depotRefreshButton) depotRefreshButton.disabled = false;
      }
    });
  }

  if (depotFiltersWrap) {
    depotFiltersWrap.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-depot-filter]");
      if (!button) return;
      depotFilter = button.dataset.depotFilter || "all";
      renderDepotRooms();
    });
  }

  function logout() {
    sessionToken = "";
    rows = [];
    updatedAt = null;
    parkingShowAddresses = true;
    savedParkingShowAddresses = true;
    parkingHasShowAddressesField = false;
    hasParkingRowChanges = false;
    hasUnsavedChanges = false;
    priceRows = [];
    priceUpdatedAt = null;
    hasUnsavedPriceChanges = false;
    cellarRooms = [];
    cellarUpdatedAt = null;
    cellarShowAddresses = true;
    savedCellarShowAddresses = true;
    cellarHasShowAddressesField = false;
    hasCellarRoomChanges = false;
    hasUnsavedCellarChanges = false;
    cellarWaitlistRows = normalizeCellarWaitlistRows([]);
    cellarWaitlistUpdatedAt = null;
    hasUnsavedCellarWaitlistChanges = false;
    depotRooms = normalizeDepotRooms(DEPOT_DEFAULTS);
    depotUpdatedAt = null;
    hasUnsavedDepotChanges = false;
    chatbotEnabled = true;
    savedChatbotEnabled = true;
    chatbotUpdatedAt = null;
    hasUnsavedChatbotChanges = false;
    depotFilter = "all";
    tokenInput.value = "";
    loginView.hidden = false;
    adminView.hidden = true;
    loginForm.reset();
    usernameInput.value = SHARED_USERNAME;
    saveButton.disabled = true;
    priceSaveButton.disabled = true;
    cellarSaveButton.disabled = true;
    if (cellarWaitlistSaveButton) cellarWaitlistSaveButton.disabled = true;
    if (depotSaveButton) depotSaveButton.disabled = true;
    if (chatbotSaveButton) chatbotSaveButton.disabled = true;
    renderParkingVisibilityToggle();
    renderCellarVisibilityToggle();
    renderChatbotRadios();
    updateChatbotDirtyState();
    if (chatbotStatus) setStatus(chatbotStatus, "");
    clearPriceEditor();
    renderPriceRows();
    setStatus(priceStatus, "");
    renderCellarRooms();
    syncCellarDirtyState();
    setStatus(cellarStatus, "");
    clearCellarWaitlistEditor();
    renderCellarWaitlistRows();
    if (cellarWaitlistChangeState) cellarWaitlistChangeState.textContent = "Ingen ikke-gemte ændringer";
    if (cellarWaitlistStatus) setStatus(cellarWaitlistStatus, "");
    renderDepotRooms();
    if (depotChangeState) depotChangeState.textContent = "Ingen ikke-gemte ændringer";
    if (depotStatus) setStatus(depotStatus, "");
    setStatus(loginStatus, "Du er logget ud.");
    if (globalStatus) setStatus(globalStatus, "");
    setStatus(mainStatus, "");
    clearEditor();
    renderRows();
    syncParkingDirtyState();
    updateTabDirtyIndicators();
    setActiveTab("parking", { updateHash: false });
  }

  logoutButton.addEventListener("click", () => {
    if ((hasUnsavedChanges || hasUnsavedPriceChanges || hasUnsavedCellarChanges || hasUnsavedCellarWaitlistChanges || hasUnsavedDepotChanges || hasUnsavedChatbotChanges) && !window.confirm("Du har ikke-gemte ændringer i chatbot, parkering, prisblad, kælderrum, venteliste eller kælder/depotrum. Log ud alligevel?")) return;
    logout();
  });

  function renderNemAffaldStatus() {
    const box = document.getElementById("nemaffald-season-box");
    const title = document.getElementById("nemaffald-season-title");
    const text = document.getElementById("nemaffald-season-text");
    if (!box || !title || !text) return;

    const seasonStartMonth = 3;
    const seasonEndMonth = 11;
    const reopenMonth = 2;
    const reopenDay = 22;
    const now = new Date();
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Europe/Copenhagen",
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).formatToParts(now);
    const v = Object.fromEntries(parts.map((part) => [part.type, part.value]));
    const year = Number(v.year);
    const month = Number(v.month);
    const day = Number(v.day);

    const nextFriday = new Date(Date.UTC(year, month - 1, day));
    const daysUntilFriday = (5 - nextFriday.getUTCDay() + 7) % 7;
    nextFriday.setUTCDate(nextFriday.getUTCDate() + (daysUntilFriday === 0 ? 7 : daysUntilFriday));
    const nextFridayMonth = nextFriday.getUTCMonth() + 1;

    const isOpenReopenWindow = month === reopenMonth && day >= reopenDay;
    const isClosed = !isOpenReopenWindow && (
      month > seasonEndMonth ||
      month < reopenMonth ||
      (month === reopenMonth && day < reopenDay && nextFridayMonth < seasonStartMonth) ||
      nextFridayMonth > seasonEndMonth ||
      nextFridayMonth < seasonStartMonth
    );

    box.classList.remove("is-open", "is-paused");
    if (isClosed) {
      const reopenYear = month >= seasonEndMonth ? year + 1 : year;
      const reopenLabel = `${reopenDay}/${reopenMonth}-${reopenYear}`;
      box.classList.add("is-paused");
      title.textContent = "Haveaffald-script: Sæsonpause aktiv (vinterpause)";
      text.textContent = `Havesæsonen for etageejendomme løber fra marts til november, og det automatiske haveaffaldsscript holder vinterpause (forventet genåbning omkring ${reopenLabel}). Øvrige bestillinger på NemAffald kan stadig foretages manuelt via portalen.`;
      return;
    }

    const nextFridayLabel = new Intl.DateTimeFormat("da-DK", {
      timeZone: "UTC",
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    }).format(nextFriday);
    box.classList.add("is-open");
    title.textContent = "Haveaffald-script: Havesæsonen er åben";
    text.textContent = `Det automatiske haveaffaldsscript kører fredag kl. 04:00 dansk tid (næste planlagte afhentningsmål: ${nextFridayLabel}). Ved manuel bestilling af haveaffald eller øvrige ydelser bør du altid tjekke aktive ordrer på NemAffald først.`;
  }

  window.addEventListener("pagehide", () => { sessionToken = ""; });
  populateCellarWaitlistAddressOptions();
  cellarWaitlistRows = normalizeCellarWaitlistRows([]);
  depotRooms = normalizeDepotRooms(DEPOT_DEFAULTS);
  updateRegistrationField();
  updateCellarWaitlistField();
  renderCellarWaitlistRows();
  renderDepotRooms();
  renderNemAffaldStatus();
  updateTabDirtyIndicators();
  setActiveTab(resolveInitialTab(), { updateHash: false });
})();
