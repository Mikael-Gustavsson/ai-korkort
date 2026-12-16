# Kravspecifikation (SRS): AI-körkort för svenska myndigheter

Version 0.4, utkast 2026-12-16. Gäller POC. Genomförandet beskrivs i [projektspecifikation.md](projektspecifikation.md).

## 1. Syfte

Provet ska öka förståelsen för hur AI används och vilken roll medarbetaren själv har. Därför är uppföljningen efter provet lika viktig som resultatet.

En medarbetare på en svensk myndighet gör ett kunskapsprov om AI direkt i webbläsaren och får resultatet genast. Den som blir godkänd får en krypterad nyckel att lämna till sin chef. Chefen klistrar in nyckeln på samma sida. Den dekrypteras och visar deltagarens självvalda kännetecken, start- och sluttid och en summering av resultatet. Med det underlaget kan chefen aktivera ett konto åt deltagaren.

POC:n ska visa att flödet fungerar utan server, databas eller sparat tillstånd, och att frågorna är relevanta för myndigheter.

### Skyddsnivå: good enough

Nyckeln ska hindra vanliga användare från att fuska, till exempel genom att ändra resultatet eller lämna in en kollegas nyckel som sin egen. Den behöver inte stå emot en tekniskt kunnig person. Den nivån är vald medvetet för POC:n.

Sidan är helt statisk. Frågor, facit och krypteringsnyckel laddas därför ner till varje besökare, och en tekniskt kunnig person kan läsa facit eller tillverka en giltig nyckel. Det går inte att lösa med en annan algoritm så länge allt körs i webbläsaren.

| Nyckeln visar | Nyckeln visar inte |
|---|---|
| Att den har sidans format och inte har ändrats eller skrivits av fel | Att provet verkligen gjordes |
| Valt kännetecken, start- och sluttid och resultat | Att personen bakom kännetecknet gjorde provet |
| Om giltighetstiden har gått ut | Att inga hjälpmedel användes eller att datorns klocka gick rätt |

Nyckeln är ett underlag för chefens beslut att aktivera ett konto. Chefen känner deltagaren, förstår vem kännetecknet syftar på och vet själv vilket konto som hör till personen. Själva aktiveringen sker utanför sidan. Vägen till ett starkare intyg beskrivs i projektspecifikationen, fas 6.

## 2. Bakgrund

- **AI-kunnighet (artikel 4 i AI-förordningen).** Enligt [EU-kommissionens frågor och svar][kom] gäller kravet fortfarande efter ändringsförordning (EU) 2026/1744. Organisationer ska vidta åtgärder som stöder personalens AI-kunnighet, men behöver inte garantera en viss nivå hos varje individ. Provet kan vara *en* sådan åtgärd. Det är inget lagkrav och ger inte ensamt regelefterlevnad.
- **Nationella riktlinjer.** Digg och IMY har publicerat [18 riktlinjer inom sju områden][digg] för generativ AI i offentlig förvaltning. De är huvudkälla för frågebanken.
- **Digg byter namn.** Digg och PTS blir [Digitaliseringsmyndigheten][dm] den 1 januari 2027. Källänkar och myndighetsnamn måste kontrolleras efter årsskiftet.
- **Liknande erbjudanden.** Sökningen hittade flera kommersiella "AI-körkort", bland annat [YAAI][yaai], [Onlinekoll][ok] och [ITeGAMAX][ig] (godkänt vid 70 %). Ingen officiell eller statligt utfärdad variant hittades. Sidan får därför inte ge intryck av att vara en myndighetscertifiering.

## 3. Användare

| Roll | Behov |
|---|---|
| **Deltagare** | Göra provet utan konto, få besked direkt, förstå sina fel och få en nyckel att skicka vidare |
| **Chef** | Se vem som har klarat provet, när och hur bra, som underlag för att aktivera ett konto |
| **Frågeredaktör** | Lägga till och ändra frågor i en JSON-fil utan att röra koden |

## 4. Omfattning

**Ingår:** prov på svenska, slumpat urval ur frågebank, rättning, förklaringar, skapande och validering av nyckel, publicering på GitHub Pages.

**Ingår inte:** inloggning, identitetskontroll, statistik, register över godkända, återkallande av enskilda nycklar, automatisk kontoaktivering, kursmaterial, administrationsgränssnitt, PDF-diplom, andra språk, äldre webbläsare.

