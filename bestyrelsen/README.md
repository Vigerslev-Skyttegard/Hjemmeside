# Bestyrelsens administration (`/bestyrelsen/`)

Denne mappe indeholder `index.html`, den beskyttede interne administrationsportal for bestyrelsen i **Ejerforeningen Skyttegårdvej 1-11 Vigerslevvej 144-148**.

Portalen gør det muligt for bemyndigede bestyrelsesmedlemmer at opdatere foreningens live-data (parkeringsventeliste, prisblad, kælderrum, depotrum og chatbot-aktivering) direkte fra browseren uden at skulle redigere JSON-filer manuelt.

---

## Adgang, sikkerhed og godkendelse

- **Søgemaskiner:** Siden er markeret med `<meta name="robots" content="noindex, nofollow" />` og er blokeret i `robots.txt` (`Disallow: /bestyrelsen/`).
- **Content Security Policy (CSP):** `index.html` håndhæver en streng CSP-politik (`default-src 'self'`, `connect-src 'self' https://api.github.com https://raw.githubusercontent.com`, `object-src 'none'`, `base-uri 'none'`).
- **Autentificering (GitHub Fine-grained PAT):**
  - Ved login angives brugernavnet `bestyrelsen` og en GitHub Fine-grained Personal Access Token fra kontoen **`MalikQayum`**.
  - Tokenen må **kun** have rettigheden **`Actions: Read and write`** på repositoryet `Vigerslev-Skyttegard/bestyrelsen` og må **ikke** have `Contents: Write`.
  - **Ingen permanent lagring:** Tokenen kontrolleres direkte op mod `https://api.github.com/user` og holdes udelukkende i sidens aktive JavaScript-hukommelse (RAM) – den skrives aldrig til `localStorage`, `sessionStorage`, cookies eller kildekode.
  - **Gemning via workflows:** Selve filskrivningen udføres ikke af browseren direkte, men ved at udløse dedikerede `workflow_dispatch`-jobs i `Vigerslev-Skyttegard/bestyrelsen`, som validerer alle input og derefter committer ændringerne.

---

## De 6 administrationsfaner

Brugergrænsefladen er opdelt i seks faner (`role="tablist"`):

### 1. Parkering (`#tab-panel-parking`)
- Viser alle foreningens **69 faste lejlighedsadresser** (Vigerslevvej 144–148 og Skyttegårdvej 1–11).
- Gør det muligt at tilmelde en bolig på venteliste for **Bil** eller **MC/scooter** (sætter automatisk dags dato), eller erstatte ventelistedatoen med køretøjets registreringsnummer/nummerplade ved tildeling af plads.
- Indeholder en separat knap (**Vis adresser på parkeringssiden**, `showAddresses`) til at slå offentlig visning af lejlighedsadresser til eller fra på `/parkering/`.
- **Datakilde:** `Vigerslev-Skyttegard/bestyrelsen/parkering/data.json`
- **Workflow ved gemning:** `update-data.yml` (`Update parking data ...`)

### 2. Prisblad (`#tab-panel-price`)
- Opret, rediger og fjern ydelser, beskrivelser, beløb og enheder samt opsæt automatisk årlig procentregulering (`baseYear` og `annualIncreasePercent`).
- Bruger `assets/js/cellar-pricing.js` (`EfoCellarPricing`) til at beregne og forhåndsvise aktuelle priser efter årlig stigning pr. 1. januar.
- **Datakilde:** `Vigerslev-Skyttegard/bestyrelsen/generalforsamling/prisblad.json`
- **Workflow ved gemning:** `update-price-list.yml` (`Update price list ...`)

### 3. Kælderrum (`#tab-panel-cellar`)
Består af to sammenhængende moduler på samme fane:
- **Venteliste til kælderrum:** Tilmelding af boliger efter dato og efterfølgende tildeling af lokale nummer (fx `Kælderrum 33`).
  - **Datakilde:** `Vigerslev-Skyttegard/bestyrelsen/kaelderrum/venteliste.json`
  - **Workflow ved gemning:** `update-cellar-waitlist.yml` (`Update cellar waitlist ...`)
