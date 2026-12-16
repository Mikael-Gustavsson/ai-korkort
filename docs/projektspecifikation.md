# Projektspecifikation: AI-körkort (POC)

Version 0.4, utkast 2026-12-16. Krav-id som F-03 och N-10 finns i [SRS.md](SRS.md).

## 1. Mål

En publik POC på GitHub Pages där en medarbetare kan göra provet, få en krypterad nyckel vid godkänt och lämna den till sin chef. Chefen dekrypterar nyckeln på samma sida, ser ett självvalt kännetecken (till exempel "micke på våning 2"), start- och sluttid och summering, och kan därefter aktivera ett konto åt medarbetaren.

Skyddet är medvetet "good enough": det ska hindra vanliga användare från att fuska, inte stå emot en tekniskt kunnig person.

POC:n är lyckad när:

- acceptanstesten i SRS avsnitt 9 är godkända
- några medarbetare och minst en chef har klarat flödet utan hjälp
- uppdragsgivaren har underlag för att besluta om fortsättning, inklusive nyckelns begränsningar

## 2. Teknisk lösning

```mermaid
flowchart LR
    B[(questions.json)] --> U[Slumpa 20 frågor]
    U --> P[Prov]
    P --> R{Minst 16 rätt?}
    R -- Nej --> F[Förklaringar, gör om]
    R -- Ja --> K[Skapa krypterad nyckel]
    K -. deltagaren skickar själv .-> V[Chefen klistrar in nyckeln]
    V --> G{Giltig?}
    G -- Ja --> S[Visa kännetecken, tider och summering]
    G -- Nej --> O[Utgången eller ogiltig]
    S -. utanför sidan .-> A[Chefen aktiverar kontot]
```

Allt körs i webbläsaren. Servern levererar bara filer. [Arkitekturbilden](arkitektur.svg) visar flödet i dag och den möjliga fortsättningen i fas 6.

```text
index.html              Alla vyer: start, prov, resultat, validering
css/mvp.css             MVP.css 1.18, oförändrad
css/site.css            Färger, fokus och enstaka justeringar
js/app.js               Vyer och händelser, enda filen som rör DOM
js/quiz.js              Urval och rättning
js/certificate.js       Skapa och validera nyckel
data/questions.json     Frågebank
tests/                  Tester med Nodes inbyggda testkörare
.github/workflows/      Test och publicering
```

`quiz.js` och `certificate.js` är fria från DOM, så samma kod kan testas i Node. Modulerna laddas inte via `file://`. Lokalt krävs därför en enkel webbserver, till exempel `python -m http.server`.

### Semantisk HTML

| Behov | Element |
|---|---|
| Vyer | `<main>` med `<section>`, växlas med `hidden` |
| Fråga | `<fieldset>`, `<legend>`, `<input type="radio">`, `<label>` |
| Framsteg | `<progress>` med text |
| Resultat | `<output>` |
| Förklaringar | `<details>` och `<summary>` |
| Uppgifter i nyckeln | `<dl>` och `<time>` |
| Mall för frågor | `<template>` |

## 3. Faser

