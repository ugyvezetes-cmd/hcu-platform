# HCU Platform – Railway telepítési útmutató

Ez az útmutató lépésről-lépésre bemutatja, hogyan indítsd el a teljes HCU platformot (NestJS backend + Next.js frontend + PostgreSQL) a Railway.app platformon, hogy publikus URL-en tudd megosztani tesztelőkkel.

## 1. Előkészületek

1. Hozz létre egy ingyenes fiókot: https://railway.app
2. Telepítsd a Railway CLI-t (opcionális, de ajánlott):
   ```bash
   npm i -g @railway/cli
   railway login
   ```
3. Töltsd fel a projektet egy GitHub repo-ba (Railway közvetlenül onnan tud deployolni). A `hcu-platform` mappa legyen a repo gyökere.

## 2. Új Railway projekt

1. A Railway dashboardon: **New Project → Deploy from GitHub repo → hcu-platform**
2. Amikor megkérdezi, NE indíts automatikus deployt; először add hozzá a Postgres plugint.

## 3. PostgreSQL hozzáadása

1. A projekten belül: **+ New → Database → Add PostgreSQL**
2. Railway automatikusan beállítja a `DATABASE_URL` és `PG*` változókat.

## 4. Backend service beállítása

1. **+ New → GitHub Repo → hcu-platform**, majd a service beállításainál:
   - **Root directory**: `backend`
   - **Builder**: Dockerfile (automatikusan észleli a `backend/railway.json` alapján)
2. Environment változók (Settings → Variables):
   ```
   NODE_ENV=production
   PORT=3001
   DB_HOST=${{Postgres.PGHOST}}
   DB_PORT=${{Postgres.PGPORT}}
   DB_USERNAME=${{Postgres.PGUSER}}
   DB_PASSWORD=${{Postgres.PGPASSWORD}}
   DB_NAME=${{Postgres.PGDATABASE}}
   JWT_SECRET=valami-hosszu-random-string
   CORS_ORIGIN=https://<frontend-domain>.up.railway.app
   ```
3. Settings → Networking → **Generate Domain** – ezzel kapsz egy publikus URL-t, pl. `https://hcu-backend-production.up.railway.app`.

## 5. Frontend service beállítása

1. **+ New → GitHub Repo → hcu-platform** (ugyanaz a repo), beállítások:
   - **Root directory**: `frontend`
   - **Builder**: Dockerfile
2. Environment változók:
   ```
   NODE_ENV=production
   NEXT_PUBLIC_API_BASE_URL=https://<backend-domain>.up.railway.app
   ```
3. **Generate Domain** – megkapod a publikus frontend URL-t, amit megoszthatsz a tesztelőkkel.

## 6. Adatbázis migrációk

Az első deploy után futtasd a migrációkat:
```bash
railway run --service hcu-backend npm run migration:run
```
Vagy ideiglenesen engedélyezd a `synchronize: true`-t a `backend/src/app.module.ts`-ben a teszteléshez (fejlesztési környezetben oké, éles rendszerben NEM ajánlott).

## 7. Tanúsítvány letöltés funkció tesztelése

Az integráció már be van építve:

- **Backend:** `POST /certificates/:projectId/issue` – PDF tanúsítványt generál a megadott projekthez és streameli vissza. Forrás: `backend/src/certificates/`
- **Frontend:** a `Portal → Saját Projektek` oldalon minden projektkártyán megjelenik a **„Tanúsítvány letöltése"** gomb, ami közvetlenül letölti a PDF-et.

Tesztelés:
1. Jelentkezz be a portál felületen
2. Hozz létre egy projektet, majd menj a `Saját Projektek` oldalra
3. Kattints a **Tanúsítvány letöltése** gombra – a böngésző automatikusan letölti a `HCU-Certificate-<projectId>.pdf` fájlt

## 8. Megosztás a tesztelőkkel

Küldd el nekik a frontend Railway URL-jét (pl. `https://hcu-frontend-production.up.railway.app`). Nem kell semmit telepíteniük, böngészőből elérik.

## 9. Tipikus hibaelhárítás

- **CORS hiba a tanúsítvány letöltésekor** → állítsd be a `CORS_ORIGIN` env-et a backend service-en a frontend URL-jére, és ellenőrizd, hogy a `backend/src/main.ts`-ben `app.enableCors()` ki van-e egészítve az origin-nel.
- **404 a `/certificates/...` útvonalon** → ellenőrizd, hogy az `AppModule`-ban szerepel-e a `CertificatesModule` (már be van írva).
- **PDFKit hiányzik** → futtasd újra a buildet, a `backend/package.json`-ba már be lett írva a `pdfkit` és `@types/pdfkit` függőség.

---

A teljes deploy (Postgres + backend + frontend) általában 5-10 perc alatt lefut. A publikus URL-eket bármikor lecserélheted egyedi domainre a Railway beállításaiban.