- **Kælderrum - administration (11 betalte rum):** Faste lokaler (`1, 2, 3, 12, 33, 45, 55, 68, 69, 78, 80`) og faste m²-arealer. Bestyrelsen vælger lejeradresse (en af de 69 lejligheder eller `Ekstern`), hvorefter månedlig leje beregnes automatisk ud fra `price-008` inkl. evt. indeksregulering. Indeholder en separat knap (**Vis adresser på kælderrumssiden**, `showAddresses`) til at slå offentlig visning af adresser til eller fra i både kælderrumsoversigten og ventelisten på `/kaelderrum/`.
  - **Datakilde:** `Vigerslev-Skyttegard/bestyrelsen/kaelderrum/data.json`
  - **Workflow ved gemning:** `update-cellar-rooms.yml` (`Update cellar rooms ...`)

### 4. Kælder/depotrum (`#tab-panel-depot`)
- Separat oversigt over de **69 ikke-betalte kælder-/depotrum** med filtrene *Alle (69)*, *Tildelte lejligheder* og *Ikke tildelt*, mangeloversigt (`#depot-missing-box`) samt direkte knap til det tosprogede PDF-opslag (`/kaelderrumsliste/kaelderrumsliste-opslag.pdf`).
- **Datakilde:** `Vigerslev-Skyttegard/bestyrelsen/depotrum/data.json`
- **Workflow ved gemning:** `update-depot-rooms.yml` (`Update depot rooms ...`)

### 5. Chatbot (`#tab-panel-chatbot`)
- Radioknapper til at aktivere (`true`) eller deaktivere (`false`) den offentlige `"Spørg os"`-chatbot på hele hjemmesiden.
- **Datakilde i produktion:** `Vigerslev-Skyttegard/bestyrelsen/chatbot/config.json` (workflow: `update-chatbot-config.yml`).
- **Lokal fallback:** Ved udvikling på `localhost`/`127.0.0.1` eller `*.run.app` kan panelet falde tilbage til lokal konfiguration (`/chatbot/config/config.json` / `/api/chatbot/config`).

### 6. NemAffald (`#tab-panel-nemaffald`)
- Generel trin-for-trin-guide til **manuel bestilling** på Københavns Kommunes portal (`https://nemaffaldsservice.kk.dk/`), hvor brugeren indtaster sin egen eller den relevante adresse, vælger ønsket affaldstype/ydelse (gælder ikke kun haveaffald) og angiver `bestyrelsen@skyttegaardvej.dk` som e-mailadresse, så bekræftelsen lander i bestyrelsens fælles postkasse.
- Viser aktuel **havesæsonstatus** for det automatiske haveaffaldsscript (beregnet lokalt i dansk tid efter samme regel som `.github/workflows/nemaffald-weekly.yml`: marts–november, genåbner normalt ca. `22/2`).
- Direkte link og kort vejledning til manuel kørsel af haveaffaldsscriptet via GitHub Actions (`Run workflow` med `test`/`production` og evt. `force_season`).

---

## Tilhørende filer

- `index.html`: HTML-struktur, login-formular, CSP-politik og de 6 tab-paneler.
- `../assets/js/bestyrelsen.js`: Applikationslogik, GitHub REST API-kald, polling af workflow-kørsler (`POLL_INTERVAL_MS: 1500`, `RUN_TIMEOUT_MS: 90000`) og formularvalidering.
- `../assets/js/cellar-pricing.js`: Fælles beregning og formatering af indeksregulerede priser.
- `../assets/css/bestyrelsen.css`: Styling for login-kort, faner, redigeringsformularer, tabeller og statusbjælker.
- `../assets/css/main.css`: Fælles grundlayout og typografi.

[Tilbage til repositoryoversigten](../README.md)