## 5. Funktionella krav

Prioritet: **M** = måste, **B** = bör.

### Prov

| ID | Prio | Krav |
|---|---|---|
| F-01 | M | Startsidan beskriver provets längd, gränsen för godkänt, att inget sparas och vad nyckeln bevisar. |
| F-02 | M | Deltagaren skriver ett självvalt kännetecken innan provet startar, högst 60 tecken. Det ska bara räcka för att chefen ska förstå vem det är, till exempel "micke på våning 2". Deltagaren bekräftar det före start och kan sedan inte ändra det. |
| F-13 | M | Hjälptexten vid fältet säger att deltagaren inte ska ange fullständigt namn, personnummer, e-postadress eller användarnamn/AD-identitet. |
| F-14 | M | Sidan stoppar kännetecken som innehåller `@` eller ser ut som ett personnummer eller samordningsnummer, och förklarar varför. Fullständiga namn och användarnamn går inte att känna igen säkert och hanteras med hjälptexten. |
| F-03 | M | Varje prov består av 20 frågor som slumpas ur frågebanken enligt fördelningen i avsnitt 6. |
| F-04 | M | Frågornas och svarsalternativens ordning slumpas med `crypto.getRandomValues`, utan snedfördelning. |
| F-05 | M | Varje fråga har fyra alternativ och exakt ett rätt svar. |
| F-06 | M | Alla frågor måste besvaras före inlämning. Saknade svar räknas upp och fokus flyttas till det första. Sidan gör kontrollen själv, eftersom Firefox inbyggda felruta kan svälja nästa klick. |
| F-07 | M | Gränsen för godkänt är 16 av 20 (80 %). Värdet är en konstant på ett ställe i koden. |
| F-08 | M | Resultatet visas direkt efter inlämning, med poäng och godkänt eller underkänt. |
| F-09 | M | Efter inlämning följs varje fel svar upp, oavsett om deltagaren är godkänd. Uppföljningen visar deltagarens svar, varför det inte håller, rätt svar, förklaring, "Din roll" och länk till källan. |
| F-15 | M | Frågor med rätt svar får samma förklaring i en utfällbar del. |
| F-16 | M | Den som inte blir godkänd ser hur många rätt som krävs och uppmanas att läsa igenom uppföljningen före ett nytt prov. |
| F-17 | M | Resultatsidan sammanfattar alltid medarbetarens roll: välja vad som lämnas ut, granska, kunna förklara och fråga vid osäkerhet. |
| F-10 | M | Deltagaren kan göra om provet obegränsat med ett nytt urval. |
| F-12 | M | Starttiden registreras när frågorna visas och sluttiden när ett komplett prov lämnas in. Datorns klocka används. |
| F-11 | B | Webbläsaren varnar innan ett påbörjat prov stängs, eftersom svaren då går förlorade. |

### Nyckel

| ID | Prio | Krav |
|---|---|---|
| F-20 | M | En nyckel skapas bara vid godkänt resultat. |
| F-21 | M | Nyckeln innehåller valt kännetecken, starttid, sluttid, antal rätt och antal frågor per område, frågebankens version och ett slumpat id. Svaren på enskilda frågor ingår inte. |
| F-22 | M | Nyckeln visas i ett skrivskyddat textfält med en knapp för att kopiera. Kopieringen bekräftas i text. |
| F-23 | M | Det framgår att den som har nyckeln kan läsa uppgifterna i den på sidan. |
| F-24 | B | Deltagaren kan kopiera en länk som öppnar valideringen med nyckeln ifylld. Nyckeln läggs efter `#` och skickas då inte till servern. |

### Validering

| ID | Prio | Krav |
|---|---|---|
| F-30 | M | Chefen klistrar in en nyckel på samma webbplats och får svar utan nätverksanrop. |
| F-31 | M | Blanksteg och radbrytningar från till exempel e-post tas bort före kontrollen. |
| F-32 | M | En giltig nyckel dekrypteras och visar kännetecken, starttid, sluttid, tidsåtgång, totalpoäng, resultat per område och sista giltighetsdag. Tider visas i svensk tid. |
| F-36 | M | Kännetecknet visas överst och ordagrant som deltagaren skrev det. |
| F-33 | M | Tre utfall skiljs åt: **giltig**, **utgången** och **ogiltig**. Utfallet anges i text, inte bara med färg. |
| F-34 | M | Giltighetstiden är 12 månader från sluttiden. |
| F-35 | M | Vid giltig nyckel uppmanas chefen att kontrollera att kännetecknet stämmer på den som lämnade nyckeln innan kontot aktiveras. Om chefen inte förstår vem det är får deltagaren göra om provet. |

