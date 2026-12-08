# Playwright Automation Project

This repository contains an end-to-end browser automation suite for the Prokraya procurement application. It uses Playwright Test with JavaScript and organizes browser interactions through page objects.

The suite covers:

- Login and authentication validation
- Auctions
- Purchase requisitions and line items
- PR approval and rejection workflows
- RFQ, RFP, Tender, and direct bid creation
- Supplier bid responses and delivery notes
- Contract creation, review, approval, publication, and supplier acceptance
- Purchase order creation and approval
- End-to-end procurement journeys

## Technology Stack

- Node.js and npm
- Playwright Test
- JavaScript
- Faker for generated test data
- dotenv for environment configuration
- Google Generative AI package (present for optional AI-related experiments)
- Allure Playwright reporter
- GitHub Actions and Jenkins for CI/CD

## Prerequisites

Install the following before running the project:

- Node.js LTS
- npm
- A supported environment for Playwright browser downloads
- Access to the configured QA application
- Valid test credentials for the required user roles

Check versions with:

```bash
node --version
npm --version
```

## Installation

From the repository root, install dependencies:

```bash
npm install
```

Install the Chromium browser used by the configured Playwright project:

```bash
npx playwright install chromium
```

On Linux CI runners, browser dependencies can also be installed with:

```bash
npx playwright install --with-deps
```

## Configuration

### Credentials

Role-based credentials are stored in `fixtures/credentials.json`. The login page helper reads this file and supports:

- `requestor`
- `approver`
- `buyer`
- `supplier`
- `reviewer`
- `user`

Update `fixtures/credentials.json` with local, authorized QA credentials before execution. Do not commit real passwords or personal credentials.

The main QA URL is configured by `loginUrl` in the same file.

### Test Data

Business test data is maintained in `testdata.json`, including:

- Auction data
- Purchase requisition details
- Bid, supplier, evaluation, and terms data
- Contract and clause data
- Purchase order data
- Delivery note data

Some tests update `testdata.json` automatically with generated PR, bid, contract, or purchase order numbers. Preserve a clean copy of this file when running suites that depend on predetermined numbers.

### Authentication Sessions

`utils/auth.session.js` provides role-based browser authentication:

- Reuses saved browser storage state from `playwright/.auth/`
- Logs in again when a saved session is missing or invalid
- Saves the refreshed session for subsequent test runs
- Supports approver selection through `approverIndex`

The `.auth` directory and session files are ignored by Git.

## Project Structure

```text
.
|-- fixtures/
|   `-- credentials.json          # QA URL and role-based credentials
|-- pages/
|   |-- Login/                    # Login and logout page object
|   |-- Approvals/                # PR and purchase order approvals
|   |-- Bids/                     # Direct bid creation page objects
|   |-- PR_BID/                   # RFQ, RFP, Tender, and contract flows
|   |-- PurchaseRequisition/      # PR header, lines, chat, and submission
|   |-- PR_PO/                    # Purchase order creation
|   |-- Contract_PO/              # Contract-to-PO flow
|   |-- contractReview/           # Contract review and publication
|   |-- Supplier/                 # Delivery notes and supplier interactions
|   `-- SupplierSideResponse/     # Supplier bid responses
|-- tests/
|   |-- Login/
|   |-- ApprovalFlow/
|   |-- CreateBids/
|   |-- BidResponse/
|   |-- Contracts/
|   |-- PurchaseRequisition/
|   |-- PurchaseOrder/
|   |-- Supplier_chat/
|   |-- EndtoEndFlow/
|   `-- auctions.spec.js
|-- utils/
|   |-- auth.session.js           # Session reuse and role authentication
|   |-- assertions.js             # Shared Playwright assertions
|   |-- dataGenerator.js          # Faker-based dynamic data
|   |-- JsonWriter.js             # Writes generated IDs and test results
|   `-- TestDataGenerator1.js
|-- reporter/
|   `-- MetricReporter.js         # Pass, flaky, and retry metrics
|-- testdata.json                 # Shared business test data
|-- playwright.config.js          # Browser, timeout, retries, and reporter config
|-- package.json
|-- Jenkinsfile
`-- .github/workflows/playwright.yml
```

