# Rekentrucjes

Een reken-app voor kinderen, met weinig tekst en veel beeld. Je sleept, draait en telt, en ontdekt zo de trucjes achter het hoofdrekenen.

- **Ontdek:** vrij spelen met een trucje, zoals een getallenlijn, een klok of een weegschaal.
- **Vragen:** steeds nieuwe vragen op drie niveaus, met hulp als je vastloopt.
- **Toets:** een vaste reeks vragen met punten. Je kunt stoppen en later verdergaan.
- **Talen:** Nederlands, Spaans en Catalaans.

## Starten

Er is geen installatie of build nodig, alleen een webserver:

```bash
python3 -m http.server 8000
```

Open daarna http://localhost:8000.

## Aanpassen

| Wat | Waar |
|---|---|
| Onderwerpen en vragen | `js/onderwerpen.js` |
| Toetsen samenstellen | `toetsen.json` |
| Vertalingen, en welke taal bij welk adres hoort | `js/taal.js` |

Namen en resultaten worden alleen in de browser op het apparaat zelf bewaard.

## Controleren

Dit rekent duizenden vragen na (Node.js nodig):

```bash
node test/controle.js
```

Met `es` of `ca` erachter controleert het de Spaanse of Catalaanse versie.
