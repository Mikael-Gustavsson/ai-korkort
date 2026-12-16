# AI-körkort (POC)

Statiskt kunskapsprov om AI för medarbetare på svenska myndigheter. Den som blir godkänd får en krypterad nyckel som chefen läser på samma sida. Ingen server, databas eller lagring.

**Sidan:** <https://mikael-gustavsson.github.io/ai-korkort/>

- [Kravspecifikation](docs/SRS.md)
- [Projektspecifikation](docs/projektspecifikation.md)

## Arkitektur

[![Arkitekturen i dag och efter POC:n. I dag rättas provet och skapas den krypterade nyckeln i medarbetarens webbläsare, och chefens webbläsare dekrypterar den. Efter POC:n är planen att en provtjänst rättar och signerar.](docs/arkitektur.svg)](docs/arkitektur.svg)

I dag körs allt i webbläsaren. Därför kan en tekniskt kunnig person läsa facit eller tillverka en nyckel, vilket är ett medvetet val i POC:n. Den nedre delen av bilden visar vad som är planerat men inte byggt, se [fas 6](docs/projektspecifikation.md#fas-6-möjlig-fortsättning-utanför-pocn).

## Köra lokalt

Sidan behöver en webbserver, eftersom moduler inte laddas från `file://`.

```sh
python -m http.server 8000
```

Öppna sedan <http://localhost:8000>.

## Testa

```sh
node --test
```

Kräver Node 22 eller senare. Inga paket behöver installeras.

## Publicera

Varje push till `main` testas och publiceras automatiskt med GitHub Actions.

## Status

Fas 1 är klar, och uppföljningen efter provet från fas 2. Varje prov visar fem frågor (`QUIZ_SIZE` i `js/quiz.js`) som slumpas ur banken med tolv testfrågor, och fyra rätt ger godkänt. Frågorna nämner inga produkter, eftersom myndigheter kan använda olika verktyg. De är ännu inte sakgranskade (`"reviewed": null`).