## Playwright Configuration

The main configuration is in `playwright.config.js`:

- Test directory starts at the repository root
- Fully parallel execution is disabled
- One worker is used
- Default timeout is 60 seconds
- One retry is configured
- Browser action timeout is 10 seconds
- Navigation timeout is 30 seconds
- Chromium Desktop Chrome is the active browser project
- Firefox and WebKit projects are available as commented examples
- Traces are collected on the first retry
- Screenshots are captured on failure
- Videos are captured for retry-with-video scenarios
- HTML and Allure reporters are enabled

The custom `MetricReporter` is implemented but currently commented out in the reporter list.

## Running Tests

Run the complete discovered test suite:

```bash
npm test
```

Run in headed mode:

```bash
npm run test:headed
```

Run the Playwright debugger:

```bash
npm run test:debug
```

Run a specific suite or file:

```bash
npx playwright test tests/Login/login.spec.js
npx playwright test tests/PurchaseRequisition
npx playwright test tests/ApprovalFlow/approval.spec.js
```

Run smoke tests:

```bash
npx playwright test --grep @smoke
```

Run tests in a browser project:

```bash
npx playwright test --project=chromium
```

Use `--headed` for visual debugging or `--debug` for Playwright's step-by-step debugger.

## Test Reports

Open the Playwright HTML report:

```bash
npm run test:report
```

The HTML report is generated in `playwright-report/`. Screenshots and other failure artifacts are stored in `test-results/`.

Raw Allure data is generated in `allure-results/`. To generate and open an Allure report when Allure command-line tooling is available:

```bash
npx allure generate allure-results --clean -o allure-report
npx allure open allure-report
```

The custom metric reporter prints pass rate, flaky rate, and retry success rate, and can write values to `allure-results/environment.properties` when enabled.

## CI/CD

### GitHub Actions

`.github/workflows/playwright.yml` runs on pushes and pull requests targeting the `Dev` branch:

1. Checks out the repository
2. Sets up Node.js LTS
3. Runs `npm ci`
4. Installs Playwright browser dependencies
5. Runs `npx playwright test --grep @smoke`
6. Uploads `playwright-report/` for 30 days

### Jenkins

`Jenkinsfile` provides a Windows-compatible pipeline:

1. Runs `npm install`
2. Installs Playwright browsers
3. Runs smoke tests
4. Archives `playwright-report/**`
5. Publishes Allure results from `allure-results`

## Test Data and Execution Dependencies

Several workflows are sequential and rely on IDs created by earlier tests. The suite includes shared JSON updates for PR numbers, bid numbers, contract numbers, and PO numbers. Run the relevant creation flow before dependent approval, supplier, contract, or PO test files.

The suite uses real application state, so successful execution requires:

- QA environment availability
- Valid accounts for each required role
- Required master data, such as suppliers, entities, buyers, budgets, products, and users
- Sufficient application permissions
- Sequential data setup where dependent IDs are needed

Some AI Chat test files are commented and not part of active test execution unless uncommented and configured. The `.env` file may hold `GEMINI_API_KEY` for that optional work.

## Troubleshooting

**Browser binary is missing**

```bash
npx playwright install chromium
```

**Linux reports missing browser libraries**

```bash
npx playwright install --with-deps chromium
```

**Login fails**

- Verify `fixtures/credentials.json`
- Confirm that the account can access the configured QA URL
- Delete stale files from `playwright/.auth/` to force fresh login
- Check whether the application has redirected away from `/app/dashboard`

**Test data or dependent IDs are stale**

- Re-run the preceding creation test
- Review `testdata.json` for generated PR, bid, contract, or PO values
- Confirm that the application test data still exists

**Timeout or selector issues**

- Run the failing file in headed or debug mode
- Inspect screenshots and Playwright traces under `test-results/`
- Open the HTML report with `npm run test:report`

**Clean generated reports and results**

Remove only generated output directories using PowerShell:

```powershell
Remove-Item -Recurse -Force test-results, playwright-report, allure-results, allure-report -ErrorAction SilentlyContinue
```
