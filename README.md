# Playwright Automation Challenge

Comprehensive end-to-end test suite for the FashionHub sample store, built on Playwright + TypeScript with first-class support for multi-environment execution, Dockerized workflows, and reproducible local fixtures.

---

## 1. Requirements

- Node.js **>= 18.19** (ESM-compatible)
- npm (ships with Node)
- Docker Desktop (optional, for containerized runs)

Install dependencies and Playwright browsers:

```bash
npm install
npm run setup
```

---

## 2. Project Layout

```
.
├─ src/
│  ├─ config/                # environment & base URL mapping
│  ├─ pages/                 # Page objects (e.g., LoginPage)
│  └─ utils/                 # shared helpers (env resolver, console utilities…)
├─ static/                   # local copy of FashionHub served in Docker/local runs
│  └─ fashionhub/            # HTML pages + intentional console error on about.html
├─ tests/
│  ├─ e2e/                   # feature suites
├─ scripts/                  # support scripts (local static server)
├─ docker-entrypoint.sh      # boots static site then runs tests
├─ playwright.config.ts
├─ tsconfig.json
└─ package.json
```

Key E2E specs:

| File                                   | Purpose |
| -------------------------------------- | ------- |
| `tests/e2e/console-logs.spec.ts`       | Ensures each primary nav route logs errors/warnings to terminal |
| `tests/e2e/status-codes.spec.ts`       | Verifies major FashionHub routes return 2xx/3xx responses |
| `tests/e2e/login.spec.ts`              | Validates login flow using page object + logout assertion |
| `tests/e2e/github-pr-export.spec.ts`   | Scrapes GitHub PR list and exports CSV to `test-results/artifacts/` |

---

## 3. Configuration & Environments

Configuration is resolved by `src/utils/env.ts` with the following precedence:

1. Explicit CLI/env overrides (`BASE_URL`, `USER_EMAIL`, …)
2. `ENV_NAME` mapping from `src/config/environments.json`
3. `src/config/local.json` overrides
4. `src/config/default.json` fallback

### Common variables

| Variable        | Description                                           |
| --------------- | ----------------------------------------------------- |
| `ENV_NAME`      | One of `local`, `staging`, `production` (per config)  |
| `BASE_URL`      | Hard override for base URL (trumps ENV_NAME)         |
| `BROWSERS`      | CSV list of browsers (`chromium,firefox,webkit`)     |

`src/config/environments.json`:

```json
{
  "local": "http://localhost:4000/fashionhub/",
  "staging": "https://staging-env/fashionhub/",
  "production": "https://pocketaces2.github.io/fashionhub/"
}
```

---

## 4. Running Tests Locally

### Standard Playwright commands

```bash
npm test                      # run full matrix from config
ENV_NAME=staging npm test     # target staging base URL
BASE_URL=https://example.com npm test
BROWSERS=chromium npm test    # restrict browsers
npm run test:headed           # headed mode
npm run test:ui               # UI explorer
npm run test:debug            # inspector/debug
```

### Deterministic order

`run-ordered-tests.sh` executes specs sequentially using `tests/e2e/test-order.list`:

```bash
ENV_NAME=local ./run-ordered-tests.sh
```

---

## 5. Docker Workflows

### Build once

```bash
docker compose build
```

The container entrypoint:
1. Starts the static server (`scripts/start-local-server.mjs`)
2. Waits until `http://localhost:4000/fashionhub/` responds
3. Runs `npm run test`

### Run suites

```bash
# Local fixtures served from container
docker compose run --rm tests-local

# Hit external staging/production URLs
docker compose run --rm tests-staging
docker compose run --rm tests-production
```

Override base URL/browsers as needed:

```bash
docker compose run --rm \
  -e BASE_URL=http://host.docker.internal:4000/fashionhub/ \
  -e BROWSERS=chromium \
  tests-local
```

---

## 6. Artifacts & Reports

- HTML report: `html-report/` (generated on demand)
- Traces / screenshots / videos: `test-results/`
- PR export CSVs: `test-results/artifacts/prs.csv`
- Auth storage state (when enabled): `storage/auth.json`

Open the last HTML report:

```bash
npx playwright show-report html-report
```

Inspect a trace:

```bash
npx playwright show-trace test-results/**/trace.zip
```

---



## 7. CI Integration Examples

### GitHub Actions

```yaml
name: Playwright E2E
on:
  push:
    branches: [main]
  pull_request:

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: 20

      - run: npm ci
      - run: npm run setup

      - env:
          ENV_NAME: production
          BROWSERS: chromium
        run: npm test

      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: html-report
          path: html-report
```


## 8. Git Hygiene

The accompanying `.gitignore` excludes dependencies, environment files, generated reports, CSV artifacts, and editor clutter. To commit the project:

---

## Troubleshooting Tips

- **`net::ERR_CONNECTION_REFUSED` inside Docker**: Ensure either the container-hosted static server is running (`tests-local` service) or override `BASE_URL` to reachable host/remote addresses.
- **ESM import errors**: Confirm Node 18.19+, and that `npm run setup` was executed to install browsers.
- **Console test failing intentionally**: Visit `about.html`—the script logs `This is an intentional error message!` to validate the reporting path.

Happy testing!!!
