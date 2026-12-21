> **Live Codegeist 2026 Submission Links**
> - **Devpost Submission:** https://devpost.com/software/pr-staleness-release-readiness-guard
> - **Public YouTube Demo (1080p):** https://www.youtube.com/watch?v=OAuchmmK8wI
> - **1-Click Forge Judge Installation Link (Jira Cloud + Rovo Agent + Atlassian MCP):** [Install PR Staleness & Release Readiness Guard on Jira Cloud](https://developer.atlassian.com/console/install/07bb8e28-0154-4083-b3a1-5e902f139040?signature=AYABeMOyVWZUPGWJtObzigI4I9AAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBbLb5dlVjDY8onxd441Yj1QAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDGZRigUoTBvDCUbptQIBEIA7oDvmEZyP15pYuNd1MiMB0X04C%2BaXN4wq%2BpkVlkiLTcX2OA5tUoQ2zjAzKq6r7JFqEDiyhWg%2FdeLleswAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgGkfvuMFneQRM0sXymrFWHoAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQM9LvZ8Hw4%2B6Gx0dyVAgEQgDuLQglQ6d%2F%2BCqDoJUVDFGlhwP9VNLj8XFxp%2BJGrgfWMyYIqFYXo6yZK1dPhjZiBT6nGvlujkN6JVW8GWgAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAUHBlOtwXCmWtVi9OLwYBiMAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAykMVXWKRFqmLhGEP8CARCAO%2Bu7pFpplw1Fp%2BVKCrdlx%2FzS77QxiqMVtDEoLzu%2BAQIubqr3TsVXVqnBkiDipkC6W4NOzI0ENZiiSUmrAgAAAAAMAAAQAAAAAAAAAAAAAAAAAPy04HFikggW8azjraILLZP%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADJIw7CLQzzYkp5ZA1kbv7x0uLoBEQ9vbQEyxy%2F2uDF1KSTKTCxvmfbJJQ6cjtVuR%2BEh6Vlp6tcyxIlglVLyndjmDHo%3D&product=jira)
> - **Remote Atlassian Forge MCP Endpoint:** `https://mcp.atlassian.com/forge/07bb8e28-0154-4083-b3a1-5e902f139040`
> - **Atlassian Marketplace Submission Review Ticket:** https://ecosystem.atlassian.net/servicedesk/customer/portal/34/ECOHELP-201028

# Codegeist 2026 Submission Workspace — PR Staleness & Release Readiness Guard

**Deadline:** Tuesday, December 22, 2026 @ **12:00 PM PST** (`codegeist2026.devpost.com`)  
**Forge Production App ARI:** `ari:cloud:ecosystem::app/2f990dd4-dfa4-4188-a37e-29d93ab6d28e`  
**Category:** `Apps for Software Teams`  
**Bonus Prize:** `Best Marketplace published app`

---

## Package Contents (`01-codegeist-2026-forge/`)

- **`DEVPOST-SUBMISSION.md`** — Complete, copy-paste-ready answers for **every single field** on `codegeist2026.devpost.com` (Title, 191-char Elevator Pitch, Built-With tags, Category & Bonus Prize selection, Main Technology Requirement explanation, Marketplace Bonus write-up, Full Markdown Project Description, and 60-Second Judge Installation & Testing Guide).
- **`Codegeist2026_PR_Staleness_Release_Readiness_Guard_Demo.mp4`** — **2m 16s (`135.97s`)** Full HD `1920x1080` `30fps` `H.264 (yuv420p / BT.709)` demo video with clear English voiceover mastered to **`-14.0 LUFS` (`48kHz` stereo AAC)**, zero copyrighted music, and zero unlicensed third-party trademarks. Ready to upload directly to YouTube as **`Public`**.
- **`screenshots/`** — 4 crisp `1920x1080` PNG gallery screenshots ready to drag-and-drop into the Devpost image carousel:
  1. `01-blocked-release-multi-pr-guard.png` — Multi-PR Release Gate catching `MERGE CONFLICT`, `STALE (64h)`, and `DRAFT` across Jira issue description & comments.
  2. `02-encrypted-forge-kvs-private-repo-vault.png` — Inline fine-grained GitHub PAT vault backed by Atlassian Forge Secret Storage (`@forge/kvs`).
  3. `03-all-checks-green-ready-to-release.png` — Live GitHub REST re-audit flipping all 4 microservice PRs to `MERGED` and unlocking `READY TO RELEASE`.
  4. `04-forge-architecture-and-marketplace-licensing.png` — Production `manifest.yml` (`nodejs22.x`, `@forge/react` Native UI Kit), Marketplace Standard Licensing trial banner, and 60-second judge install flow.
- **`demo-stage/`** — Interactive `1920x1080` Jira Cloud + Forge Native UI Kit 2 visual harness (`index.html`), screenshot capture script (`capture-screenshots.mjs`), voiceover synthesis/mastering pipeline (`build_voiceover.py`, `remaster_tempo.py`), and deterministic 30fps video renderer (`render-video.mjs`).

---

## Final 3-Minute Submission Checklist Before 12:00 PM PST

1. **Upload Demo Video to YouTube (`Public`):**
   - Upload `Codegeist2026_PR_Staleness_Release_Readiness_Guard_Demo.mp4` to YouTube, set visibility to **`Public`** *(mandatory per Codegeist Official Rule 4)*, and paste the YouTube URL into the Devpost **Demo Video** field.
2. **Copy Your 1-Click Forge Installation Sharing Link:**
   - Open `https://developer.atlassian.com/console/myapps/2f990dd4-dfa4-4188-a37e-29d93ab6d28e/distribution` → enable sharing for **Jira** → copy the `https://developer.atlassian.com/console/install/...` URL into Section 5 of `DEVPOST-SUBMISSION.md` before pasting into Devpost's **Testing / Installation Instructions** field.
3. **Paste Your Atlassian Marketplace Review Ticket / Listing URL:**
   - Paste your Marketplace review ticket URL (`AMKT-...` / `ECOHELP-...`) or live Marketplace listing URL into the **`Best Marketplace published app`** bonus prize field (Section 3 of `DEVPOST-SUBMISSION.md`).
4. **Upload the 4 PNG Screenshots (`screenshots/01..04.png`)** to the Devpost gallery and click **Submit Project**.
