# AI-körkort (POC)

Statiskt kunskapsprov om AI för medarbetare på svenska myndigheter. Den som blir godkänd får en krypterad nyckel som chefen läser på samma sida. Ingen server, databas eller lagring.

**Sidan:** <https://mikael-gustavsson.github.io/ai-korkort/>

- [Kravspecifikation](docs/SRS.md)
- [Projektspecifikation](docs/projektspecifikation.md)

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

Fas 1 är klar, och uppföljningen efter provet från fas 2. Varje prov visar tre frågor (`QUIZ_SIZE` i `js/quiz.js`) som slumpas ur banken med fyra testfrågor. Testfrågorna är ännu inte sakgranskade (`"reviewed": null`).