**Status 2026-12-16:** Fas 1 är klar och [publicerad](https://mikael-gustavsson.github.io/ai-korkort/). Den publicerade sidan är testad i Chrome 159, Edge 159, Firefox 162 och WebKit 27.2 (Safaris motor). Nycklar kan läsas mellan alla fyra. Uppföljningen från fas 2 (F-08, F-09, F-15 till F-17) och utseendet är också klara. Kontroll i riktig Safari återstår. Demon slumpar fem frågor ur en bank på tolv, och fyra rätt ger godkänt. Fördelning per område och 20 frågor per prov (F-03) väntar på frågebanken i fas 3.

Faserna bygger på varandra, men frågearbetet i fas 3 kan börja parallellt med fas 1 när JSON-formatet är bestämt.

### Fas 0: Förankring

- Gå igenom SRS och besluta frågorna i avsnitt 10
- Utse ämnesgranskare
- Bestäm GitHub-konto och avsändare

**Klart när:** uppdragsgivaren har godkänt omfattningen.

### Fas 1: Tekniskt genomstick

- Repo, filstruktur, MVP.css och publicering till GitHub Pages
- Enkel sida med tre testfrågor
- Skapa nyckel med kännetecken, tider och summering, och visa innehållet för chefen (F-02, F-12 till F-14, F-20, F-21, F-30, F-32, F-33)
- Kontroll i Chrome, Edge, Firefox och Safari

**Klart när:** en nyckel som skapats på den publicerade sidan i en webbläsare kan dekrypteras i en annan och visar rätt kännetecken, tider och resultat.

### Fas 2: Komplett provflöde

- Urval per område, slumpning och rättning (F-03 till F-07)
- Start, resultat, förklaringar och omprov (F-01, F-08 till F-11)
- Kopiering, valideringslänk och alla felmeddelanden (F-22 till F-24, F-31, F-34 till F-36)
- Tester för urval, gränsvärden, manipulerade nycklar och giltighetstid

**Klart när:** alla M-krav i SRS avsnitt 5 är uppfyllda med testfrågor.

### Fas 3: Frågebank

- Läs primärkällorna och kontrollera osäkerheterna i SRS avsnitt 11
- Skriv minst 60 frågor enligt fördelningen, med förklaring till varje felsvar och text om medarbetarens roll (Q-01, Q-07)
- Sakgranska, och låt jurist granska de juridiska frågorna
- Automatiskt test av format och antal (Q-05)

AI kan användas för att ta fram utkast, men varje fråga ska kontrolleras mot sin källa av en människa.

**Klart när:** alla frågor är granskade och testet av frågebanken går igenom.

### Fas 4: Kvalitetssäkring

- Tillgänglighet: tangentbord, skärmläsare, kontrast, 320 px och 200 % zoom
- Säkerhet: CSP, kod i fältet för kännetecken, trasiga och mycket långa nycklar
- Integritet: lagring och nätverksanrop, informationstext om GitHub
- Källänkar efter att Digitaliseringsmyndigheten bildats den 1 januari 2027

**Klart när:** acceptanstesten är godkända och inga allvarliga brister återstår.

### Fas 5: Pilot och utvärdering

- Låt deltagare och chefer pröva hela flödet
- Samla synpunkter utanför sidan, eftersom den inte har någon statistik
- Se över svåra eller otydliga frågor, gränsen för godkänt och giltighetstiden
- Sammanfatta resultatet och rekommendera nästa steg

**Klart när:** uppdragsgivaren kan besluta om att avsluta, förvalta eller bygga vidare.

### Fas 6: Möjlig fortsättning, utanför POC:n

| Behov | Lösning | Konsekvens |
|---|---|---|
| Nyckeln ska inte kunna förfalskas | Rättning och signering på en liten server. Den privata nyckeln finns bara där, och sidan validerar med den publika | Kräver drift, men ingen databas |
| Rätt person ska ha gjort provet | Inloggning via myndighetens identitetslösning | Personuppgiftsbehandling och avtal |
| Uppföljning och återkallande | Befintlig lärplattform | Tillstånd sparas i den plattformen |

Enbart signering hindrar inte att någon läser facit. Även frågeurval och rättning måste därför flyttas till servern.

## 4. Vägval

| Val | Motiv | Valdes bort |
|---|---|---|
| AES-256-GCM | Uppfyller kravet på kryptering, upptäcker ändringar, ger kort nyckel och finns inbyggt | Signatur: ingen säkerhetsvinst utan server |
| Självvalt kännetecken | Chefen förstår vem det är med så få personuppgifter som möjligt | Fullständigt namn, personnummer, e-postadress och AD-identitet |
| MVP.css i repot | Inga externa anrop, fast version | CDN |
| Frågor i JSON | Kan redigeras utan att koden ändras | Frågor i HTML eller JavaScript |
| Facit visas efter provet | Lärandet är viktigare, och facit är ändå läsbart | Dolt facit |

Byts krypteringsnyckeln blir alla tidigare utfärdade nycklar ogiltiga. Vid byte ska därför prefixet höjas till `AIK2` och den gamla nyckeln finnas kvar tills de äldre intygen har gått ut.

## 5. Risker

| Risk | Sannolikhet | Konsekvens | Åtgärd |
|---|---|---|---|
| Nyckeln uppfattas som ett säkert bevis | Medel | Medel | Kort text vid valideringen. Chefen kontrollerar kännetecknet före aktivering |
| Chefen förstår inte vem kännetecknet syftar på | Medel | Låg | Exempel i hjälptexten och bekräftelse före start. Deltagaren får göra om provet |
| Deltagaren skriver ändå in fullständigt namn eller användarnamn | Medel | Låg | Hjälptext. E-postadress och personnummer stoppas av sidan |
| Någon läser facit eller tillverkar en nyckel | Medel | Medel | Accepteras i POC:n. Fas 6 vid högre krav |
| Frågor blir fel när regler ändras | Hög | Hög | Källa och granskningsdatum på varje fråga, återkommande översyn |
| Granskningen av frågor drar ut på tiden | Hög | Medel | Utse granskare i fas 0, börja skriva parallellt med fas 1 |
| Sidan uppfattas som officiell certifiering | Medel | Medel | Märk sidan "POC" och ange avsändare |
| Deltagaren förlorar svar vid omladdning | Medel | Låg | Varning före stängning (F-11) |
| GitHub Pages passar inte organisationens krav | Medel | Medel | Bedöm i fas 0. Filerna kan flyttas till valfri webbserver |

## 6. Definition av klart

En ändring är klar när testerna går igenom, sidan fungerar med tangentbord, inga klasser eller beroenden har tillkommit utan motivering och berörda krav i SRS är uppdaterade.

## 7. Nästa steg

Besluta de öppna frågorna i SRS avsnitt 10. Inget av dem hindrar att fas 1 startar, men den som granskar frågorna juridiskt bör utses tidigt.
