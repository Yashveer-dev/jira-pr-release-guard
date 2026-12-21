import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const htmlUrl = pathToFileURL(path.join(__dirname, 'index.html')).href;
const timelinePath = path.join(__dirname, 'timeline.json');
const outMp4 = path.join(rootDir, 'Codegeist2026_PR_Staleness_Release_Readiness_Guard_Demo.mp4');
const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

const POS = {
  center: { x: 960, y: 540 },
  descLinks: { x: 565, y: 306 },
  forgeActionBtn: { x: 615, y: 158 },
  commentLinks: { x: 545, y: 855 },
  detailsAdf: { x: 1650, y: 350 },
  verdictLozenge: { x: 511, y: 453 },
  nav418: { x: 132, y: 202 },
  nav419: { x: 132, y: 258 },
  navArch: { x: 132, y: 343 },
  btnRefresh: { x: 1193, y: 453 },
  btnConnectToken: { x: 1315, y: 453 },
  tokenInput: { x: 620, y: 498 },
  btnSaveToken: { x: 414, y: 542 },
  prRow0: { x: 857, y: 514 },
  prRow1: { x: 857, y: 588 },
  prRow2: { x: 857, y: 662 },
  prRow3: { x: 857, y: 736 },
  jiraStatusBtn: { x: 1569, y: 95 },
  archManifest: { x: 495, y: 420 },
  archLicenseBox: { x: 980, y: 255 },
  btnToggleLicense: { x: 1590, y: 111 },
  archJudgeSteps: { x: 1585, y: 375 }
};

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function easeInOutCubic(x) {
  const t = clamp01(x);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function interpPos(a, b, rawProgress) {
  const e = easeInOutCubic(rawProgress);
  return {
    x: Math.round(a.x + (b.x - a.x) * e),
    y: Math.round(a.y + (b.y - a.y) * e)
  };
}

function moveWaypoints(p, waypoints) {
  // waypoints: [{ at: 0.0, pos: POS.a }, { at: 0.3, pos: POS.b }, ...]
  if (p <= waypoints[0].at) return waypoints[0].pos;
  for (let i = 0; i < waypoints.length - 1; i++) {
    const w0 = waypoints[i];
    const w1 = waypoints[i + 1];
    if (p >= w0.at && p <= w1.at) {
      const span = Math.max(0.0001, w1.at - w0.at);
      return interpPos(w0.pos, w1.pos, (p - w0.at) / span);
    }
  }
  return waypoints[waypoints.length - 1].pos;
}

function computeRipple(p, clickTimes, durationP = 0.045) {
  for (const ct of clickTimes) {
    if (p >= ct && p <= ct + durationP) {
      return Number(((p - ct) / durationP).toFixed(3));
    }
  }
  return -1;
}

const SAMPLE_PAT = 'github_pat_11BHW7Q0A0f9xK2mReadOnlyPullRequests';

function computeFrameDirective(t, scenes) {
  const [s1, s2, s3, s4, s5, s6] = scenes;

  // Determine active scene and normalized scene progress p (0..1)
  if (t < s2.tStart) {
    const p = clamp01((t - 0) / Math.max(0.01, s2.tStart));
    const showTitle = p < 0.42;
    let titleOpacity = 1;
    if (p >= 0.34 && p < 0.42) {
      titleOpacity = Number((1 - (p - 0.34) / 0.08).toFixed(3));
    }
    const cur = moveWaypoints(p, [
      { at: 0.40, pos: POS.center },
      { at: 0.62, pos: POS.descLinks },
      { at: 0.76, pos: POS.forgeActionBtn },
      { at: 0.88, pos: POS.verdictLozenge },
      { at: 1.0, pos: POS.verdictLozenge }
    ]);
    return {
      scenario: 'PAY-418',
      loading: false,
      panelHighlight: p >= 0.76,
      focusedPrIndex: -1,
      showTokenBox: false,
      tokenInput: '',
      tokenSavedMsg: '',
      privateTokenSaved: false,
      jiraReadyOverride: null,
      licenseBannerVisible: true,
      titleCard: showTitle,
      titleOpacity,
      titleEyebrow: '<span>ATLASSIAN CODEGEIST 2026</span><span>•</span><span>BUILD WITH CONTEXT. SHIP WITH CONFIDENCE.</span>',
      titleMain: 'PR Staleness & Release Readiness Guard',
      titleSub: 'Native Atlassian Forge Release Gate for Jira Cloud — turning scattered GitHub Pull Request merge conflicts, 48h+ branch staleness, draft blockers, and diff blast radius into one real-time shipping verdict.',
      chapterStep: !showTitle ? '01 / THE CONTEXT GAP' : '',
      chapterText: !showTitle ? 'Release Sign-Off Happens in Jira While Merge Conflicts & 48h+ Stale PRs Hide Across GitHub' : '',
      cursorX: cur.x,
      cursorY: cur.y,
      hideCursor: showTitle,
      rippleProgress: computeRipple(p, [0.76]),
      spinnerDeg: 0
    };
  }

  // Scene 2: Automatic ADF Multi-PR Discovery
  if (t < s3.tStart) {
    const p = clamp01((t - s2.tStart) / Math.max(0.01, s3.tStart - s2.tStart));
    const isSpinning = p >= 0.04 && p < 0.20;
    const cur = moveWaypoints(p, [
      { at: 0.0, pos: POS.verdictLozenge },
      { at: 0.04, pos: POS.btnRefresh },
      { at: 0.22, pos: POS.btnRefresh },
      { at: 0.44, pos: POS.descLinks },
      { at: 0.68, pos: POS.commentLinks },
      { at: 0.88, pos: POS.detailsAdf },
      { at: 1.0, pos: POS.verdictLozenge }
    ]);
    return {
      scenario: 'PAY-418',
      loading: isSpinning,
      panelHighlight: true,
      focusedPrIndex: -1,
      showTokenBox: false,
      tokenInput: '',
      tokenSavedMsg: '',
      privateTokenSaved: false,
      jiraReadyOverride: null,
      licenseBannerVisible: true,
      titleCard: false,
      chapterStep: '02 / ZERO-CONFIG ADF DISCOVERY',
      chapterText: 'Parses Jira Issue Description & Comment Threads via Jira REST v3 API (read:jira-work)',
      cursorX: cur.x,
      cursorY: cur.y,
      hideCursor: false,
      rippleProgress: computeRipple(p, [0.04]),
      spinnerDeg: isSpinning ? Math.round((t * 420) % 360) : 0
    };
  }

  // Scene 3: Multi-PR Blockers & Blast Radius
  if (t < s4.tStart) {
    const p = clamp01((t - s3.tStart) / Math.max(0.01, s4.tStart - s3.tStart));
    let focusedPrIndex = -1;
    if (p >= 0.18 && p < 0.38) focusedPrIndex = 0;
    else if (p >= 0.38 && p < 0.62) focusedPrIndex = 1;
    else if (p >= 0.62 && p < 0.83) focusedPrIndex = 2;
    else if (p >= 0.83) focusedPrIndex = 3;

    const cur = moveWaypoints(p, [
      { at: 0.0, pos: POS.verdictLozenge },
      { at: 0.15, pos: POS.verdictLozenge },
      { at: 0.23, pos: POS.prRow0 },
      { at: 0.36, pos: POS.prRow0 },
      { at: 0.43, pos: POS.prRow1 },
      { at: 0.60, pos: POS.prRow1 },
      { at: 0.67, pos: POS.prRow2 },
      { at: 0.81, pos: POS.prRow2 },
      { at: 0.87, pos: POS.prRow3 },
      { at: 1.0, pos: POS.prRow3 }
    ]);

    return {
      scenario: 'PAY-418',
      loading: false,
      panelHighlight: true,
      focusedPrIndex,
      showTokenBox: false,
      tokenInput: '',
      tokenSavedMsg: '',
      privateTokenSaved: false,
      jiraReadyOverride: null,
      licenseBannerVisible: true,
      titleCard: false,
      chapterStep: '03 / MULTI-PR RELEASE GATE',
      chapterText: 'Flags Merge Conflicts, >=48h Stale Open PRs, Unmerged Drafts & File/Line Blast Radius',
      cursorX: cur.x,
      cursorY: cur.y,
      hideCursor: false,
      rippleProgress: computeRipple(p, [0.23, 0.43, 0.67, 0.87]),
      spinnerDeg: 0
    };
  }

  // Scene 4: Private Repo Vault (@forge/kvs Secret Storage)
  if (t < s5.tStart) {
    const p = clamp01((t - s4.tStart) / Math.max(0.01, s5.tStart - s4.tStart));
    const switchedTo419 = p >= 0.12;
    const tokenBoxOpen = p >= 0.32 && p < 0.72;
    const isSavingSpin = p >= 0.72 && p < 0.82;
    const tokenSaved = p >= 0.82;

    let typedToken = '';
    if (tokenBoxOpen && p >= 0.38) {
      const typeFrac = clamp01((p - 0.38) / 0.24);
      const chars = Math.round(typeFrac * SAMPLE_PAT.length);
      typedToken = SAMPLE_PAT.slice(0, chars);
    }

    const cur = moveWaypoints(p, [
      { at: 0.0, pos: POS.prRow3 },
      { at: 0.11, pos: POS.nav419 },
      { at: 0.20, pos: POS.nav419 },
      { at: 0.31, pos: POS.btnConnectToken },
      { at: 0.38, pos: POS.tokenInput },
      { at: 0.62, pos: POS.tokenInput },
      { at: 0.71, pos: POS.btnSaveToken },
      { at: 0.85, pos: POS.verdictLozenge },
      { at: 1.0, pos: POS.verdictLozenge }
    ]);

    return {
      scenario: switchedTo419 ? 'PAY-419' : 'PAY-418',
      loading: isSavingSpin,
      panelHighlight: true,
      focusedPrIndex: tokenSaved ? 0 : -1,
      showTokenBox: tokenBoxOpen,
      tokenInput: typedToken,
      tokenSavedMsg: tokenSaved ? 'Token saved in encrypted Forge storage.' : '',
      privateTokenSaved: tokenSaved,
      jiraReadyOverride: tokenSaved ? true : false,
      licenseBannerVisible: true,
      titleCard: false,
      chapterStep: '04 / ENCRYPTED @forge/kvs VAULT',
      chapterText: 'Fine-Grained Read-Only GitHub PAT Encrypted via kvs.setSecret("github_pat") Inside Tenant',
      cursorX: cur.x,
      cursorY: cur.y,
      hideCursor: false,
      rippleProgress: computeRipple(p, [0.12, 0.32, 0.72]),
      spinnerDeg: isSavingSpin ? Math.round((t * 420) % 360) : 0
    };
  }

  // Scene 5: Context Remediation -> READY TO RELEASE
  if (t < s6.tStart) {
    const p = clamp01((t - s5.tStart) / Math.max(0.01, s6.tStart - s5.tStart));
    const backOn418 = p >= 0.11;
    const isRefreshing = p >= 0.33 && p < 0.48;
    const isGreen = p >= 0.48;
    const jiraStatusClicked = p >= 0.82;

    let scenario = 'PAY-419';
    if (backOn418) {
      scenario = isGreen ? 'PAY-418-GREEN' : 'PAY-418';
    }

    const cur = moveWaypoints(p, [
      { at: 0.0, pos: POS.verdictLozenge },
      { at: 0.10, pos: POS.nav418 },
      { at: 0.18, pos: POS.nav418 },
      { at: 0.32, pos: POS.btnRefresh },
      { at: 0.48, pos: POS.btnRefresh },
      { at: 0.62, pos: POS.verdictLozenge },
      { at: 0.72, pos: POS.verdictLozenge },
      { at: 0.81, pos: POS.jiraStatusBtn },
      { at: 1.0, pos: POS.jiraStatusBtn }
    ]);

    return {
      scenario,
      loading: isRefreshing,
      panelHighlight: true,
      focusedPrIndex: -1,
      showTokenBox: false,
      tokenInput: '',
      tokenSavedMsg: isGreen ? 'All 4 linked GitHub PRs verified MERGED — Ready to Ship' : '',
      privateTokenSaved: true,
      jiraReadyOverride: isGreen ? jiraStatusClicked : false,
      licenseBannerVisible: true,
      titleCard: false,
      chapterStep: '05 / SHIP WITH CONFIDENCE',
      chapterText: 'Live Re-Audit Confirms All 4 Pull Requests Merged -> Flips Release Gate to READY TO RELEASE',
      cursorX: cur.x,
      cursorY: cur.y,
      hideCursor: false,
      rippleProgress: computeRipple(p, [0.11, 0.33, 0.82]),
      spinnerDeg: isRefreshing ? Math.round((t * 420) % 360) : 0
    };
  }

  // Scene 6: Serverless Forge Architecture, Marketplace Licensing & Closing Card
  const totalEnd = s6.tEnd + 1.1;
  const p = clamp01((t - s6.tStart) / Math.max(0.01, totalEnd - s6.tStart));
  const inArch = p >= 0.10;
  const licenseToggled = p >= 0.50;
  const showOutro = p >= 0.84;
  let outroOpacity = 0;
  if (showOutro) {
    outroOpacity = Number(clamp01((p - 0.84) / 0.06).toFixed(3));
  }

  const cur = moveWaypoints(p, [
    { at: 0.0, pos: POS.jiraStatusBtn },
    { at: 0.09, pos: POS.navArch },
    { at: 0.16, pos: POS.navArch },
    { at: 0.28, pos: POS.archManifest },
    { at: 0.40, pos: POS.archLicenseBox },
    { at: 0.49, pos: POS.btnToggleLicense },
    { at: 0.60, pos: POS.archLicenseBox },
    { at: 0.72, pos: POS.archJudgeSteps },
    { at: 1.0, pos: POS.archJudgeSteps }
  ]);

  return {
    scenario: inArch ? 'ARCH' : 'PAY-418-GREEN',
    loading: false,
    panelHighlight: true,
    focusedPrIndex: -1,
    showTokenBox: false,
    tokenInput: '',
    tokenSavedMsg: '',
    privateTokenSaved: true,
    jiraReadyOverride: true,
    licenseBannerVisible: !licenseToggled,
    titleCard: showOutro,
    titleOpacity: outroOpacity,
    titleEyebrow: '<span>READY FOR JUDGES · SUBMITTED TO ATLASSIAN MARKETPLACE</span>',
    titleMain: 'PR Staleness & Release Readiness Guard',
    titleSub: '100% Serverless on Atlassian Forge (nodejs22.x · @forge/react Native UI Kit · @forge/kvs Secret Vault · Marketplace Standard Licensing). Install in 60 seconds and ship every release with confidence.',
    chapterStep: !showOutro ? '06 / FORGE ARCHITECTURE & MARKETPLACE' : '',
    chapterText: !showOutro ? 'Runs 100% on Atlassian Forge Node 22 · Native UI Kit · Built-In Marketplace Standard Billing' : '',
    cursorX: cur.x,
    cursorY: cur.y,
    hideCursor: showOutro,
    rippleProgress: computeRipple(p, [0.10, 0.50]),
    spinnerDeg: 0
  };
}

async function applyDirectiveInPage(page, d) {
  await page.evaluate((cfg) => {
    if (window.__lastScenario !== cfg.scenario) {
      window.selectScenario(cfg.scenario, { preserveTokenState: true });
      window.__lastScenario = cfg.scenario;
    }

    if (cfg.scenario !== 'ARCH') {
      state.loading = cfg.loading;
      state.panelHighlight = cfg.panelHighlight;
      state.focusedPrIndex = cfg.focusedPrIndex;
      state.showTokenBox = cfg.showTokenBox;
      state.tokenInput = cfg.tokenInput;
      state.tokenSavedMsg = cfg.tokenSavedMsg;
      state.privateTokenSaved = cfg.privateTokenSaved;
      window.renderForgePanel();

      if (typeof cfg.jiraReadyOverride === 'boolean') {
        const statusBtn = document.getElementById('jira-status-btn');
        const statusLbl = document.getElementById('jira-status-label');
        if (cfg.jiraReadyOverride) {
          statusBtn.className = 'jira-status-select ready';
          statusLbl.textContent = 'READY FOR RELEASE ✓';
        } else {
          statusBtn.className = 'jira-status-select inreview';
          statusLbl.textContent = 'IN RELEASE REVIEW';
        }
      }

      if (cfg.scenario === 'PAY-418-GREEN') {
        const b418 = document.getElementById('nav-badge-418');
        b418.textContent = 'Ready';
        b418.className = 'side-badge green';
      }
      if (cfg.scenario === 'PAY-419' && cfg.privateTokenSaved) {
        const b419 = document.getElementById('nav-badge-419');
        b419.textContent = 'Ready';
        b419.className = 'side-badge green';
      }
    } else {
      if (state.licenseBannerVisible !== cfg.licenseBannerVisible) {
        state.licenseBannerVisible = !cfg.licenseBannerVisible;
        window.toggleLicensePreview();
      }
    }

    window.setDirectorVisuals(cfg);
  }, d);
}

async function main() {
  if (!fs.existsSync(timelinePath)) {
    throw new Error(`Missing timeline.json at ${timelinePath} — run build_voiceover.py first.`);
  }
  const timeline = JSON.parse(fs.readFileSync(timelinePath, 'utf8'));
  const { fps, totalFrames, masteredWav, scenes } = timeline;
  console.log(`Rendering ${totalFrames} frames @ ${fps}fps (${timeline.totalDuration}s) -> ${outMp4}`);

  const browser = await chromium.launch({
    executablePath: EDGE_PATH,
    headless: true
  });
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1
  });
  const page = await context.newPage();
  await page.goto(htmlUrl, { waitUntil: 'load' });

  const ffArgs = [
    '-y',
    '-hide_banner',
    '-loglevel', 'warning',
    '-f', 'image2pipe',
    '-vcodec', 'mjpeg',
    '-framerate', String(fps),
    '-i', '-',
    '-i', masteredWav,
    '-c:v', 'libx264',
    '-preset', 'medium',
    '-crf', '18',
    '-pix_fmt', 'yuv420p',
    '-r', String(fps),
    '-c:a', 'aac',
    '-b:a', '192k',
    '-ar', '48000',
    '-ac', '2',
    '-shortest',
    '-movflags', '+faststart',
    outMp4
  ];

  const ff = spawn('ffmpeg', ffArgs, { stdio: ['pipe', 'inherit', 'inherit'] });
  const ffDone = new Promise((resolve, reject) => {
    ff.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}`))));
    ff.on('error', reject);
  });

  let prevSig = '';
  let cachedBuf = null;
  let capturedCount = 0;
  const t0 = Date.now();

  for (let frame = 0; frame < totalFrames; frame++) {
    const t = frame / fps;
    const directive = computeFrameDirective(t, scenes);
    const sig = JSON.stringify(directive);

    if (sig !== prevSig || !cachedBuf) {
      await applyDirectiveInPage(page, directive);
      cachedBuf = await page.screenshot({ type: 'jpeg', quality: 95 });
      prevSig = sig;
      capturedCount++;
    }

    const ok = ff.stdin.write(cachedBuf);
    if (!ok) {
      await new Promise((r) => ff.stdin.once('drain', r));
    }

    if (frame % 300 === 0 || frame === totalFrames - 1) {
      const elapsed = ((Date.now() - t0) / 1000).toFixed(1);
      console.log(`  Frame ${frame + 1}/${totalFrames} (t=${t.toFixed(1)}s, unique renders=${capturedCount}, elapsed=${elapsed}s)`);
    }
  }

  ff.stdin.end();
  await ffDone;
  await browser.close();
  console.log(`SUCCESS! Wrote ${outMp4}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
