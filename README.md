# PhoneCheck

Projekt bazowy (MVP) aplikacji webowej typu SaaS do weryfikacji telefonów przed zakupem z drugiej ręki: walidacji IMEI / numeru seryjnego, przeglądu blokad (SIM-lock, iCloud / Find My, MDM, Google FRP, Blacklist GSMA) oraz oceny ryzyka blokady ratalnej przez operatora.

> **Status projektu:** wersja bazowa z działającą logiką lokalną i warstwą adaptera `MockImeiProvider`. Nie łączy się jeszcze z płatnymi, zewnętrznymi bazami B2B (Apple GSX, GSMA Device Check) ani prywatnymi systemami bilingowymi operatorów.

---

## Co działa już teraz (bez kluczy API)

- **Walidacja IMEI i Serial Number (`src/lib/domain/imeiValidator.ts`):**
  - Sprawdzanie 15-cyfrowego IMEI algorytmem **Luhn** wraz z podpowiedzią brakującej/błędnej cyfry kontrolnej.
  - Wyciąganie 8-cyfrowego kodu **TAC** oraz rozpoznawanie alfanumerycznych numerów seryjnych (8–14 znaków).
- **Lokalny dekoder TAC (`src/lib/domain/tacDatabase.ts`):**
  - Rozpoznawanie popularnych modeli (Apple, Samsung, Google Pixel, Xiaomi) oraz organizacji nadawczej RBI (`BABT`, `CTIA`, `TAF`) po pierwszych 8 cyfrach IMEI.
- **Silnik ryzyka operatora i rat (`src/lib/domain/riskEngine.ts`):**
  - Wyliczanie wskaźnika ryzyka (`0–100`) i poziomu (`low`, `medium`, `high`, `critical`) z czytelnym wyjaśnieniem mechanizmu blokad ratalnych (*non-payment*).
  - Interaktywna lista kontrolna *„Na co uważać przed zakupem z drugiej ręki”*.
- **Darmowa weryfikacja u polskich operatorów (`src/lib/domain/carrierCheckers.ts`):**
  - Szybkie kopiowanie IMEI i bezpośrednie odnośniki do oficjalnych formularzy **Play**, **Orange**, **T-Mobile** i **Plus**.
- **System planów i symulator tierów (`src/lib/domain/subscriptionTier.ts`):**
  - **Free + Ads:** limit dzienny, dyskretny slot reklamowy, możliwość odblokowania +1 sprawdzenia po reklamie.
  - **Plus:** wyższy limit, brak reklam, pełne szczegóły blokad (iCloud/FMI, MDM, FRP).
  - **Premium:** tryb **Batch Check** (do 10 IMEI jednocześnie), eksport raportów do JSON i wydruk PDF.
  - Przełącznik planów w nagłówku pozwala przetestować wszystkie ograniczenia na żywo.

---

## Architektura projektu

```text
src/
├── app/
│   ├── api/check/          # POST /api/check (weryfikacja pojedyncza + limity planu)
│   ├── api/check/batch/    # POST /api/check/batch (weryfikacja grupowa dla Premium)
│   ├── globals.css         # Tailwind CSS v4 + style druku PDF
│   ├── layout.tsx          # Fonty Plus Jakarta Sans + JetBrains Mono
│   └── page.tsx            # Główny workspace z MotionConfig (reducedMotion)
├── components/             # Terminal IMEI, Dashboard raportu, Historia, Plany, AdSlot
└── lib/
    ├── domain/             # Czysta logika biznesowa (Luhn, TAC, RiskEngine, Tiers)
    └── providers/          # Interfejs ImeiProviderAdapter + MockImeiProvider
```

### Podpięcie prawdziwego API w przyszłości

Aby przełączyć aplikację z trybu Demo na zewnętrznego dostawcę danych (np. SickW, IMEI.info, GSMA), wystarczy:
1. Dodać nową klasę implementującą `ImeiProviderAdapter` w `src/lib/providers/`.
2. Zarejestrować ją w `src/lib/providers/providerRegistry.ts` na podstawie zmiennej środowiskowej (np. z `.env.local`).

---

## Stack technologiczny

- **Framework:** Next.js 16 (App Router, TypeScript)
- **Styl i animacje:** Tailwind CSS v4, Framer Motion, Lucide Icons
- **Testy:** Vitest (`src/lib/domain/__tests__/`)

## Uruchomienie lokalne

```bash
npm install
npm run dev
```

Aplikacja uruchomi się pod adresem `http://localhost:3000`.

### Przydatne komendy

```bash
npm test       # Uruchomienie testów jednostkowych (Vitest)
npm run lint   # Sprawdzenie kodu (ESLint)
npm run build  # Build produkcyjny (Next.js + TypeScript)
```