## 6. Frågebank

POC:n har minst 60 frågor, tre gånger så många som ett prov använder. Vid ett omprov är då i genomsnitt en tredjedel av frågorna desamma. Med 120 frågor sjunker andelen till en sjättedel.

| Område | Per prov | Minst i banken |
|---|---:|---:|
| AI-grunder, felkällor och begränsningar | 3 | 9 |
| Ansvar, AI-policy och mänsklig kontroll | 3 | 9 |
| Dataskydd (GDPR) | 4 | 12 |
| Sekretess och informationssäkerhet | 4 | 12 |
| AI-förordningen | 2 | 6 |
| Offentlighet, arkiv och förvaltningsrätt | 2 | 6 |
| Upphovsrätt, etik, upphandling och arbetsrätt | 2 | 6 |
| **Summa** | **20** | **60** |

Området om offentlighet, arkiv och förvaltningsrätt är ett tillägg till Diggs och IMY:s områden, eftersom det är särskilt viktigt för myndigheter.

### Format

```json
{
  "version": 1,
  "questions": [
    {
      "id": "sek-001",
      "area": "sekretess",
      "text": "Du vill att en öppen AI-tjänst sammanfattar ett ärende med sekretessbelagda uppgifter. Myndigheten har inte godkänt tjänsten. Vad gör du?",
      "options": [
        { "text": "Avstår från att lägga in uppgifterna och använder ett godkänt arbetssätt" },
        { "text": "Lägger in texten men raderar chatten efteråt", "feedback": "Uppgifterna har redan lämnat myndigheten när du skickar texten." },
        { "text": "Lägger in texten om tjänsten kräver inloggning", "feedback": "Inloggning skyddar ditt konto, inte uppgifterna." },
        { "text": "Lägger in texten och ber tjänsten att inte spara den", "feedback": "En uppmaning i chatten är inget avtal." }
      ],
      "correct": 0,
      "explanation": "Uppgifterna kan röjas redan när de skickas till tjänsten. Att radera chatten i efterhand ändrar inte det.",
      "role": "Fundera på vad texten innehåller innan du klistrar in den. Fråga din chef om du är osäker.",
      "source": {
        "title": "Digg och IMY: Riktlinjer för generativ AI",
        "url": "https://www.digg.se/ai-for-offentlig-forvaltning/riktlinjer-for-generativ-ai"
      },
      "reviewed": "2026-12-16"
    }
  ]
}
```

### Krav

| ID | Prio | Krav |
|---|---|---|
| Q-01 | M | Varje fråga har unikt id, område, förklaring, en text om medarbetarens roll, källa och granskningsdatum. |
| Q-07 | M | Varje felsvar har en egen förklaring (`feedback`) som möter just det missförståndet. |
| Q-02 | M | Frågorna beskriver helst en vardagssituation på en myndighet, inte årtal eller paragrafnummer. |
| Q-03 | M | Juridiska frågor bygger på primärkälla och granskas av någon med juridisk kompetens före publicering. |
| Q-04 | M | Frågorna formuleras självständigt. Text kopieras inte från kurser eller riktlinjer. |
| Q-05 | M | Ett automatiskt test stoppar publicering om formatet är fel eller ett område har för få frågor. |
| Q-06 | B | Rätt svar ska inte kunna gissas på att det är längst eller mest försiktigt formulerat. |

## 7. Nyckelns format

```text
AIK1.<base64url( IV | krypterad nyttolast | autentiseringstagg )>
```

| Del | Innehåll |
|---|---|
| Prefix | `AIK1`, formatversion. Skyddas mot ändring som tilläggsdata (AAD). |
| IV | 12 slumpade byte, nya för varje nyckel |
| Nyttolast | Formatversion 1 byte, bankversion 2, starttid 4, sluttid 4 (sekunder sedan 1970-01-01 UTC), resultat per område 7 (antal rätt och antal frågor, 4 bitar vardera), slumpat id 4, kännetecken i UTF-8 |
| Tagg | 16 byte |

