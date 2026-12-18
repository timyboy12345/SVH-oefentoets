(function () {
      'use strict';

      const STORAGE_KEY = 'svh_quiz_stats_v1';
      const CHAPTERS = [
        { id: 'H1', name: 'H1: Sociale Hygiëne, Doelgroepen & Wetgeving' },
        { id: 'H2', name: 'H2: Omgaan met gasten & Communicatie' },
        { id: 'H3', name: 'H3: Regelhandhaving, Deurbeleid & Samenwerking' },
        { id: 'H4', name: 'H4: Risicogedrag (A1/A2/B1/B2/C/D)' },
        { id: 'H5', name: 'H5: De 5 Gespreksmodellen' },
        { id: 'H6', name: 'H6: Alcohol, BAG & Wetgeving' },
        { id: 'H7', name: 'H7: Drugs, Opiumwet, AHOJ-GI & Lachgas' },
        { id: 'H8', name: 'H8: Tabak, E-sigaret & Rookverbod' },
        { id: 'H9', name: 'H9: Gokken, WOK & Kansspelautomaten' },
        { id: 'H10', name: 'H10: Inrichting, Veiligheid, BHV & Brand' }
      ];

      let QUESTIONS = [];

      // ==================== LOAD EXTERNAL ./questions.json ====================
      async function loadQuestions() {
        const statusEl = document.getElementById('questionsStatus');
        const btnExam = document.getElementById('btnStartExam');
        const btnInf = document.getElementById('btnStartInfinite');
        const btnCh = document.getElementById('btnStartChapter');

        try {
          const response = await fetch('./questions.json', { cache: 'no-cache' });
          if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
          }
          const rawData = await response.json();
          if (!Array.isArray(rawData)) {
            throw new Error('questions.json moet een JSON-array zijn.');
          }

          QUESTIONS = rawData
            .filter(item => item && item.id != null && item.question && Array.isArray(item.answers) && item.answers.length > 0)
            .map(item => ({
              id: String(item.id),
              chapter: String(item.chapter || 'H1').trim().toUpperCase(),
              question: String(item.question),
              answers: item.answers.map(a => String(a)),
              explanation: item.explanation ? String(item.explanation) : ''
            }));

          if (QUESTIONS.length === 0) {
            throw new Error('Er zijn geen geldige vragen gevonden in questions.json.');
          }

          statusEl.classList.add('hidden');
          btnExam.disabled = false;
          btnInf.disabled = false;
          btnCh.disabled = false;
          btnExam.textContent = 'Start proefexamen';
          btnInf.textContent = 'Start oneindige modus';
          btnCh.textContent = 'Start hoofdstuk';
        } catch (err) {
          console.error('Fout bij laden van questions.json:', err);
          statusEl.classList.remove('hidden');
          const fileHint = window.location.protocol === 'file:'
            ? ' Open deze pagina via een lokale webserver (bijv. <code>python3 -m http.server</code>) omdat browsers <code>fetch()</code> op <code>file://</code> blokkeren.'
            : '';
          statusEl.innerHTML = `<strong>Let op:</strong> De vragen konden niet worden geladen vanuit <code>questions.json</code> (${err.message}). Controleer of het bestand naast <code>index.html</code> staat en geldige JSON bevat.${fileHint}`;
          btnExam.textContent = 'Niet beschikbaar';
          btnInf.textContent = 'Niet beschikbaar';
          btnCh.textContent = 'Niet beschikbaar';
        }
      }

      // ==================== THEORY MODULES (H1–H10) - LOKAAL ====================
      const THEORY_CARDS = [
        {
          chapter: 'H1',
          title: 'H1: Sociale Hygiëne, Ethiek, Doelgroepen & Bedrijfsformule',
          sections: [
            {
              heading: 'Definitie & herkomst',
              items: [
                'Hygiëne komt van Hygieia (godin van reinheid en gezondheid). Sociaal heeft betrekking op de samenleving.',
                'Betekenis: rekening houden met elkaar en respect hebben voor elkaars lichamelijke en geestelijke gezondheid.',
                'Waarde = wat iemand nastreeft (bijv. veiligheid). Norm = concrete gedragsregel bepaald door onze cultuur (bijv. helm dragen).',
                'Ethiek = filosofie over wat goed/fout is. Moreel gedrag = handelen volgens waarden en normen.'
              ]
            },
            {
              heading: 'Bedrijfssoorten & 8 doelgroepen',
              items: [
                'Drie hoofdgroepen: logiesverstrekkend (hotel/B&B/camping), voedselverstrekkend (restaurant/snackbar), drankenverstrekkend (café/bar/discotheek).',
                '8 doelgroepen: zakenmensen (rust & snelheid), toeristen (lokaal aanbod & talen), scholieren (laag budget, muziek, weinig regels), studenten (gezelligheid, grenzen opzoeken), tweeverdieners (luxe), ouders met kinderen (speelhoek/kindermenu), senioren (comfort, kwaliteit, formeler), alleenstaanden (huiselijke sfeer, makkelijk contact).'
              ]
            },
            {
              heading: '6 P’s (+7e P slijterij) & 4 alcoholverkooppunten thuisgebruik',
              items: [
                '6 P’s: Plaats, Product, Prijs, Personeel, Presentatie, Promotie. Slijterijen 7e P: fysieke distributie.',
                'Gastvrijheidsformule: (1) Product (goederen & diensten), (2) Gedrag medewerkers & gasten, (3) Omgeving & sfeer.',
                '4 retailsoorten thuisgebruik: zelfstandige slijters, slijterijketens, levensmiddelenzaken (supermarkt: sterk in aparte ruimte) en speciaalzaken (vinoloog).'
              ]
            }
          ]
        },
        {
          chapter: 'H1',
          title: 'H1: Alcoholwet (1 juli 2021), Paracommercie & Arbowet',
          sections: [
            {
              heading: 'Belangrijkste wijzigingen Alcoholwet',
              items: [
                'Prijsacties: max. 25% korting voor thuisgebruik; gemeenten mogen kortdurende acties (<24 uur) met >40% korting in de horeca beperken/verbieden.',
                'Wederverstrekking: ook een meerderjarige die alcohol koopt en doorgeeft aan een minderjarige (<18) is strafbaar.',
                'Uitzonderingen: 16- en 17-jarige testkopers (toezicht) en 14- en 15-jarige vmbo-leerlingen (erkende horecastage).',
                'Leidinggevende: min. 21 jaar, Verklaring kennis en inzicht SH, ingeschreven in Register Sociale Hygiëne (beheerd door LEC). Geen strafrechtelijke toets meer voor leidinggevende in loondienst (wel voor eigenaar).',
                'Vervallen: Besluit eisen inrichtingen DHW en verbod op toegang slijterij door minderjarigen (alleen verkoop blijft 18+).'
              ]
            },
            {
              heading: 'Paracommercie & Arbowet (art. 5 & art. 8)',
              items: [
                'Paracommerciële rechtspersoon: stichting/vereniging waarbij alcoholverkoop niet de hoofdzaak is. Verplicht: leidinggevende met SH óf geregistreerde vrijwilliger met IVA (Instructie Verantwoord Alcoholschenken).',
                'Arbowet art. 5 (RI&E): verplicht vanaf 40 uur arbeid per week totaal. 3 stappen: (1) inventariseren/evalueren, (2) plan van aanpak, (3) vaststellen/toetsen.',
                'Arbowet art. 8: veilige werkplek, voorlichting, instructies, toezicht, periodiek werkoverleg (briefing vóór en debriefing ná dienst). Inspectie: Nederlandse Arbeidsinspectie (SZW).'
              ]
            }
          ]
        },
        {
          chapter: 'H2',
          title: 'H2: Communicatie, Gastgerichtheid & Klachtentypes',
          sections: [
            {
              heading: 'Communicatieproces & niveaus',
              items: [
                'Zender → boodschap → medium → ontvanger (continu proces om gedrag te beïnvloeden).',
                'Verbale communicatie (woorden), non-verbale communicatie (lichaamstaal, kleding, verzorging, gezichtsuitdrukking) en symbolen.',
                'Inhoudsniveau = wat er gezegd wordt (feiten). Betrekkingsniveau = hoe iets gezegd wordt (relatie).',
                'Stemgebruik: volume, intonatie, articulatie en tempo.'
              ]
            },
            {
              heading: '3 fases, feedback & 4 typen klagers',
              items: [
                '3 fases gastgerichtheid: (1) Ontvangst, (2) Verblijf (observeren & controleren), (3) Afscheid.',
                'Feedbackloop: waarnemen → mening → waardeoordeel → confrontatie (+ zelfreflectie).',
                '3 klachtensoorten: gegrond (objectief juist), ongegrond (niet terecht) en subjectief (persoonlijke smaak).',
                '4 typen klagers: zeurpieten, indrukmakers, instrumentele klagers (op voordeel uit) en eisende gast.'
              ]
            }
          ]
        },
        {
          chapter: 'H3',
          title: 'H3: Regelhandhaving, De 7 W’s, Vorderen & Discriminatie',
          sections: [
            {
              heading: 'Soorten regels & opbouw',
              items: [
                'Gebodsregel = verplichting. Verbodsregel = iets wat niet mag. Ongeschreven = fatsoensnormen. Geschreven = wetten, APV en huisregels.',
                'Wettelijke regel (3 delen): norm, sanctie en kwalificatie (naam overtreding).',
                'Goede huisregel (4 delen): doel, inhoud, waarom en sanctie.'
              ]
            },
            {
              heading: 'Handhaving, 7 W’s, sancties & vorderen',
              items: [
                '3 stappen: controleren, corrigeren (lichte overtreding) en sanctioneren (herhaling/zwaar).',
                'De 7 W’s: Wie, Wat, Waar, Wanneer, Waarmee, Waartoe, Waarom.',
                'Sancties: direct eruit, direct eruit met ontzegging, of buiten een ontzegging geven. Schriftelijke ontzegging = bewijs (ID mag je vragen, alleen politie kan tonen verplichten).',
                'Vorderen: tweemaal duidelijk vorderen het pand te verlaten. Blijft de gast? Misdrijf huisvredebreuk (art. 138 Sr).'
              ]
            },
            {
              heading: 'Deurbeleid, discriminatie & samenwerking',
              items: [
                '6 geldige toegangscriteria: getalscriterium, leeftijd, kleding, gedrag, kredietwaardigheid, huisregels.',
                'Discriminatieverbod: Art. 1 Grondwet & AWGB (klacht via College voor de Rechten van de Mens).',
                'Samenwerking: collega’s (assistentie, overnemen, partijen scheiden met min. 2), politie (wapens = direct bellen), gemeente (APV, horecacoördinator).'
              ]
            }
          ]
        },
        {
          chapter: 'H4',
          title: 'H4: Risicogedrag – Volledig overzicht A1, A2, B1, B2, C & D',
          sections: [
            {
              heading: 'Tegenwerkend gedrag (A/B), Agressie (C) & Geweld (D)',
              items: [
                'A1-gedrag: excuses/smoesjes verzinnen voor eigen gedrag.',
                'A2-gedrag: het eigen gedrag ontkennen.',
                'B1-gedrag: kritiek op huisregels of wettelijke regels.',
                'B2-gedrag: kritiek op de handhaving of opgelegde sanctie.',
                'Ombuigen A/B (4 stappen): ruimte geven → begrip tonen → argumenten geven → medewerking vragen.',
                'C-gedrag (agressief): persoonlijk gericht (treiteren, schelden, seksuele intimidatie, instrumentele agressie).',
                'D-gedrag (gewelddadig): dreigen met geweld (art. 285 Sr) of fysiek geweld gebruiken (noodweer toegestaan voor proportionele zelfverdediging).'
              ]
            },
            {
              heading: 'Groepsgedrag & criminaliteit',
              items: [
                'Groepsgedrag: spreek de formele/informele leider onder vier ogen aan (voorkomt gezichtsverlies en collectieve onschuld/schuld).',
                'Criminaliteit: afpersing, overvallen, bedrog/fraude, flessentrekkerij, stroman. Hulp: Slachtofferhulp & devertrouwenslijn.nl.'
              ]
            }
          ]
        },
        {
          chapter: 'H5',
          title: 'H5: Alle 5 Gespreksmodellen (Stap voor Stap)',
          sections: [
            {
              heading: 'Voorbereiding & 5 modellen',
              items: [
                'Voorbereiding: oogcontact, voorstellen, min. 1 meter afstand houden, afzonderen, zakelijk & duidelijk spreken.',
                '1. Nee-verkopen: (1) Openen: inzicht, regel, alternatief (2) Ruimte (3) Ombuigen (4) Waarschuwing (5) Sanctie.',
                '2. Openlijke regelovertreding: (1) Gedrag beschrijven, regel, medewerking (2) Ruimte (3) Ombuigen (4) Waarschuwing (5) Sanctie.',
                '3. Verborgen regelovertreding: (1) Aanwijzingen, vermoeden, regel, waarschuwing (2) Ruimte (3) Ombuigen + waarschuwing (4) Bij herhaling direct sanctie.',
                '4. Agressie en geweld: (1) Negeren (niet provoceren) (2) Gedrag beschrijven (3) Tot de orde roepen (4) Waarschuwing (5) Sanctie.',
                '5. Klachten: (1) Aanhoren, begrip, excuses (2) Afhandelen, oplossing en compensatie.'
              ]
            }
          ]
        },
        {
          chapter: 'H6',
          title: 'H6: Alcohol, BAG, Verkeer & Wetgeving',
          sections: [
            {
              heading: 'Soorten, standaardglazen & afbraak',
              items: [
                'Gisting (max. 15%) vs. distilleren (verdampen/condenseren tot 98–100%).',
                'Alcoholhoudende drank: ≥ 0,5% op 20°C. Zwak: 0,5–15%. Sterk: ≥ 15%.',
                'Standaardglas = 10g pure alcohol: bier 250cc (5%), wijn 100cc (12%), sterk 35cc (35–40%). Stijging BAG: man ~0,2‰, vrouw ~0,3‰.',
                'Afbraak: 95% via de lever, ca. 1–1,5 uur per glas. Gezondheidsraad: max. 1 glas/dag vrouw, 2 glazen/dag man. Combinatie alcohol + drugs = 1+1=3 effect.'
              ]
            },
            {
              heading: 'BAG-factoren & verkeerslimieten (Wegenverkeerswet)',
              items: [
                '6 BAG-factoren: geslacht/gewicht, algemene gezondheid, gewenning (invloed op gevoel, niet op exact BAG), stemming, verwachting, volle maag.',
                'Ervaren bestuurder: max. 0,5‰ (220 µg/l). Beginnend bestuurder: max. 0,2‰ (88 µg/l). Ongevalskans stijgt sterk (2× / 9× / 17× bij hogere promillages).',
                'Artikel 151f Sr: schenken aan dronken persoon, minderjarige dronken maken en dwang om te drinken = misdrijf.'
              ]
            }
          ]
        },
        {
          chapter: 'H7',
          title: 'H7: Drugs, Opiumwet, AHOJ-GI & Lachgas',
          sections: [
            {
              heading: 'Werking & soorten drugs',
              items: [
                'Stimulerend: cocaïne, speed (amfetamine), XTC (ook bewustzijnsveranderend), cafeïne, nicotine.',
                'Verdovend: alcohol, slaapmiddelen, GHB (hoog risico op out gaan), heroïne.',
                'Bewustzijnsveranderend: hasj/wiet (THC ≥ 15% = harddrug), XTC, LSD, paddo’s.',
                'Geestelijke afhankelijkheid (niet prettig voelen zonder) vs. lichamelijke afhankelijkheid (ontwenningsverschijnselen).'
              ]
            },
            {
              heading: 'Opiumwet, Lachgas & AHOJ-GI',
              items: [
                'Lijst 1 = harddrugs (max. 0,5g eigen gebruik gedoogd). Lijst 2 = softdrugs (max. 5g / 5 plantjes gedoogd).',
                'Lachgas (distikstofmonoxide): valt onder Opiumwet Lijst 2 en is verboden.',
                'AHOJ-GI coffeeshops: geen Afficheren, Harddrugs, Overlast, Jongeren (<18), Grote hoeveelheden (>5g/dag, >500g voorraad) en alleen Ingezetenen.'
              ]
            }
          ]
        },
        {
          chapter: 'H8',
          title: 'H8: Tabak, E-sigaret & Rookverbod',
          sections: [
            {
              heading: 'Stoffen & effecten',
              items: [
                'Plant: Nicotiana tabacum. Nicotine: bereikt hersenen in 10 sec, werkt ~20 min, verhoogt hartslag/bloeddruk en is verslavend.',
                'Koolmonoxide: minder zuurstoftransport → slechtere conditie. Teer: beschadigt trilhaartjes → rokershoest/kanker.',
                'E-sigaret valt onder aanverwante producten in de Tabaks- en rookwarenwet.'
              ]
            },
            {
              heading: 'Wetgeving & handhaving',
              items: [
                '1990: invoering Tabakswet. 2008: horecarookverbod. September 2019 (Hoge Raad): ook aparte rookruimtes zijn volledig verboden.',
                'Buitenterras: roken alleen toegestaan als minimaal één zijde volledig open is.',
                'Verkoop alleen 18+. Controle door de NVWA (Nederlandse Voedsel- en Warenautoriteit).'
              ]
            }
          ]
        },
        {
          chapter: 'H9',
          title: 'H9: Gokken, WOK & Speelautomatenbesluit 2000',
          sections: [
            {
              heading: 'Soorten kansspelen & spelerstypes',
              items: [
                'Short odds (snelle uitslag, zoals gokkast/horeca) vs. long odds (loterijen).',
                '4 spelerstypes: recreatief, licht-risico, gemiddeld-risico, probleemspeler.',
                'Tunneleffect: geen enkele aandacht meer voor omgeving. Andere signalen: schelden, schoppen, punten laten staan.'
              ]
            },
            {
              heading: 'WOK, vergunningen & opschriften',
              items: [
                'Hoogdrempelige horeca (alcohol ter plaatse): max. 2 kansspelautomaten. Laagdrempelig: 0.',
                'Max. inzet € 0,20 per spel en max. € 40,00 winst.',
                'Aanwezigheidsvergunning via gemeente; exploitatievergunning via Kansspelautoriteit. Behendigheidsspellen = vergunningvrij.',
                'Verplichte opschriften Speelautomatenbesluit 2000: toevalskarakter niet te beïnvloeden, voorkom gokverslaving/speel met mate, onder 18 niet toegestaan, speel bewust.'
              ]
            }
          ]
        },
        {
          chapter: 'H10',
          title: 'H10: Inrichting, Veiligheid, BHV, Brand & 112',
          sections: [
            {
              heading: 'Ruimtelijke, technische & personele voorzieningen',
              items: [
                'Oude DHW-eisen (35m² horeca, 15m² slijterij, 2,40m hoogte) zijn opgegaan in het Bouwbesluit.',
                'Overzicht (binnen), doorzicht (binnen→buiten), toezicht (medewerker). Verlichting: 50 lux op 1 meter boven de vloer.',
                'Afroomkluis (2 sleutels) vs. combikluis (afstortgleuf + tijdslot). Moedersleutel opent alle deuren (nooit aan gast geven).',
                'Horecaportier valt onder de WPBR (Wet particuliere beveiligingsorganisaties en recherchebureaus). Nachtportier: persoonsbeveiliging/alarmknop.'
              ]
            },
            {
              heading: 'BHV, brandpreventie, keuringen & 112',
              items: [
                'BHV 3 kerntaken: (1) EHBO, (2) brand beperken/bestrijden, (3) alarmeren en evacueren. AED bij hartstilstand.',
                'Branddriehoek: zuurstof, brandbare stof, ontbrandingsbron. 4 O’s: Onwetendheid, Onverschilligheid, Onvoorzichtigheid, Opzet.',
                'Omgevingsvergunning brandveilig gebruik: verplicht bij nachtverblijf voor meer dan 10 personen (vanaf 11).',
                'Keuring: brandslanghaspel 1× per jaar; draagbare/overige blusmiddelen 1× per 2 jaar. Dagelijks: vluchtroutes vrij, nooduitgangen open.',
                '112 melden: naam, telefoonnummer, locatie/adres, wat is er gebeurd, aantal slachtoffers, letsel, gevaarlijke stoffen, directe bereikbaarheid.'
              ]
            }
          ]
        }
      ];

      const FLASHCARDS = [
        { tag: 'H1 • Alcoholwet', q: 'Max. korting thuisgebruik vs. horeca (<24u)?', a: 'Thuisgebruik: max. 25% korting. Horeca (<24u): gemeente mag >40% verbieden.' },
        { tag: 'H1 • Arbowet', q: 'Vanaf hoeveel uur/week is een RI&E verplicht?', a: 'Vanaf 40 uur arbeid per week van alle medewerkers bij elkaar opgeteld.' },
        { tag: 'H2 • Communicatie', q: 'Verschil inhoudsniveau en betrekkingsniveau?', a: 'Inhoud = wat er gezegd wordt (feiten). Betrekking = hoe iets gezegd wordt (relatie).' },
        { tag: 'H3 • Huisvredebreuk', q: 'Hoe vaak moet je vorderen voordat het huisvredebreuk is?', a: 'Tweemaal officieel vorderen om het pand te verlaten (art. 138 Sr).' },
        { tag: 'H3 • ID-plicht', q: 'Wie mag tonen van ID wettelijk verplichten?', a: 'Alleen de politie (en BOA). Horecapersoneel mag wel vragen en bij weigering toegang/alcohol weigeren.' },
        { tag: 'H4 • Risicogedrag', q: 'Verschil A1 en A2-gedrag?', a: 'A1 = smoesjes/excuses verzinnen. A2 = eigen gedrag ontkennen.' },
        { tag: 'H4 • Risicogedrag', q: 'Verschil B1 en B2-gedrag?', a: 'B1 = kritiek op de regels. B2 = kritiek op handhaving of sanctie.' },
        { tag: 'H4 • Risicogedrag', q: 'Verschil C en D-gedrag?', a: 'C = persoonlijk gerichte agressie (schelden, intimidatie). D = dreigen met of gebruiken van geweld.' },
        { tag: 'H5 • Gespreksmodel', q: 'Eerste stap bij Agressie en geweld?', a: 'Gedrag negeren (laat je niet provoceren). Daarna: beschrijven, tot de orde roepen, waarschuwen, sanctioneren.' },
        { tag: 'H6 • Strafrecht', q: 'Wat regelt Artikel 151f Sr?', a: 'Schenken aan dronken persoon, minderjarige dronken maken en dwang tot drinken zijn misdrijven.' },
        { tag: 'H6 • Verkeer', q: 'BAG-limiet ervaren vs. beginnend bestuurder?', a: 'Ervaren: 0,5‰ (220 µg/l). Beginnend: 0,2‰ (88 µg/l).' },
        { tag: 'H7 • Opiumwet', q: 'Onder welke wet en lijst valt lachgas?', a: 'Opiumwet, Lijst 2 (softdrugs) – verboden voor recreatief gebruik.' },
        { tag: 'H7 • Coffeeshop', q: 'Waar staat AHOJ-GI voor?', a: 'Geen Afficheren, Harddrugs, Overlast, Jongeren (<18), Grote hoeveelheden (>5g/500g), alleen Ingezetenen.' },
        { tag: 'H8 • Tabak', q: 'Wanneer mag je op een terras roken?', a: 'Alleen als minimaal één zijde van het terras volledig open is. Rookruimtes binnen zijn verboden.' },
        { tag: 'H9 • Gokken', q: 'Max. inzet, winst & aantal automaten in hoogdrempelige horeca?', a: '€ 0,20 inzet, € 40,00 winst en maximaal 2 kansspelautomaten.' },
        { tag: 'H10 • BHV', q: 'De 3 kerntaken van een BHV’er?', a: '1. EHBO 2. Beginnende brand beperken/bestrijden 3. Alarmeren en evacueren.' },
        { tag: 'H10 • Brand', q: 'Keuringstermijn haspel vs. draagbare blussers?', a: 'Brandslanghaspel: 1× per jaar. Draagbare blustoestellen: 1× per 2 jaar.' },
        { tag: 'H10 • Verlichting', q: 'Wat is de richtlijn voor horecaverlichting?', a: '50 lux gemeten op 1 meter boven de vloer.' }
      ];

      // ==================== STATE & LOCALSTORAGE ====================
      function loadStats() {
        try {
          const raw = localStorage.getItem(STORAGE_KEY);
          return raw ? JSON.parse(raw) : {};
        } catch (e) {
          return {};
        }
      }
      function saveStats(st) {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(st));
        } catch (e) {}
      }
      function getQuestionStat(id) {
        return stats[id] || { seen: 0, correct: 0, wrong: 0 };
      }

      let stats = loadStats();
      let quizState = {
        mode: 'exam',
        chapterId: 'H1',
        pool: [],
        index: 0,
        correctCount: 0,
        answered: false,
        currentShuffledOptions: [],
        currentCorrectIndex: 0,
        history: [],
        lastId: null
      };
      let fcIndex = 0;

      // ==================== UI HELPERS ====================
      let views = {};

      function showView(name, updateHistory = true) {
        if (!views[name]) return;
        Object.keys(views).forEach(k => views[k].classList.toggle('hidden', k !== name));
        if (updateHistory && window.location.hash !== `#${name}`) {
          window.history.pushState(null, '', `#${name}`);
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }

      function updateHomeStats() {
        let seenUnique = 0, totalCorrect = 0, totalWrong = 0;
        Object.keys(stats).forEach(k => {
          const st = stats[k];
          if (st && st.seen > 0) seenUnique++;
          totalCorrect += st.correct || 0;
          totalWrong += st.wrong || 0;
        });
        const totalAns = totalCorrect + totalWrong;
        const pct = totalAns > 0 ? Math.round((totalCorrect / totalAns) * 100) : 0;
        document.getElementById('statSeen').textContent = seenUnique;
        document.getElementById('statCorrect').textContent = totalCorrect;
        document.getElementById('statWrong').textContent = totalWrong;
        document.getElementById('statAccuracy').textContent = pct + '%';
      }

      function populateChapterSelects() {
        const selQ = document.getElementById('selectChapter');
        const selS = document.getElementById('studyChapterFilter');
        CHAPTERS.forEach(ch => {
          const o1 = document.createElement('option');
          o1.value = ch.id; o1.textContent = ch.name;
          selQ.appendChild(o1);
          const o2 = document.createElement('option');
          o2.value = ch.id; o2.textContent = ch.name;
          selS.appendChild(o2);
        });
      }

      function shuffle(arr) {
        const a = arr.slice();
        for (let i = a.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
      }

      function pickSmartQuestion(candidates) {
        const smart = document.getElementById('chkSmartMode').checked;
        let pool = candidates.filter(q => q.id !== quizState.lastId);
        if (pool.length === 0) pool = candidates;
        if (!smart) return pool[Math.floor(Math.random() * pool.length)];

        const weighted = [];
        pool.forEach(q => {
          const st = getQuestionStat(q.id);
          let w = 1;
          if (st.seen === 0) w = 5;
          else if (st.wrong > st.correct) w = 4;
          else if (st.wrong > 0) w = 2;
          for (let i = 0; i < w; i++) weighted.push(q);
        });
        return weighted[Math.floor(Math.random() * weighted.length)];
      }

      function letterForIndex(idx) {
        return String.fromCharCode(65 + idx); // A, B, C, D, ...
      }

      // ==================== QUIZ ENGINE ====================
      function startQuiz(mode, chapterId) {
        if (QUESTIONS.length === 0) return;

        quizState.mode = mode;
        quizState.chapterId = (chapterId || 'H1').toUpperCase();
        quizState.index = 0;
        quizState.correctCount = 0;
        quizState.history = [];
        quizState.lastId = null;

        if (mode === 'exam') {
          quizState.pool = shuffle(QUESTIONS).slice(0, 40);
          document.getElementById('quizModeLabel').textContent = `Proefexamen (${quizState.pool.length} vragen)`;
        } else if (mode === 'chapter') {
          const chapterPool = QUESTIONS.filter(q => q.chapter === quizState.chapterId);
          if (chapterPool.length === 0) {
            alert(`Er zijn geen vragen gevonden voor hoofdstuk ${quizState.chapterId}.`);
            return;
          }
          quizState.pool = shuffle(chapterPool);
          document.getElementById('quizModeLabel').textContent = 'Hoofdstuk ' + quizState.chapterId;
        } else {
          quizState.pool = [pickSmartQuestion(QUESTIONS)];
          document.getElementById('quizModeLabel').textContent = 'Oneindige modus';
        }
        showView('quiz');
        renderCurrentQuestion();
      }

      function renderCurrentQuestion() {
        quizState.answered = false;
        const q = quizState.mode === 'infinite' ? quizState.pool[0] : quizState.pool[quizState.index];
        quizState.lastId = q.id;

        if (quizState.mode === 'infinite') {
          document.getElementById('quizProgressText').textContent = `Vraag ${quizState.index + 1}`;
          document.getElementById('quizProgressBar').style.width = '100%';
        } else {
          const total = quizState.pool.length;
          document.getElementById('quizProgressText').textContent = `Vraag ${quizState.index + 1} van ${total}`;
          document.getElementById('quizProgressBar').style.width = (((quizState.index + 1) / total) * 100) + '%';
        }
        document.getElementById('quizScoreText').textContent = `Score: ${quizState.correctCount} goed`;
        document.getElementById('qChapterBadge').textContent = q.chapter;
        updateQuestionStatsBadge(q.id);
        document.getElementById('qText').textContent = q.question;

        // Shuffle answers while tracking which one was originally answers[0] (the correct answer)
        const wrappedOptions = q.answers.map((text, origIdx) => ({
          text,
          isCorrect: origIdx === 0
        }));
        const shuffledOptions = shuffle(wrappedOptions);
        quizState.currentShuffledOptions = shuffledOptions;
        quizState.currentCorrectIndex = shuffledOptions.findIndex(o => o.isCorrect);

        const optContainer = document.getElementById('qOptions');
        optContainer.innerHTML = '';
        shuffledOptions.forEach((opt, i) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'option-btn p-3.5 flex items-start gap-3 text-sm sm:text-[15px] text-xs-tight';
          btn.innerHTML = `
            <span class="opt-letter inline-flex items-center justify-center w-6 h-6 rounded-lg border border-slate-300 bg-blue-50 font-bold text-xs text-slate-900 shrink-0 mt-0.5">${letterForIndex(i)}</span>
            <span class="flex-1 leading-snug pt-0.5"></span>
          `;
          btn.querySelector('span.flex-1').textContent = opt.text;
          btn.addEventListener('click', () => handleAnswer(i));
          optContainer.appendChild(btn);
        });

        document.getElementById('qFeedback').classList.add('hidden');
        document.getElementById('btnNextQuestion').classList.add('hidden');
      }

      function updateQuestionStatsBadge(id) {
        const st = getQuestionStat(id);
        const badge = document.getElementById('qStatsBadge');
        badge.textContent = st.seen === 0
          ? 'Nieuwe vraag'
          : `Gezien: ${st.seen}× • Goed: ${st.correct}× • Fout: ${st.wrong}×`;
      }

      function handleAnswer(selectedIndex) {
        if (quizState.answered) return;
        quizState.answered = true;

        const q = quizState.mode === 'infinite' ? quizState.pool[0] : quizState.pool[quizState.index];
        const correctIndex = quizState.currentCorrectIndex;
        const isCorrect = selectedIndex === correctIndex;
        const selectedLetter = letterForIndex(selectedIndex);
        const correctLetter = letterForIndex(correctIndex);

        const st = getQuestionStat(q.id);
        stats[q.id] = {
          seen: (st.seen || 0) + 1,
          correct: (st.correct || 0) + (isCorrect ? 1 : 0),
          wrong: (st.wrong || 0) + (isCorrect ? 0 : 1)
        };
        saveStats(stats);
        updateQuestionStatsBadge(q.id);
        updateHomeStats();

        if (isCorrect) quizState.correctCount++;
        quizState.history.push({
          q,
          selectedText: quizState.currentShuffledOptions[selectedIndex].text,
          selectedLetter,
          correctText: quizState.currentShuffledOptions[correctIndex].text,
          correctLetter,
          isCorrect
        });
        document.getElementById('quizScoreText').textContent = `Score: ${quizState.correctCount} goed`;

        document.querySelectorAll('#qOptions .option-btn').forEach((btn, i) => {
          btn.disabled = true;
          if (i === correctIndex) btn.classList.add('opt-correct');
          else if (i === selectedIndex && !isCorrect) btn.classList.add('opt-wrong');
          else btn.classList.add('opt-muted');
        });

        const fb = document.getElementById('qFeedback');
        const fbTitle = document.getElementById('qFeedbackTitle');
        const expBox = document.getElementById('qExplanationBox');

        fb.classList.remove('hidden', 'border-blue-600', 'bg-blue-50', 'border-slate-900', 'bg-white');
        if (isCorrect) {
          fb.classList.add('border-blue-600', 'bg-white');
          fbTitle.textContent = `✓ Juist — Optie ${correctLetter} is het goede antwoord`;
          fbTitle.className = 'text-sm font-bold text-blue-700';
        } else {
          fb.classList.add('border-slate-900', 'bg-white');
          fbTitle.textContent = `✗ Onjuist — Je koos ${selectedLetter}, het juiste antwoord is ${correctLetter}`;
          fbTitle.className = 'text-sm font-bold text-slate-900';
        }

        if (q.explanation) {
          expBox.classList.remove('hidden');
          expBox.innerHTML = '<strong>Uitleg:</strong> ';
          const span = document.createElement('span');
          span.textContent = q.explanation;
          expBox.appendChild(span);
        } else {
          expBox.classList.add('hidden');
        }

        const nextBtn = document.getElementById('btnNextQuestion');
        nextBtn.classList.remove('hidden');
        nextBtn.textContent = (quizState.mode !== 'infinite' && quizState.index >= quizState.pool.length - 1)
          ? 'Bekijk resultaat →'
          : 'Volgende vraag →';
      }

      function nextQuestion() {
        if (quizState.mode === 'infinite') {
          quizState.index++;
          quizState.pool = [pickSmartQuestion(QUESTIONS)];
          renderCurrentQuestion();
        } else if (quizState.index < quizState.pool.length - 1) {
          quizState.index++;
          renderCurrentQuestion();
        } else {
          showResults('all');
        }
      }

      // ==================== RESULTS VIEW ====================
      function showResults(filter) {
        showView('results');
        const total = quizState.history.length;
        const correct = quizState.correctCount;
        const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
        const passed = pct >= 70;

        const badge = document.getElementById('resStatusBadge');
        badge.textContent = passed ? '✓ Geslaagd' : '✗ Niet geslaagd';
        badge.className = passed
          ? 'inline-block text-xs font-bold uppercase tracking-wide px-3.5 py-1 rounded-full bg-blue-600 text-white'
          : 'inline-block text-xs font-bold uppercase tracking-wide px-3.5 py-1 rounded-full bg-slate-900 text-white';

        document.getElementById('resScoreHeadline').textContent = `${correct} / ${total} goed (${pct}%)`;
        document.getElementById('resSubtext').textContent = passed
          ? 'Goed gedaan! Je hebt de examennorm van 70% behaald.'
          : 'Je hebt de norm van 70% nog niet behaald. Bekijk hieronder de uitleg bij de vragen.';

        const btnAll = document.getElementById('btnFilterAll');
        const btnWrong = document.getElementById('btnFilterWrong');
        if (filter === 'wrong') {
          btnWrong.className = 'text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-900 text-white';
          btnAll.className = 'text-xs font-semibold px-3 py-1.5 rounded-lg bg-white text-slate-900 border border-slate-300 hover:bg-blue-50';
        } else {
          btnAll.className = 'text-xs font-semibold px-3 py-1.5 rounded-lg bg-blue-600 text-white';
          btnWrong.className = 'text-xs font-semibold px-3 py-1.5 rounded-lg bg-white text-slate-900 border border-slate-300 hover:bg-blue-50';
        }

        const listEl = document.getElementById('resultsList');
        listEl.innerHTML = '';
        const items = filter === 'wrong' ? quizState.history.filter(h => !h.isCorrect) : quizState.history;
        if (items.length === 0) {
          listEl.innerHTML = '<p class="text-sm text-slate-700 text-center py-4">Geen foute antwoorden gevonden.</p>';
          return;
        }

        items.forEach(item => {
          const box = document.createElement('div');
          box.className = item.isCorrect
            ? 'p-4 rounded-xl border border-blue-400 bg-blue-50 space-y-2'
            : 'p-4 rounded-xl border-2 border-slate-900 bg-white space-y-2';

          const header = document.createElement('div');
          header.className = 'flex items-center justify-between gap-2 text-xs';
          header.innerHTML = `
            <span class="font-bold text-blue-800">${item.q.chapter}</span>
            <span class="font-bold ${item.isCorrect ? 'text-blue-700' : 'text-slate-900'}">${item.isCorrect ? '✓ Juist' : '✗ Onjuist'}</span>
          `;

          const qDiv = document.createElement('div');
          qDiv.className = 'text-sm font-semibold text-slate-900';
          qDiv.textContent = item.q.question;

          const ansDiv = document.createElement('div');
          ansDiv.className = 'text-xs text-slate-700';
          ansDiv.textContent = `Jouw antwoord: ${item.selectedLetter} (${item.selectedText}) • Juist antwoord: ${item.correctLetter} (${item.correctText})`;

          box.appendChild(header);
          box.appendChild(qDiv);
          box.appendChild(ansDiv);

          if (item.q.explanation) {
            const expDiv = document.createElement('div');
            expDiv.className = item.isCorrect
              ? 'text-xs p-2.5 rounded-lg bg-white border border-blue-200 text-slate-800'
              : 'text-xs p-2.5 rounded-lg bg-slate-900 text-white';
            expDiv.innerHTML = '<strong>Uitleg:</strong> ';
            const span = document.createElement('span');
            span.textContent = item.q.explanation;
            expDiv.appendChild(span);
            box.appendChild(expDiv);
          }

          listEl.appendChild(box);
        });
      }

      // ==================== STUDY MODE ====================
      function renderTheoryCards() {
        const query = (document.getElementById('studySearch').value || '').toLowerCase().trim();
        const chFilter = document.getElementById('studyChapterFilter').value;
        const container = document.getElementById('theoryCardsContainer');
        container.innerHTML = '';

        const filtered = THEORY_CARDS.filter(c => {
          if (chFilter !== 'ALL' && c.chapter !== chFilter) return false;
          if (!query) return true;
          const haystack = (c.title + ' ' + c.sections.map(s => s.heading + ' ' + s.items.join(' ')).join(' ')).toLowerCase();
          return haystack.includes(query);
        });

        if (filtered.length === 0) {
          container.innerHTML = '<div class="card p-5 text-sm text-slate-700 text-center">Geen theoriekaarten gevonden voor deze zoekopdracht.</div>';
          return;
        }

        filtered.forEach(c => {
          const card = document.createElement('div');
          card.className = 'card p-5 card-pad space-y-3.5';
          const secHtml = c.sections.map(s => `
            <div class="space-y-1.5">
              <h4 class="text-xs font-bold uppercase tracking-wide text-blue-800 border-b border-blue-100 pb-1">${s.heading}</h4>
              <ul class="space-y-1.5 text-sm text-slate-800 leading-relaxed text-xs-tight">
                ${s.items.map(it => `<li class="flex items-start gap-2"><span class="text-blue-600 font-bold mt-0.5">&bull;</span><span>${it}</span></li>`).join('')}
              </ul>
            </div>
          `).join('');
          card.innerHTML = `
            <div class="flex items-center justify-between gap-2">
              <span class="text-[11px] font-bold uppercase tracking-wide text-white bg-slate-900 px-2.5 py-0.5 rounded-full">${c.chapter}</span>
            </div>
            <h3 class="text-base font-bold text-slate-900">${c.title}</h3>
            <div class="space-y-3">${secHtml}</div>
          `;
          container.appendChild(card);
        });
      }

      function renderFlashcard() {
        const fc = FLASHCARDS[fcIndex];
        document.getElementById('fcCounter').textContent = `Kaart ${fcIndex + 1} van ${FLASHCARDS.length}`;
        document.getElementById('fcTag').textContent = fc.tag;
        document.getElementById('fcFront').textContent = fc.q;
        document.getElementById('fcBack').textContent = fc.a;
        document.getElementById('flashcardInner').classList.remove('is-flipped');
      }

      // ==================== PWA SETUP ====================
      const MANIFEST_OBJ = {
        name: 'SVH Oefentoets & Sociale Hygiëne Oefentoets',
        short_name: 'SVH Oefentoets',
        start_url: './index.html',
        display: 'standalone',
        background_color: '#f8fafc',
        theme_color: '#0f172a',
        icons: [
          {
            src: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 192 192'%3E%3Crect width='192' height='192' rx='40' fill='%231e3a8a'/%3E%3Ctext x='96' y='115' font-family='Inter,Arial,sans-serif' font-size='62' font-weight='800' text-anchor='middle' fill='%23ffffff'%3ESVH%3C/text%3E%3C/svg%3E",
            sizes: '192x192',
            type: 'image/svg+xml'
          },
          {
            src: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 512 512'%3E%3Crect width='512' height='512' rx='96' fill='%231e3a8a'/%3E%3Ctext x='256' y='305' font-family='Inter,Arial,sans-serif' font-size='160' font-weight='800' text-anchor='middle' fill='%23ffffff'%3ESVH%3C/text%3E%3C/svg%3E",
            sizes: '512x512',
            type: 'image/svg+xml'
          }
        ]
      };

      function setupPWA() {
        try {
          const manifestBlob = new Blob([JSON.stringify(MANIFEST_OBJ, null, 2)], { type: 'application/json' });
          const link = document.createElement('link');
          link.rel = 'manifest';
          link.href = URL.createObjectURL(manifestBlob);
          document.head.appendChild(link);
        } catch (e) {}

        if ('serviceWorker' in navigator && window.location.protocol !== 'file:') {
          navigator.serviceWorker.register('./sw.js').catch(() => {});
        }

        let deferredPrompt = null;
        const btnInstallNav = document.getElementById('btnInstallNav');
        window.addEventListener('beforeinstallprompt', e => {
          e.preventDefault();
          deferredPrompt = e;
          btnInstallNav.classList.remove('hidden');
        });
        btnInstallNav.addEventListener('click', async () => {
          if (!deferredPrompt) return;
          deferredPrompt.prompt();
          await deferredPrompt.userChoice;
          deferredPrompt = null;
          btnInstallNav.classList.add('hidden');
        });
        window.addEventListener('appinstalled', () => btnInstallNav.classList.add('hidden'));

        function updateOnlineStatus() {
          document.getElementById('offlineBadge').classList.toggle('hidden', navigator.onLine);
        }
        window.addEventListener('online', updateOnlineStatus);
        window.addEventListener('offline', updateOnlineStatus);
        updateOnlineStatus();
      }

      // ==================== EVENT BINDINGS ====================
      document.addEventListener('DOMContentLoaded', async () => {
        const viewNames = ['home', 'quiz', 'results', 'study'];
        const container = document.getElementById('viewContainer');
        try {
          const fragments = await Promise.all(viewNames.map(async name => {
            const response = await fetch(`./views/${name}.html`);
            if (!response.ok) throw new Error(`views/${name}.html: HTTP ${response.status}`);
            return response.text();
          }));
          container.innerHTML = fragments.join('\n');
        } catch (error) {
          console.error('Fout bij laden van de paginaweergaven:', error);
          container.textContent = 'De pagina kon niet worden geladen. Controleer of alle bestanden in de map views beschikbaar zijn.';
          return;
        }

        views = {
          home: document.getElementById('viewHome'),
          quiz: document.getElementById('viewQuiz'),
          results: document.getElementById('viewResults'),
          study: document.getElementById('viewStudy')
        };
        const requestedView = window.location.hash.slice(1);
        const initialView = requestedView === 'study' ? 'study' : 'home';
        if (requestedView && requestedView !== 'home' && requestedView !== 'study') {
          window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#home`);
        }
        showView(initialView, false);
        window.addEventListener('popstate', () => {
          const name = window.location.hash.slice(1);
          showView(views[name] ? name : 'home', false);
        });

        populateChapterSelects();
        updateHomeStats();
        renderTheoryCards();
        renderFlashcard();
        setupPWA();
        loadQuestions();

        document.getElementById('btnHomeLogo').addEventListener('click', () => showView('home'));
        document.getElementById('btnStartExam').addEventListener('click', () => startQuiz('exam'));
        document.getElementById('btnStartInfinite').addEventListener('click', () => startQuiz('infinite'));
        document.getElementById('btnStartChapter').addEventListener('click', () => startQuiz('chapter', document.getElementById('selectChapter').value));
        document.getElementById('btnStartStudy').addEventListener('click', () => showView('study'));

        document.getElementById('btnQuitQuiz').addEventListener('click', () => showView('home'));
        document.getElementById('btnQuitStudy').addEventListener('click', () => showView('home'));
        document.getElementById('btnBackHomeFromRes').addEventListener('click', () => showView('home'));
        document.getElementById('btnRetakeExam').addEventListener('click', () => startQuiz('exam'));

        document.getElementById('btnNextQuestion').addEventListener('click', nextQuestion);

        document.getElementById('btnFilterAll').addEventListener('click', () => showResults('all'));
        document.getElementById('btnFilterWrong').addEventListener('click', () => showResults('wrong'));

        document.getElementById('btnAskReset').addEventListener('click', () => document.getElementById('resetConfirmBar').classList.remove('hidden'));
        document.getElementById('btnCancelReset').addEventListener('click', () => document.getElementById('resetConfirmBar').classList.add('hidden'));
        document.getElementById('btnConfirmReset').addEventListener('click', () => {
          stats = {}; saveStats(stats); updateHomeStats();
          document.getElementById('resetConfirmBar').classList.add('hidden');
        });

        document.getElementById('tabTheory').addEventListener('click', () => {
          document.getElementById('studyTheoryPane').classList.remove('hidden');
          document.getElementById('studyFlashcardsPane').classList.add('hidden');
          document.getElementById('tabTheory').className = 'text-xs font-semibold px-3.5 py-1.5 rounded-lg bg-blue-600 text-white';
          document.getElementById('tabFlashcards').className = 'text-xs font-semibold px-3.5 py-1.5 rounded-lg bg-white text-slate-900 border border-slate-300 hover:bg-blue-50';
        });
        document.getElementById('tabFlashcards').addEventListener('click', () => {
          document.getElementById('studyTheoryPane').classList.add('hidden');
          document.getElementById('studyFlashcardsPane').classList.remove('hidden');
          document.getElementById('tabFlashcards').className = 'text-xs font-semibold px-3.5 py-1.5 rounded-lg bg-blue-600 text-white';
          document.getElementById('tabTheory').className = 'text-xs font-semibold px-3.5 py-1.5 rounded-lg bg-white text-slate-900 border border-slate-300 hover:bg-blue-50';
        });
        document.getElementById('studySearch').addEventListener('input', renderTheoryCards);
        document.getElementById('studyChapterFilter').addEventListener('change', renderTheoryCards);

        document.getElementById('flashcardBox').addEventListener('click', () => document.getElementById('flashcardInner').classList.toggle('is-flipped'));
        document.getElementById('btnFcPrev').addEventListener('click', () => { fcIndex = (fcIndex - 1 + FLASHCARDS.length) % FLASHCARDS.length; renderFlashcard(); });
        document.getElementById('btnFcNext').addEventListener('click', () => { fcIndex = (fcIndex + 1) % FLASHCARDS.length; renderFlashcard(); });
      });
    })();
