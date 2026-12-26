# Parkering (`/parkering/`)

Denne mappe indeholder `index.html`, den offentlige informations-, henvendelses- og live-ventelisteside for parkering i **Ejerforeningen Skyttegårdvej 1-11 Vigerslevvej 144-148**.

---

## Sidens opbygning og funktioner

### 1. Øverste sektion: Information og henvendelse (2-kolonne layout)

#### Venstre kolonne: Regler, priser og parkeringskontrol
- **Cykelparkering:** Information om gratis cykelparkering i ejendommens cykelkældre samt i udendørs cykelstativer.
- **Månedlige priser på foreningens pladser:**
  - **Personbil (`price-002`):** Dynamisk månedspris indlæst fra prisbladet via `assets/js/public-price-bindings.js` og opkrævet via DEAS.
  - **Motorcykel / scooter (`price-003`):** Dynamisk månedspris indlæst fra prisbladet og opkrævet via DEAS.
- **Ventelisteadministration:** Foreningen råder over **9 bilpladser** og **2 MC/scooter-pladser**. Bestyrelsen fører ventelisten efter tilmeldingsdato. Parkeringspladser må ikke fremlejes eller overdrages særskilt til tredjepart.
- **Uretmæssig parkering:** Kontrollen varetages af **DinParkering**. Ved ulovlig parkering på foreningens område eller en tildelt plads kontaktes DinParkering døgnet rundt på tlf. `70 20 89 70` (direkte opkaldslink `tel:+4570208970` samt hurtiglink til `/kontakt/#dinparkering`).

#### Højre kolonne: Kontaktformular til bestyrelsen
- Formular `#parking-contact-form` styled af `assets/css/parking-overview.css` og styret af `assets/js/parking-contact-form.js`.
- Understøtter emnerne *Venteliste* (tilmelding eller spørgsmål til placering) samt *Andre henvendelser*.
- Felter: Boligadresse, fulde navn, e-mailadresse og valgfri besked (fx bilmodel, nummerplade eller opsigelse) – danner `mailto:`-henvendelse til `bestyrelsen@skyttegaardvej.dk`.

---

### 2. Nederste sektion: Live parkeringsstatus og venteliste (`#parking-table-wrap`)

- **Datakilde:** `assets/js/parking-overview.js` henter JSON-data fra bestyrelsens datalager via `raw.githubusercontent.com` (med GitHub REST API som fallback):
  `https://raw.githubusercontent.com/Vigerslev-Skyttegard/bestyrelsen/main/parkering/data.json`
- **Live nøgletal & statuskort:** Beregner automatisk antal optagede/ledige pladser (ud af **9 bilpladser** og **2 MC/scooter-pladser**) samt antal aktive ansøgere på hver venteliste.
- **Tabelvisning:** Viser kun de boliger, der har en registreret plads eller ventelistedato for Bil eller MC/scooter, samt tidspunkt for seneste opdatering (`#parking-updated`). Hvis `showAddresses` er slået fra via `/bestyrelsen/`, skjules kolonnen **Adresse** i den offentlige oversigt.
- **Sikkerhed & letvægtsformat:** Erstatter tidligere afhængighed af lokale Excel-regneark og SheetJS med letvægts-JSON, strikt skemavalidering (præcis 69 rækker i datafilen) og mobiloptimeret visning.

---

## Administration og opdatering

1. Bestyrelsen redigerer nummerplader og ventelistedatoer under fanen **Parkering** på `/bestyrelsen/`.
2. Ved gemning udløses workflowet `update-data.yml` i repositoryet `Vigerslev-Skyttegard/bestyrelsen`, som validerer alle 69 adresser og opdaterer `parkering/data.json`.
3. Ændringen vises straks live på `/parkering/` uden ny udrulning af selve hjemmesiden.

---

## Tilhørende filer

- `index.html`: Sidens HTML-struktur, prisbindere og beholdere til venteliste/status.
- `../assets/css/parking-overview.css`: Styling for formularkort, statuskort og den responsive ventelistetabel.
- `../assets/css/main.css`: Overordnet stylesheet.
- `../assets/js/parking-overview.js`: Asynkron hentning, skemavalidering og rendering af parkeringsstatus og venteliste.
- `../assets/js/parking-contact-form.js`: Validering og `mailto:`-afsendelse af parkeringshenvendelser.
- `../assets/js/cellar-pricing.js` & `../assets/js/public-price-bindings.js`: Dynamisk indlæsning og formatering af `price-002` og `price-003`.
- `../assets/js/load-sidebar.js`: Fælles sidebar-navigation og chatbot.

[Tilbage til repositoryoversigten](../README.md)