Algoritmen är AES-256-GCM i webbläsarens inbyggda Web Crypto API. Den både krypterar och upptäcker ändringar.

En provkörning i Node den 2026-12-16 gav 97 tecken för kännetecknet "micke på våning 2". Tider, resultat och kännetecken kunde läsas tillbaka. Alla försök att ändra en bit i någon enskild byte avvisades.

**Varför inte digital signatur?** En signatur (till exempel Ed25519) är starkare bara om den privata nyckeln är hemlig. Här skulle den ligga öppet i koden, och skyddet bli detsamma. Signatur blir rätt val om en server tillkommer.

## 8. Icke-funktionella krav

### Teknik

| ID | Prio | Krav |
|---|---|---|
| N-01 | M | Statisk HTML, CSS och JavaScript-moduler. Inget byggsteg, inga JavaScript-bibliotek och inga npm-beroenden. |
| N-02 | M | Semantisk HTML utan klasser. Undantag kräver en kommentar som motiverar dem. Attribut som `id`, `hidden` och `aria-*` är tillåtna. |
| N-03 | M | MVP.css 1.18 (MIT) ligger i repot och hämtas inte från CDN. Filen ändras inte. Egna justeringar görs i `site.css`. |
| N-04 | M | De två senaste stora versionerna av Chrome, Edge, Firefox och Safari stöds. Inga polyfills. |
| N-05 | M | JavaScript krävs. Utan det visas en förklaring i `<noscript>`. |
| N-06 | M | Sidan fungerar från 320 px bredd. |

### Integritet och säkerhet

| ID | Prio | Krav |
|---|---|---|
| N-10 | M | Inga cookies, `localStorage`, `sessionStorage`, IndexedDB eller service worker. |
| N-11 | M | Inga anrop till andra domäner. Kännetecken, svar och nyckel lämnar aldrig webbläsaren genom sidans kod. |
| N-12 | M | Content Security Policy sätts med `<meta>`, eftersom GitHub Pages inte tillåter egna HTTP-huvuden. Utgångspunkt: `default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'`. |
| N-15 | M | Sidan efterfrågar inte fullständigt namn, personnummer, e-postadress eller AD-identitet. Kännetecknet kan ändå vara en personuppgift, eftersom chefen ska kunna förstå vem det gäller. |
| N-13 | M | Kännetecken och nyckelinnehåll skrivs med `textContent`, aldrig `innerHTML`. En nyckel är opålitlig indata även när den går att dekryptera. |
| N-14 | M | Sidan informerar om att [GitHub loggar besökarens IP-adress][ghp]. "Ingen data sparas" får bara sägas om själva provet. |

### Tillgänglighet

Målet är WCAG 2.2 AA. Det täcker även WCAG 2.1 AA, som [EN 301 549 och DOS-lagen][wad] bygger på enligt de källor som hittades.

| ID | Prio | Krav |
|---|---|---|
| N-20 | M | Hela flödet fungerar med tangentbord och har synlig fokusmarkering. |
| N-21 | M | Varje fråga är en `<fieldset>` med `<legend>`. Resultat och fel meddelas skärmläsare. |
| N-22 | M | Kontrasten är minst 4,5:1 för text. MVP.css standardvärden klarar inte det, se nedan. |
| N-23 | M | Ett prov har ingen tidsgräns. |
| N-24 | M | Före skarp publicering av en myndighet finns en tillgänglighetsredogörelse. |

