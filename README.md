# Automation Challenge — Playwright + TypeScript

Production-quality starter focused on **maintainability, evolutions, and scalability**. 
It supports **config via CLI env or config files**, chooses the **preferred source (CLI)** and falls back automatically.

## Tech
- Node.js **>= 18.19** (matches Playwright ESM requirement)
- TypeScript
- @playwright/test 1.48.x

## Structure
```text
.
├─ src/
│  ├─ config/
│  │  ├─ default.json        # checked-in defaults
│  │  └─ local.json          # developer overrides (example provided)
│  ├─ pages/                 # Page Objects
│  └─ utils/
│     └─ env.ts              # config resolver: CLI env > config file > defaults
├─ tests/
│  └─ e2e/
│     └─ smoke.spec.ts
├─ playwright.config.ts
├─ tsconfig.json
├─ package.json
└─ README.md
```

## Install
```bash
# Use Node 18.19+ (suggested: nvm use 18)
npm i
npm run setup
```

## How config resolution works
**Primary (preferred):** CLI environment variables  
**Fallback:** `src/config/local.json` → `src/config/default.json`

Supported env vars:
- `BASE_URL` — base URL of AUT (e.g., https://playwright.dev/)
- `USER_EMAIL`, `USER_PASSWORD` — credentials if needed
- `TIMEOUT` — global timeout in ms (e.g., 45000)
- `BROWSERS` — comma list: `chromium,firefox,webkit`

The selected source is attached as an annotation in each test run (`config-source`).

## Run tests
```bash
# Default (Chromium/Firefox/WebKit, baseUrl from config files)
npm test

# Headed
npm run test:headed

# Only Chromium, custom baseUrl using CLI env (preferred source)
BASE_URL=https://playwright.dev/ BROWSERS=chromium npm test

# Debug (opens Inspector)
npm run test:debug

# UI Mode
npm run test:ui
```

## Build (because TypeScript)
```bash
npm run build
```

## CI example (GitHub Actions)
```yaml
name: e2e
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20 }
      - run: npm ci
      - run: npm run setup
      - run: BASE_URL=https://playwright.dev/ BROWSERS=chromium npm test
      - uses: actions/upload-artifact@v4
        with:
          name: html-report
          path: html-report
```

## Page Object example
See `src/pages/HomePage.ts`. Add domain-specific methods here.

## Reporting & Artifacts
- HTML report in `./html-report`
- Traces/videos/screenshots in `./test-results` (trace on first retry)

## Notes
- M1/M2 Macs: Playwright handles native deps via `npm run setup`.
- If you hit ESM/Node errors, ensure **Node >= 18.19**.
- Keep secrets out of Git — pass via CI env.
```

---
## Multi-environment support
`src/config/environments.json` defines friendly names → base URLs:
- local → http://localhost:4000/fashionhub/
- staging → https://staging-env/fashionhub/
- production → https://pocketaces2.github.io/fashionhub/

**Precedence** for baseUrl: `BASE_URL` (explicit override) **>** `ENV_NAME` mapping **>** config files **>** default.
```bash
# Run against production in all browsers
ENV_NAME=production npm test

# Force a custom URL (overrides ENV_NAME)
BASE_URL=http://localhost:4000/fashionhub/ npm test

# Select browsers
BROWSERS=chromium,firefox npm test
```

## Handy scripts
```bash
npm run test:env:local
npm run test:env:staging
npm run test:env:prod
```

## Docker
```bash
npm run docker:build
docker run --rm -e ENV_NAME=production -e BROWSERS=chromium pw-challenge
# or with compose
docker compose up --build
```

## Jenkins (Declarative Pipeline)
A `Jenkinsfile` is included with a **matrix** over envs and browsers.

## GitHub Actions
`.github/workflows/e2e-matrix.yml` runs a matrix across envs and browsers and uploads the HTML report.

## Secrets & Auth (no hardcoding)
- Use **environment variables** for credentials (preferred) and `dotenv` locally.
- Never commit secrets. A `.env.example` is provided; copy to `.env.local` and fill.

### Local
```bash
cp .env.example .env.local
# edit .env.local with USER_EMAIL / USER_PASSWORD and AUTH_LOGIN_URL etc.
npm run auth:setup:local     # generates storage/auth.json
npm run test:local           # runs tests with dotenv
```

### CI (GitHub Actions)
```yaml
- name: Run Playwright with secrets
  env:
    USER_EMAIL: ${{ secrets.E2E_USER_EMAIL }}
    USER_PASSWORD: ${{ secrets.E2E_USER_PASSWORD }}
    AUTH_ENABLED: 'true'
    AUTH_LOGIN_URL: 'https://your-app.example.com/login'
  run: |
    npm run auth:setup
    ENV_NAME=production BROWSERS=chromium npm test
```

### How it works
- `tests/setup/auth.setup.ts` performs a login when `AUTH_ENABLED=true` and writes a storage state to `storage/auth.json` (path customizable via `STORAGE_STATE`).
- `src/fixtures/auth.ts` uses that storage state automatically when present, so tests can start already authenticated.

### Guardrails
- If `AUTH_ENABLED=true` but required env vars are missing, the setup test fails fast with a clear error.
- For custom forms, override `AUTH_EMAIL_SELECTOR`, `AUTH_PASSWORD_SELECTOR`, and `AUTH_SUBMIT_SELECTOR`.
