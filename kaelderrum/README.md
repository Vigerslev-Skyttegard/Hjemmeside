# Leje af kælderrum (`/kaelderrum/`)

Denne mappe indeholder `index.html`, informations-, henvendelses- og live-oversigtssiden for leje af ekstra kælderrum samt venteliste til kælderrum i **Ejerforeningen Skyttegårdvej 1-11 Vigerslevvej 144-148**.

---

## Sidens funktioner og sektioner

### 1. Øverste sektion: Information, vilkår og kontaktformular

#### Venstre kolonne: Information & Lejevilkår
- **Ekstra kælderrum til leje:** Foreningen råder over **11 nummererede ekstra kælderrum** (3–27 m²), som kan lejes af foreningens beboere til privat opbevaring. (Oplysningen om brugsret til de almindelige kælder-/loftsrum fremgår nu af forsiden `/`).
- **Venteliste:** Når rummene er udlejet, fører bestyrelsen venteliste efter tilmeldingsdato.
- **Lejevilkår og automatisk regulering:**
  - **Månedlig leje:** Beregnes ud fra den aktuelle kvadratmetersats (`price-008` fra prisbladet) ganget med rummets faste m²-areal og opkræves månedligt via DEAS sammen med fællesudgifterne.
  - **Årlig regulering:** Satsen `price-008` reguleres automatisk hvert år pr. 1. januar med den vedtagne årlige procentsats (standard +2 % fra basisår 2026) via `assets/js/cellar-pricing.js`. Satsens reguleringsnote vises automatisk i `#kaelderrum-rate-summary`.
  - **Anvendelse:** Kælderrum må ikke anvendes til erhvervsaktiviteter (jf. vedtægterne § 33, stk. 2).
  - **Sikkerhed og vedligeholdelse:** Rummene skal holdes aflåst, og opbevaring sker på beboerens eget ansvar (ejendele ved f.eks. tyveri samt egen hængelås dækkes af indbo-/husstandsforsikring). Vægge og eventuel integreret dørlås tilhører foreningen, også ved indbrud, mens selvforskyldte skader som f.eks. boring i vægge skal udbedres af lejer.

#### Højre kolonne: Kontaktformular til bestyrelsen
- Formular med klassen `.info-contact-form` (`data-subject-prefix="Kælderrum"`), styled via `assets/css/contact-form.css` og styret af `assets/js/contact-form.js`.
- Understøtter henvendelsestyperne *Opskrivning til venteliste*, *Spørgsmål om lejevilkår*, *Opsigelse af kælderrum* og *Andre henvendelser*.
- Genererer en struktureret `mailto:`-henvendelse til bestyrelsen.

---

### 2. Midterste sektion: Live-oversigt over de 11 ekstra kælderrum (`#kaelderrum-overview-heading`)

Scriptet `assets/js/kaelderrum-live.js` henter live-data fra `Vigerslev-Skyttegard/bestyrelsen` (`kaelderrum/data.json` og `generalforsamling/prisblad.json`) og viser en responsiv statustabel (`#kaelderrum-live-rows`) over de 11 faste lokaler:

| Lokale nr. | Fastsat areal | Lokale nr. | Fastsat areal |
|---|---|---|---|
| **Lokale 1** | 3 m² | **Lokale 55** | 13 m² |
| **Lokale 2** | 8 m² | **Lokale 68** | 13 m² |
| **Lokale 3** | 20 m² | **Lokale 69** | 25 m² |
| **Lokale 12** | 14 m² | **Lokale 78** | 27 m² |
| **Lokale 33** | 4 m² | **Lokale 80** | 11 m² |
| **Lokale 45** | 25 m² | | |

- Tabellens månedlige leje genberegnes automatisk i dansk tid (`Europe/Copenhagen`) ved årsskiftet uden behov for manuel redigering.

---

### 3. Nederste sektion: Live venteliste til kælderrum (`#kaelderrum-waitlist-heading`)

- Scriptet `assets/js/kaelderrum-waitlist.js` henter `kaelderrum/venteliste.json` samt `kaelderrum/data.json` fra `Vigerslev-Skyttegard/bestyrelsen` og renderer `#kaelderrum-waitlist-table-wrap`.
- Viser ventelisteplaceringer efter dato samt tildelinger (lokale nr.) for foreningens 69 lejligheder sammen med tidspunkt for seneste opdatering (`#kaelderrum-waitlist-updated`).

---

## Administration og opdatering

Bestyrelsen opdaterer både ventelisten og de 11 lejede kælderrum (inkl. om adresser må vises offentligt på siden via `showAddresses`) direkte under fanen **Kælderrum** på `/bestyrelsen/`. Ændringer gemmes i `Vigerslev-Skyttegard/bestyrelsen` via workflows (`update-cellar-waitlist.yml` og `update-cellar-rooms.yml`) og slår igennem her på siden med det samme.

*(Den særskilte midlertidige registrering af de 69 almindelige/ikke-betalte depotrum findes på `/kaelderrumsliste/`.)*

---

## Tilhørende filer

- `index.html`: Sidens HTML-struktur, formular og live-tabelbeholdere.
- `../assets/css/contact-form.css`: Styling af kontaktformular og 2-kolonnelayout.
- `../assets/css/kaelderrum-live.css`: Styling for live kælderrumstabel, statusbadges og ventelistetabel.
- `../assets/js/cellar-pricing.js`: Indeksregulering (`+2 %` årligt) og beløbsformatering (`EfoCellarPricing`).
- `../assets/js/public-price-bindings.js`: Indlæser `data-price-id`-felter fra prisbladet.
- `../assets/js/contact-form.js`: Validering og `mailto:`-afsendelse af formularhenvendelser.
- `../assets/js/kaelderrum-live.js`: Henter de 11 rum og beregner månedlig leje.
- `../assets/js/kaelderrum-waitlist.js`: Henter og renderer kælderrumsventelisten.
- `../assets/js/load-sidebar.js`: Indlæser fælles navigation og chatbot.

[Tilbage til repositoryoversigten](../README.md)
