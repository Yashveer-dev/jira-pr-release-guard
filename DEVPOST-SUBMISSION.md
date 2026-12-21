# Codegeist 2026 — Complete Devpost Submission Package
**Hackathon:** [Codegeist 2026: Build with context. Ship with confidence.](https://codegeist2026.devpost.com/) (`$120,000` Prize Pool · Deadline: **Dec 22, 2026 @ 12:00 PM PST**)  
**App Name:** **PR Staleness & Release Readiness Guard**  
**Forge App ARI:** `ari:cloud:ecosystem::app/2f990dd4-dfa4-4188-a37e-29d93ab6d28e`  
**Entrant / Vendor:** Yashveer Shukla · ODIN Systems (`desk@odinsystems.in` · `https://studio.odinsystems.in`)

---

## 1. Quick Copy-Paste Fields (Top of Devpost Form)

### Project Name *(38 / 60 chars)*
```text
PR Staleness & Release Readiness Guard
```

### Elevator Pitch / Tagline *(191 / 200 chars)*
```text
Native Atlassian Forge Jira panel auditing linked GitHub PRs in real time for merge conflicts, 48h+ staleness, draft blockers & diff blast radius—giving teams context to ship with confidence.
```

### Primary Category
- [x] **`Apps for Software Teams`**  
  *(Do not select Business Teams or Specialized Industries — this app is purpose-built for software engineering release readiness inside Jira Cloud.)*

### Bonus Prizes to Select
- [x] **`Best Marketplace published app`** ($1,500 × 6 winners — eligible because `PR Staleness & Release Readiness Guard` has `licensing: enabled: true`, is deployed to Forge Production `ari:cloud:ecosystem::app/2f990dd4-dfa4-4188-a37e-29d93ab6d28e`, and has been submitted for listing on the Atlassian Marketplace).
- [ ] *Leave Rovo Agents, Atlassian MCP, and Teamwork Graph unchecked for `v1.0.0` so every selected prize matches 100% of the deployed `manifest.yml` modules (`jira:issuePanel` + `function` + `@forge/kvs` + `licensing`).*

### Built With (Tags)
```text
atlassian-forge, jira-cloud, forge-ui-kit, react, nodejs, forge-kvs, github-api, atlassian-marketplace, javascript
```

### Project Links / Public Documentation & Privacy URLs
- **Official Documentation:** `https://github.com/Yashveer-dev/odin-apify-mcp-toolkit/blob/main/docs/jira-pr-release-guard.md`
- **Vendor Portal & Privacy Policy:** `https://studio.odinsystems.in` · `https://studio.odinsystems.in/privacy`
- **Forge Developer Console Distribution Link (to copy your live Installation Sharing URL):**  
  `https://developer.atlassian.com/console/myapps/2f990dd4-dfa4-4188-a37e-29d93ab6d28e/distribution`

---

## 2. "How Does Your Project Meet the Main Technology Requirement?" *(Required Devpost Field)*

```text
PR Staleness & Release Readiness Guard is built 100% natively on Atlassian Forge (nodejs22.x serverless runtime) and extends Jira Cloud (and Jira Service Management Cloud) using Forge Native UI Kit (@forge/react v10.8.0).

Specifically, our Forge implementation uses:
1. `jira:issuePanel` (`pr-release-readiness-panel` with `render: native`): Renders an interactive Release Readiness panel directly inside Jira Cloud issues using native Atlassian Design System UI Kit components (`Heading`, `Lozenge`, `Badge`, `Box`, `Button`, `Textfield`, `Spinner`, `SectionMessage`, `Stack`, `Inline`, `Link`) with zero Custom UI iframe bloat.
2. `function` (`resolver` via `@forge/resolver` & `@forge/bridge`): Connects the native React frontend (`invoke('getReleaseGuardStatus')` and `invoke('saveGithubToken')`) to our serverless Node.js 22 Forge backend.
3. `@forge/api` (`api.asApp().requestJira` + `route` template literal): Queries Jira Cloud REST API v3 (`/rest/api/3/issue/${issueKey}?fields=summary,description,comment`) under least-privilege `read:jira-work` scope to parse Atlassian Document Format (ADF) issue descriptions and full comment threads for linked GitHub Pull Request URLs.
4. `@forge/kvs` Encrypted Secret Storage (`kvs.getSecret`, `kvs.setSecret`, `kvs.deleteSecret` under `storage:app` scope): Provides a tenant-isolated encrypted vault inside Atlassian Cloud for optional fine-grained read-only GitHub Personal Access Tokens, enabling private repository PR audits with zero external backend servers.
5. Forge External Backend Fetch & Marketplace Licensing (`api.github.com` egress + `licensing: enabled: true`): Audits live GitHub Pull Request merge conflicts, >=48h staleness, draft flags, and diff blast radius while natively enforcing Atlassian Marketplace license/trial state (`req.context.license.isActive`).
```

---

## 3. Bonus Prize Write-Up — `Best Marketplace published app` *(Paste in Bonus Prize Field)*

```text
PR Staleness & Release Readiness Guard (Forge App ARI: `ari:cloud:ecosystem::app/2f990dd4-dfa4-4188-a37e-29d93ab6d28e`) is production-deployed on Atlassian Forge (`forge deploy -e production` on `nodejs22.x` with `forge lint` passing with 0 errors/warnings), configured with native Atlassian Marketplace Standard Licensing (`licensing: enabled: true` — free up to 10 users, $1.50/user/month for 11+ seats with a 30-day free trial), complete with published documentation, privacy policy, and 24-hour weekday SLA support (`desk@odinsystems.in`), and submitted for listing on the Atlassian Marketplace.

- Forge App ARI: ari:cloud:ecosystem::app/2f990dd4-dfa4-4188-a37e-29d93ab6d28e
- Atlassian Marketplace Listing / Review Ticket Link: [PASTE YOUR MARKETPLACE REVIEW TICKET URL (e.g. https://ecosystem.atlassian.net/servicedesk/customer/portal/9/AMKT-XXXXX) OR LIVE MARKETPLACE LISTING URL HERE]
- Public App Documentation: https://github.com/Yashveer-dev/odin-apify-mcp-toolkit/blob/main/docs/jira-pr-release-guard.md
- Privacy Policy & Support Portal: https://studio.odinsystems.in/privacy
```

---

## 4. Full Project Story / Markdown Description *(Paste into Main "About the Project" Editor)*

```markdown
## Inspiration

In modern software engineering teams, **release decisions happen in Jira, while code reality lives across scattered GitHub Pull Requests**.

During release cuts and sprint sign-offs, engineering leads and release managers routinely open a Jira issue that *looks* ready to transition to **Done**—only to discover after cutting a release candidate that:
- One microservice Pull Request linked three days ago in an issue comment silently developed a **merge conflict** (`mergeable_state: "dirty"`) after another branch landed on `main`.
- A critical webhook fix PR has been **sitting open and stale for 64+ hours** waiting on an overlooked review.
- A compliance or migration PR pasted in the ticket description is still an unmerged **Draft PR** (`draft: true`), or points to a private repository whose status nobody on the release call verified.

Clicking through five or six raw GitHub links per Jira ticket across dozens of release issues wastes engineering focus and lets broken assumptions slip into production. Inspired by Codegeist 2026's theme—**"Build with context. Ship with confidence."**—we built **PR Staleness & Release Readiness Guard**: a zero-server, native Atlassian Forge issue panel that brings live GitHub Pull Request release health directly into the Jira Cloud issue view.

---

## What It Does

**PR Staleness & Release Readiness Guard** adds a native **Release Readiness** panel (`jira:issuePanel`) inside every Jira Cloud issue. Without requiring webhooks, OAuth admin ceremonies, or manual link forms, it turns raw GitHub PR links into an actionable release gate:

1. **Zero-Config Multi-PR Discovery Across Jira Context:**
   - Automatically scans both the Jira issue **Description** and the entire **Comments** thread (Atlassian Document Format JSON) via the Jira Cloud REST v3 API (`read:jira-work`) and deduplicates up to **8 unique GitHub Pull Request URLs** (`https://github.com/<owner>/<repo>/pull/<number>`) across multiple repositories.
2. **Instant Release Gate Verdict (`READY TO RELEASE` vs `N BLOCKING PR(S)`):**
   - Aggregates every linked PR into one unmistakable top-level status lozenge:
     - **`READY TO RELEASE`** *(bold green)* — Every linked Pull Request is verified **`MERGED`**.
     - **`N BLOCKING PR(S)`** *(bold red)* — One or more linked Pull Requests have unresolved blockers.
     - **`NO LINKED PRS`** *(neutral)* — Prompts engineers to paste any GitHub PR URL into the description or comments.
3. **Granular Per-PR Risk Classification & Diff Blast Radius:**
   - **`MERGE CONFLICT`** — Detects `mergeable === false` or `mergeable_state === "dirty"` before anyone prematurely closes the Jira ticket.
   - **`STALE (48h+)`** — Flags open Pull Requests with no updates for **48 hours or more** (displaying exact elapsed hours, e.g., `STALE (64h)`).
   - **`DRAFT`** — Highlights unmerged draft PRs (`draft === true`) still holding back delivery.
   - **`OPEN` / `MERGED` / `UNREACHABLE`** — Shows exact lifecycle state alongside `@author`, **diff blast radius** (`14 files (+418 / -92)`), and relative freshness (`Updated 3h ago`).
4. **Tenant-Isolated Encrypted Private Repo Vault (`@forge/kvs`):**
   - Public GitHub repositories work out of the box with **zero configuration**.
   - For private enterprise repositories, clicking **Connect Private Repo** opens an inline UI Kit vault that saves a fine-grained, read-only GitHub Personal Access Token (`github_pat_...`) directly inside Atlassian Forge's encrypted Key-Value Secret Storage (`kvs.setSecret('github_pat', token)`). Tokens can be rotated or wiped (`kvs.deleteSecret`) in one click.
5. **Native Atlassian Marketplace Licensing (`licensing: enabled: true`):**
   - Inspects `req.context.license.isActive` at runtime and renders a native Atlassian UI Kit `SectionMessage` trial prompt when unlicensed, enabling frictionless Marketplace adoption (free up to 10 seats, Standard Billing for larger teams).

---

## How We Built It on Atlassian Forge

We engineered **PR Staleness & Release Readiness Guard** to run **100% serverless inside Atlassian's managed Forge runtime**—with zero external backend servers and zero customer data persistence outside Atlassian Cloud:

| Layer | Atlassian Forge Technology | Implementation Role |
| :--- | :--- | :--- |
| **Runtime** | `nodejs22.x` | Fast serverless execution inside Atlassian Cloud (`ari:cloud:ecosystem::app/2f990dd4-dfa4-4188-a37e-29d93ab6d28e`) |
| **Frontend UI** | `@forge/react` `^10.8.0` (`render: native`) | Native Forge UI Kit 2 React components (`ForgeReconciler`, `Lozenge`, `Badge`, `Box`, `Button`, `Textfield`, `Spinner`, `SectionMessage`, `Heading`, `Stack`, `Inline`, `Link`) matching Jira Cloud's Atlassian Design System natively |
| **Bridge & IPC** | `@forge/bridge` `^4.1.0` & `@forge/resolver` `^1.6.0` | Typed RPC resolvers (`getReleaseGuardStatus` and `saveGithubToken`) bridging the issue panel to Forge backend functions |
| **Jira Context** | `@forge/api` `^4.2.0` (`api.asApp().requestJira`) | Secure `route` query to `/rest/api/3/issue/${issueKey}?fields=summary,description,comment` under least-privilege `read:jira-work` scope |
| **Secret Vault** | `@forge/kvs` `^2.1.5` (`storage:app`) | Encrypted tenant-scoped secret storage (`kvs.getSecret`, `kvs.setSecret`, `kvs.deleteSecret`) for optional fine-grained GitHub PATs |
| **External Fetch** | `permissions.external.fetch.backend` | Explicitly scoped strictly to `api.github.com` (`Accept: application/vnd.github+json`) |
| **Monetization** | `app.licensing.enabled: true` | Native Atlassian Marketplace license & 30-day trial verification via `req.context.license.isActive` |

---

## Challenges We Ran Into

1. **Extracting PR Context Reliably Across Complex Jira ADF Structures:**  
   Engineers paste GitHub PR links in diverse places—inline smart links inside nested ADF bullet lists in the issue description, raw URLs inside code blocks, or follow-up PRs dropped days later in issue comments. By querying `fields=summary,description,comment` and running a deterministic regex + `Map` deduplicator (`owner/repo#num`, capped cleanly at 8 PRs per issue), we ensure sub-second response times without hitting GitHub API rate limits.
2. **Supporting Private GitHub Repositories Without Running an External OAuth Backend:**  
   Many teams hesitate to install third-party release tools because they don't want external SaaS servers holding repository tokens or Jira issue text. Using `@forge/kvs` `kvs.setSecret('github_pat', token)`, credentials stay encrypted inside the customer's own Atlassian Cloud tenant vault, and clearing the field invokes `kvs.deleteSecret('github_pat')` immediately.
3. **Choosing Native UI Kit 2 (`render: native`) Over Custom UI Iframes:**  
   While Custom UI gives unrestricted CSS, iframe boot latency hurts high-frequency issue triage. Building strictly with `@forge/react` v10 Native UI Kit gave us instant rendering, automatic Atlassian Design System light/dark token compliance, and zero CSP/iframe overhead.

---

## Accomplishments That We're Proud Of

- **100% Runs-on-Atlassian Security Posture:** Zero external ODIN Systems servers, zero database persistence of Jira issue content or PII, and strict least-privilege scopes (`read:jira-work`, `storage:app`, `api.github.com`).
- **True Zero-Config Time-to-Value:** Any judge or engineering team can install the app and audit public GitHub PRs inside Jira within 30 seconds without creating a single API key.
- **Production Marketplace Readiness:** Passed `forge lint` cleanly, deployed to Forge `production`, equipped with native Atlassian Marketplace licensing, privacy policy, and official documentation, and submitted for listing on the Atlassian Marketplace.

---

## What's Next for PR Staleness & Release Readiness Guard

1. **Hard Workflow Transition Gate (`jira:workflowValidator`):** Prevent Jira issues from transitioning to `Done` or `Released` when `blockingCount > 0` unless an authorized release manager overrides with a reason.
2. **Rovo Release Triage Agent & MCP Tooling (`rovo:agent`, `rovo:action`, `rovo:mcp`):** Let teams ask Atlassian Rovo *"Which Jira issues in Sprint 42 are blocked by stale PRs or merge conflicts?"* and expose release-readiness checks to IDE coding agents via Atlassian MCP.
3. **Configurable Team Thresholds & CI Check Rollups:** Per-project staleness thresholds (24h / 48h / 72h), required reviewer count checks, and GitHub Actions check-suite status summaries.
```

---

## 5. Judge Access, Installation Link & Step-by-Step Testing Instructions *(Required Devpost Field)*

> **Action for Yashveer before clicking Submit on Devpost (takes 30 seconds):**
> 1. Open `https://developer.atlassian.com/console/myapps/2f990dd4-dfa4-4188-a37e-29d93ab6d28e/distribution` → click **Edit / Start sharing** → select **Jira** → copy the generated `https://developer.atlassian.com/console/install/2f990dd4-dfa4-4188-a37e-29d93ab6d28e?signature=...` installation link and paste it on Line 1 below!
> 2. Paste your Atlassian Marketplace review ticket URL (`AMKT-...` / `ECOHELP-...`) or live Marketplace listing URL on Line 2 below!

```text
### 1-Click Forge Installation Link for Judges
- Forge Installation Link: [PASTE YOUR GENERATED developer.atlassian.com/console/install/2f990dd4-dfa4-4188-a37e-29d93ab6d28e?signature=... LINK HERE]
- Atlassian Marketplace Review Ticket / Listing: [PASTE YOUR MARKETPLACE REVIEW TICKET OR LISTING URL HERE]
- Forge App ARI: ari:cloud:ecosystem::app/2f990dd4-dfa4-4188-a37e-29d93ab6d28e

---

### 60-Second Step-by-Step Testing Guide (Zero API Keys Required!)

**Step 1 — Install into Your Jira Cloud Test Site (15 seconds):**
1. Open the Forge Installation Link above while logged into your Atlassian Cloud test account.
2. Select your target **Jira Cloud** test site from the dropdown and click **Install app** (approving least-privilege scopes `read:jira-work`, `storage:app`, and `api.github.com` egress).
*(Note: If testing on a site where Marketplace licensing defaults to inactive in dev/admin mode, ensure trial/active license is enabled in Manage Apps, or install directly via the Forge sharing link which grants active developer testing access.)*

**Step 2 — Open Any Jira Issue & Activate the Panel (10 seconds):**
1. Open any existing Jira issue (or click **Create** to make a new test issue, e.g., `Release v2.0 Readiness Test`).
2. Beneath the issue title, click the **PR Staleness & Release Readiness Guard** action button to display the native Forge `Release Readiness` panel.
3. With no links pasted yet, verify the empty state displays **`NO LINKED PRS`** and setup guidance.

**Step 3 — Test Scenario A: Blocking PRs Detected (`STALE` / `OPEN` / `MERGE CONFLICT`) (15 seconds):**
1. Paste both a merged PR and an active open/stale public GitHub PR URL into the Jira issue **Description** (or add one in a **Comment** below to verify multi-field ADF extraction!), for example:
   - Merged PR: `https://github.com/octocat/Hello-World/pull/1` (or any merged PR such as `https://github.com/nodejs/node/pull/50000`)
   - Open / Stale PR: `https://github.com/octocat/Hello-World/pull/6` (open >48h -> triggers **`STALE (...)`**!)
2. Save the description/comment and click **Refresh** in the **Release Readiness** panel.
3. Verify that the panel extracts all PRs across description + comments, displays `@author`, file/line diff badges (`+additions / -deletions`), flags the open/stale PR, and sets the top release gate lozenge to **`1 BLOCKING PR(S)`**!

**Step 4 — Test Scenario B: Clean Release Sign-Off (`READY TO RELEASE`) (10 seconds):**
1. Edit the Jira issue description/comment so it contains only merged Pull Request URLs (for example: `https://github.com/nodejs/node/pull/50000`) and save.
2. Click **Refresh** inside the Forge panel.
3. Verify every PR row displays a green **`MERGED`** lozenge and the top verdict flips to green **`READY TO RELEASE`**!

**Step 5 — (Optional) Test Scenario C: Encrypted Private Repository Vault (`@forge/kvs`):**
1. Click **Connect Private Repo** in the top-right corner of the panel.
2. Paste a fine-grained, read-only GitHub Personal Access Token (`Pull requests: Read-only`) and click **Save Encrypted Token** (stored via `@forge/kvs` `kvs.setSecret('github_pat')`).
3. Notice the button updates to **`Private Repo Token ✓`**. Paste any private repository PR URL your token can read and click **Refresh** to audit it live. (To delete the secret from Forge storage, open **Private Repo Token ✓**, leave the box empty, and click **Save Encrypted Token**.)
```

---

## 6. YouTube Demo Video Upload Metadata & Gallery Assets

### Local Rendered Video File *(Ready to Upload to YouTube as **Public**)*
- **File:** `C:\Users\yashv\Desktop\Hackathons-Jan2027\01-codegeist-2026-forge\Codegeist2026_PR_Staleness_Release_Readiness_Guard_Demo.mp4`
- **Specs:** `1920x1080` (1080p Full HD) · `30 fps` · `H.264 (yuv420p)` · `AAC 48kHz Stereo` mastered to `-14 LUFS` · Under 3 minutes · Zero copyrighted music · Zero unlicensed third-party trademarks.
- **Suggested YouTube Title:**  
  `PR Staleness & Release Readiness Guard for Jira Cloud | Atlassian Forge (Codegeist 2026)`
- **Suggested YouTube Visibility:** **`Public`** *(Mandatory under Codegeist 2026 Official Rule 4!)*
- **Suggested YouTube Description:**
  ```text
  Built on Atlassian Forge (nodejs22.x, @forge/react Native UI Kit, @forge/kvs Encrypted Secret Storage, and Atlassian Marketplace Standard Licensing) for Codegeist 2026: Build with context. Ship with confidence.

  Category: Apps for Software Teams
  Bonus Prize: Best Marketplace Published App

  PR Staleness & Release Readiness Guard automatically scans Jira Cloud issue descriptions and comments for linked GitHub Pull Requests and flags merge conflicts, >=48h stale open branches, unmerged drafts, and diff blast radius right inside the Jira issue view—with zero external backend servers.
  ```

### 4 Gallery Screenshots *(Upload to Devpost Image Carousel)*
1. `screenshots/01-blocked-release-multi-pr-guard.png` — *Caption:* `Multi-PR Release Gate inside Jira Cloud catching MERGE CONFLICT, STALE (64h), and DRAFT blockers across description & comments.`
2. `screenshots/02-encrypted-forge-kvs-private-repo-vault.png` — *Caption:* `Tenant-isolated private repository token vault powered by Atlassian Forge Secret Storage (@forge/kvs).`
3. `screenshots/03-all-checks-green-ready-to-release.png` — *Caption:* `Live GitHub REST re-audit flipping all 4 microservice PRs to MERGED and unlocking READY TO RELEASE.`
4. `screenshots/04-forge-architecture-and-marketplace-licensing.png` — *Caption:* `100% Runs-on-Atlassian Forge Node 22 architecture, manifest.yml, and Atlassian Marketplace Standard Licensing.`