Utseendet följer [prao-its](https://github.com/Mikael-Gustavsson/prao-its), som använder Umeå universitets färger. Ingen logotyp används.

| Färg i MVP.css, mot vit bakgrund | Kontrast | Ersätts med | Kontrast |
|---|---:|---|---:|
| `--color-link` `#118bee` (även knappar) | 3,53:1 | `#006699` | 6,25:1 |
| `--color-text-secondary` `#999` | 2,85:1 | `#65718b` | 4,90:1 |

`#65718b` når bara 4,25:1 mot den krämfärgade sidbakgrunden och används därför bara på vitt.

MVP.css mörka läge är avstängt som standard och lämnas så i POC:n. Dess länkfärg når bara 4,11:1.

## 9. Acceptanstest

1. En deltagare med 16 rätt blir godkänd och får en nyckel. Med 15 rätt blir deltagaren underkänd och får ingen.
2. Nyckeln valideras i en annan webbläsare på en annan dator och visar rätt kännetecken, start- och sluttid, totalpoäng och resultat per område.
3. En nyckel med ett ändrat tecken visas som ogiltig. En nyckel äldre än 12 månader visas som utgången.
4. Kännetecknet `<img src=x onerror=alert(1)>` visas som vanlig text. En e-postadress eller ett personnummer som kännetecken stoppas före start.
5. Tusen slumpade prov har alla rätt fördelning mellan områdena och inga dubbletter.
6. Efter ett helt prov är webbläsarens lagring tom, och nätverksloggen visar bara anrop till den egna domänen.
7. Flödet kan genomföras med enbart tangentbord och med skärmläsare.

## 10. Frågor att besluta

Förslagen gäller tills någon beslutar annat.

| Fråga | Förslag | Behöver beslutas före |
|---|---|---|
| Vem granskar frågorna juridiskt? | Uppdragsgivaren utser | Fas 3 |
| Är 80 % och 12 månader rätt? | Ja, justeras efter pilot | Pilot |
| Vem är avsändare, och får organisationens namn och logotyp användas? | Märkt "POC", utan logotyp. Färgerna är Umeå universitets, vilket bör stämmas av om sidan riktas till andra myndigheter | Publicering |
| Får repot vara offentligt? | Ja. Facit syns ändå i webbläsaren | Publicering |

Om provet ska bli obligatoriskt eller resultaten registreras hos arbetsgivaren behöver dataskyddsombud, arkivansvarig och HR bedöma det. Då tillkommer behandling av personuppgifter utanför sidan, och eventuellt facklig samverkan.

## 11. Källor och osäkerheter

- [EU-kommissionen: AI-kunnighet, frågor och svar][kom]
- [EUR-Lex: förordning (EU) 2026/1744](https://eur-lex.europa.eu/eli/reg/2026/1744/oj). **Kunde inte öppnas vid researchen.** Den exakta lydelsen måste kontrolleras innan frågor om AI-förordningen skrivs.
- [Digg och IMY: Riktlinjer för generativ AI][digg]
- [Regeringen: Digg och PTS blir Digitaliseringsmyndigheten][dm]
- [SOU 2025:101, Anpassningar till AI-förordningen](https://www.riksdagen.se/sv/dokument-och-lagar/dokument/statens-offentliga-utredningar/anpassningar-till-ai-forordningen_hdb3101/html/). Ingen antagen svensk kompletteringslag hittades. Läget bör kontrolleras.
- [EU-kommissionen: webbtillgänglighet och standarder][wad]. Det gick inte att bekräfta om en nyare EN 301 549 har börjat gälla.
- [GitHub: What is GitHub Pages?][ghp] och [begränsningar](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)
- [GitHub-diskussion om HTTP-huvuden på Pages](https://github.com/orgs/community/discussions/54257)
- [MVP.css](https://github.com/andybrewer/mvp), version och licens kontrollerade mot npm
- [MDN: SubtleCrypto](https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto)

**Högriskreglernas datum:** Sekundärkällor, bland annat [AIACTO](https://www.aiacto.eu/en/blog/digital-omnibus-ai-act-report-2027), uppger att kraven för högrisksystem enligt bilaga III har flyttats till den 2 december 2027. Uppgiften är inte bekräftad mot lagtexten och ska inte användas i en fråga innan det är gjort.

[kom]: https://digital-strategy.ec.europa.eu/en/faqs/ai-literacy-questions-answers
[digg]: https://www.digg.se/ai-for-offentlig-forvaltning/riktlinjer-for-generativ-ai
[dm]: https://www.regeringen.se/pressmeddelanden/2026/05/digg-och-pts-blir-digitaliseringsmyndigheten/
[yaai]: https://yaai.se/
[ok]: https://onlinekoll.se/ai-korkortet-for-myndigheter/
[ig]: https://www.itegamax.se/it-utbildning/ai-korkort-a-vardag
[wad]: https://digital-strategy.ec.europa.eu/en/policies/web-accessibility-directive-standards-and-harmonisation
[ghp]: https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages
