# SVH Oefentoets & Sociale Hygiëne Oefentoets

Een interactieve, volledig op zichzelf staande **Progressive Web App (PWA)** om te oefenen voor het officiële examen voor de **Verklaring Kennis en Inzicht Sociale Hygiëne** (SVH).

De applicatie is ontworpen in een rustige, contrastrijke **wit / blauw / donkerblauw**-stijl, is geoptimaliseerd voor zowel desktops als zeer kleine mobiele schermen (vanaf 280px breed) en bewaart je voortgang lokaal in je browser.

---

## Functionaliteiten

### 1. Vier oefen- en leermodi
* **Proefexamen (40 vragen):** Simuleert het officiële SVH-examen met 40 willekeurige meerkeuzevragen (A/B/C). Bij **28 goed (70%)** ben je geslaagd. Na afloop krijg je een filterbaar eindoverzicht (*Alle vragen* / *Alleen foute*).
* **Oneindige modus:** Oefen doorlopend zonder directe herhaling. Met **Slim oefenen** krijgen nieuwe en eerder fout beantwoorde vragen automatisch voorrang.
* **Oefenen per hoofdstuk:** Kies gericht een van de 10 hoofdstukken (H1 t/m H10) om zwakke onderdelen te trainen.
* **Leermodus & flashcards:** Uitgebreide, doorzoekbare en op hoofdstuk filterbare samenvatting van alle lesstof, aangevuld met interactieve flashcards om kernbegrippen en wetsartikelen uit je hoofd te leren.

### 2. Uitgebreide feedback bij elke vraag
* **Directe foutenuitleg:** Bij een fout antwoord zie je niet alleen wat het juiste antwoord is, maar ook *waarom jouw gekozen optie onjuist is*.
* **Knop “Meer informatie”:** Klap na elk antwoord (en in het eindoverzicht van het proefexamen) extra achtergrondinformatie open met een puntsgewijze vergelijking van **Optie A, Optie B en Optie C**.

### 3. Vragenbank (500 unieke vragen)
Alle 10 hoofdstukken uit de SVH Sociale Hygiëne-stof komen aan bod:
* **H1:** Sociale Hygiëne, ethiek, doelgroepen, 6 P’s (+ fysieke distributie), Alcoholwet & Arbowet (RI&E)
* **H2:** Omgaan met gasten, verbale/non-verbale communicatie & klachtentypes
* **H3:** Regelhandhaving, 7 W’s, vorderen, huisvredebreuk, deurbeleid & discriminatie
* **H4:** Risicogedrag (A1, A2, B1, B2, C en D-gedrag), groepsgedrag & criminaliteit
* **H5:** De 5 gespreksmodellen (Nee-verkopen, Openlijke & Verborgen regelovertreding, Agressie & geweld, Klachten)
* **H6:** Alcohol, standaardglazen, BAG/promillage, verkeerslimieten & Artikel 151f Sr
* **H7:** Drugs, Opiumwet, gedoogbeleid, AHOJ-GI-criteria & lachgas (Lijst 2)
* **H8:** Tabak, e-sigaret, rookverbod & NVWA-handhaving
* **H9:** Gokken, WOK, vergunningen & Speelautomatenbesluit 2000
* **H10:** Inrichting, veiligheid, camera’s, BHV (3 kerntaken), brandpreventie, keuringstermijnen & 112

### 4. Lokale voortgang (`localStorage`)
* Houdt per unieke vraag automatisch bij hoe vaak je deze hebt **gezien**, **goed** had en **fout** had (`svh_quiz_stats_v1`).
* Live statusbadge bij elke vraag en een totaaloverzicht op het startscherm.
* Veilige in-app resetknop om je statistieken op elk moment te wissen.

### 5. Progressive Web App (PWA) & offline gebruik
* Voorzien van inline SVG-favicon, Apple touch-icon, `manifest.json` en een Service Worker (`sw.js`).
* Installeerbaar op het beginscherm van Android (Chrome) en iPhone/iPad (Safari).
* Toont een **Offline**-badge wanneer er geen internetverbinding is.

---

## Installatie & hosting

### Lokaal gebruiken
Download `svh-sociale-hygiene-quiz.html` (of hernoem het bestand naar `index.html`) en open het direct in een moderne browser zoals Chrome, Safari, Edge of Firefox. Er is geen webserver of build-stap nodig.

### Online hosten (gratis)
* **Netlify Drop:** Ga naar [app.netlify.com/drop](https://app.netlify.com/drop) en sleep de map met `index.html` (plus optioneel `manifest.json` en `sw.js`, te downloaden via **App & info** in de header) in het venster.
* **GitHub Pages:** Upload `index.html` naar een repository, ga naar **Settings → Pages**, kies bij *Branch* voor `main` en klik op **Save**.

---

## Bestandsstructuur
```text
.
├── index.html          # De volledige single-file webapp (HTML, CSS & JS)
├── README.md           # Documentatie
├── manifest.json       # (Optioneel) Downloadbaar via "App & info" in de app
└── sw.js               # (Optioneel) Service Worker voor offline caching
```

## Licentie & disclaimer
Deze oefentoets is uitsluitend bedoeld als educatief hulpmiddel ter voorbereiding op het SVH-examen Sociale Hygiëne. Controleer voor de meest actuele wet- en regelgeving altijd de officiële publicaties van de overheid en de exameninstantie (SVH / LEC).