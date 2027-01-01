# SVH Oefentoets & Sociale Hygiëne Oefentoets

Een interactieve Progressive Web App (PWA) om te oefenen voor het officiële Sociale-Hygiëne examen van de SVH. De gedeelde paginalay-out staat in `index.html`; de afzonderlijke weergaven staan in de map `views`.

## Functionaliteiten

### 1. Oefen- en leermodi
* **Proefexamen:** 40 vragen in 40 minuten, evenredig verdeeld over de hoofdstukken. Bij **29 goed** ben je geslaagd, net als bij het [computerexamen van de SVH](https://www.svh.nl/Specialisaties/Sociale-Hygiene-Computerexamens/). Je kunt terugbladeren en antwoorden wijzigen; de uitslag met uitleg en score per hoofdstuk volgt na het inleveren. Liever direct uitleg na elke vraag? Dat is een vinkje op het startscherm.
* **Oneindige modus:** Oefen doorlopend. Met **Slim oefenen** komen fouten, nieuwe vragen en vragen die aan herhaling toe zijn vaker terug.
* **Oefenen per hoofdstuk:** Kies een van de 10 hoofdstukken.
* **Mijn fouten:** Oefen de vragen die je fout had, tot je ze twee keer achter elkaar goed hebt.
* **Leermodus & flashcards:** Doorzoekbare samenvatting van de lesstof en flashcards met kernbegrippen.

### 2. Uitleg bij elke vraag
Bij elke vraag lees je waarom het juiste antwoord klopt en waarom de andere antwoorden niet kloppen.

### 3. Vragenbank (220 unieke vragen)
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
* Per vraag wordt bijgehouden hoe vaak je die goed en fout had en wanneer die weer aan de beurt is (`svh_quiz_stats_v1`).
* Een lopende quiz blijft bewaard als je de pagina ververst of sluit (`svh_quiz_session_v1`).
* Het startscherm toont je voortgang per hoofdstuk. Je kunt alle statistieken wissen.

### 5. Progressive Web App (PWA) & offline gebruik
* Installeerbaar op het beginscherm van Android (Chrome) en iPhone/iPad (Safari).
* Werkt na één bezoek volledig offline. Met internet krijg je altijd de nieuwste versie.

---

## Bestandsstructuur
```text
.
├── index.html          # Gedeelde paginalay-out
├── views/              # HTML per weergave (home, quiz, results, study)
├── js/
│   ├── main.js         # Start de app en laadt de gegevens
│   ├── logic.js        # Quizlogica zonder DOM (examen samenstellen, score, herhaling)
│   ├── quiz.js, results.js, home.js, study.js   # Eén module per weergave
│   └── router.js, storage.js, pwa.js, ui.js, tally.js   # Navigatie, opslag, PWA en hulpfuncties
├── questions.json      # Alle vragen; het eerste antwoord is steeds het juiste
├── data/               # Theoriekaarten en flashcards
├── src/styles.css      # Bron van de styling (Tailwind)
├── styles.css          # Gegenereerde styling; niet met de hand aanpassen
├── sw.js               # Service worker voor offline gebruik
└── test/               # Automatische tests
```

## Ontwikkelen
De site heeft geen bouwstap nodig om te draaien en is geschikt voor GitHub Pages. Node.js is alleen nodig voor de styling en de tests.

```bash
npm install
npx playwright install chromium   # eenmalig, voor de browsertests
npm start                         # http://localhost:8000
npm run build:css                 # na het wijzigen van CSS-klassen of src/styles.css
npm test
```

* **Vragen toevoegen:** zet in `questions.json` het juiste antwoord vooraan; de app husselt de antwoorden. Maak de antwoorden ongeveer even lang. De tests controleren of de lengte het juiste antwoord niet verraadt.
* **Bestanden toevoegen:** zet nieuwe bestanden ook in de lijst in `sw.js`, anders werken ze niet offline. Ook dit wordt getest.

## Licentie & disclaimer
Deze oefentoets is uitsluitend bedoeld als educatief hulpmiddel ter voorbereiding op het SVH-examen Sociale Hygiëne. Controleer voor de meest actuele wet- en regelgeving altijd de officiële publicaties van de overheid en de exameninstantie (SVH / LEC).
