# AI-körkort (POC)

Statiskt kunskapsprov om AI för medarbetare på svenska myndigheter. Den som blir godkänd får en krypterad nyckel som chefen läser på samma sida. Ingen server, databas eller lagring.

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

Välj **GitHub Actions** som källa under Settings → Pages i repot. Varje push till `main` testas och publiceras sedan.

## Status

Fas 1 är klar, och uppföljningen efter provet från fas 2. De tre testfrågorna är ännu inte sakgranskade (`"reviewed": null`).
