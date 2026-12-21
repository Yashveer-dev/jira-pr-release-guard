import Resolver from '@forge/resolver';
import api, { route } from '@forge/api';
import { kvs } from '@forge/kvs';

const resolver = new Resolver();

function extractGithubPrUrls(adfOrText) {
  const raw = typeof adfOrText === 'string' ? adfOrText : JSON.stringify(adfOrText || '');
  const matches = [...raw.matchAll(/https:\/\/github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)\/pull\/(\d+)/g)];
  const unique = new Map();
  for (const [, owner, repo, num] of matches) {
    unique.set(`${owner}/${repo}#${num}`, { owner, repo, num });
  }
  return [...unique.values()].slice(0, 8);
}

async function auditSingleJiraIssue(issueKey) {
  const cleanKey = String(issueKey || '').trim().toUpperCase();
  if (!/^[A-Z][A-Z0-9_]*-\d+$/.test(cleanKey)) {
    return { ok: false, error: `Invalid or missing Jira issue key: "${issueKey}"` };
  }

  const savedPat = await kvs.getSecret('github_pat');
  const issueRes = await api.asApp().requestJira(
    route`/rest/api/3/issue/${cleanKey}?fields=summary,status,description,comment`
  );
  if (!issueRes.ok) {
    return {
      ok: false,
      issueKey: cleanKey,
      error: `Unable to read Jira issue ${cleanKey} (HTTP ${issueRes.status}).`
    };
  }
  const issue = await issueRes.json();

  const prs = extractGithubPrUrls({
    description: issue?.fields?.description,
    comments: issue?.fields?.comment?.comments
  });

  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'ODIN-Forge-PR-Release-Guard/2.2'
  };
  if (savedPat) headers.Authorization = `Bearer ${savedPat}`;

  const checks = [];
  for (const { owner, repo, num } of prs) {
    const res = await api.fetch(`https://api.github.com/repos/${owner}/${repo}/pulls/${num}`, { headers });
    if (!res.ok) {
      checks.push({
        id: `${owner}/${repo}#${num}`,
        url: `https://github.com/${owner}/${repo}/pull/${num}`,
        title: `Unable to read PR (HTTP ${res.status} — add GitHub token for private repos)`,
        state: 'UNREACHABLE',
        badgeAppearance: 'removed',
        updatedHoursAgo: null,
        isBlocking: true
      });
      continue;
    }

    const pr = await res.json();
    const updatedHoursAgo = Math.max(0, Math.round((Date.now() - Date.parse(pr.updated_at)) / 3600000));
    const merged = Boolean(pr.merged);
    const conflict = pr.mergeable === false || pr.mergeable_state === 'dirty';
    const stale = !merged && pr.state === 'open' && updatedHoursAgo >= 48;
    const draft = !merged && Boolean(pr.draft);

    let state = merged ? 'MERGED' : pr.state.toUpperCase();
    let badgeAppearance = 'default';
    if (merged) {
      badgeAppearance = 'added';
    } else if (conflict) {
      state = 'MERGE CONFLICT';
      badgeAppearance = 'removed';
    } else if (stale) {
      state = `STALE (${updatedHoursAgo}h)`;
      badgeAppearance = 'important';
    } else if (draft) {
      state = 'DRAFT';
      badgeAppearance = 'default';
    } else if (state === 'OPEN') {
      badgeAppearance = 'inprogress';
    }

    checks.push({
      id: `${owner}/${repo}#${num}`,
      url: pr.html_url,
      title: pr.title,
      author: pr.user?.login || 'unknown',
      state,
      badgeAppearance,
      additions: pr.additions ?? 0,
      deletions: pr.deletions ?? 0,
      changedFiles: pr.changed_files ?? 0,
      updatedHoursAgo,
      isBlocking: !merged && (conflict || stale || draft || pr.state === 'open')
    });
  }

  const blockingCount = checks.filter((c) => c.isBlocking).length;
  const releaseReady = checks.length > 0 && blockingCount === 0;

  return {
    ok: true,
    licenseActive: true,
    issueKey: cleanKey,
    summary: issue?.fields?.summary || '',
    jiraStatus: issue?.fields?.status?.name || 'Unknown',
    hasTokenConfigured: Boolean(savedPat),
    releaseReady,
    verdict: checks.length === 0 ? 'NO_LINKED_PRS' : releaseReady ? 'READY_TO_RELEASE' : `${blockingCount}_BLOCKING_PRS`,
    blockingCount,
    checks
  };
}

resolver.define('getReleaseGuardStatus', async (req) => {
  const issueKey = req?.context?.extension?.issue?.key;
  if (!issueKey) {
    return { ok: false, licenseActive: true, error: 'No Jira issue context found.' };
  }
  return auditSingleJiraIssue(issueKey);
});

resolver.define('saveGithubToken', async (req) => {
  const token = String(req?.payload?.token || '').trim();
  if (!token) {
    await kvs.deleteSecret('github_pat');
    return { ok: true, hasTokenConfigured: false };
  }
  await kvs.setSecret('github_pat', token);
  return { ok: true, hasTokenConfigured: true };
});

export async function auditIssueAction(payload) {
  const contextIssueKey = payload?.context?.jira?.issueKey;
  const candidate = String(payload?.issueKey || contextIssueKey || '').trim();
  const result = await auditSingleJiraIssue(candidate);
  return JSON.stringify(result, null, 2);
}

export async function scanProjectAction(payload) {
  const rawProject = String(payload?.projectKey || payload?.context?.jira?.projectKey || '').trim().toUpperCase();
  if (!/^[A-Z][A-Z0-9_]{0,15}$/.test(rawProject)) {
    return JSON.stringify({
      ok: false,
      error: `Invalid Jira project key "${rawProject}". Pass a valid project key such as KAN or ENG.`
    });
  }

  const jql = `project = "${rawProject}" ORDER BY updated DESC`;
  const searchRes = await api.asApp().requestJira(
    route`/rest/api/3/search/jql?jql=${jql}&maxResults=10&fields=summary,status,description,comment`
  );
  if (!searchRes.ok) {
    return JSON.stringify({
      ok: false,
      projectKey: rawProject,
      error: `Unable to query project ${rawProject} (HTTP ${searchRes.status}).`
    });
  }
  const data = await searchRes.json();
  const issues = Array.isArray(data?.issues) ? data.issues : [];

  const audited = [];
  for (const item of issues) {
    const prs = extractGithubPrUrls({
      description: item?.fields?.description,
      comments: item?.fields?.comment?.comments
    });
    if (prs.length === 0) continue;
    const report = await auditSingleJiraIssue(item.key);
    audited.push({
      issueKey: item.key,
      summary: item?.fields?.summary || '',
      jiraStatus: item?.fields?.status?.name || '',
      verdict: report.verdict,
      blockingCount: report.blockingCount,
      prs: (report.checks || []).map((c) => ({
        id: c.id,
        state: c.state,
        author: c.author,
        diff: `${c.changedFiles ?? 0} files (+${c.additions ?? 0}/-${c.deletions ?? 0})`,
        url: c.url
      }))
    });
  }

  return JSON.stringify(
    {
      ok: true,
      projectKey: rawProject,
      scannedRecentIssues: issues.length,
      issuesWithLinkedPrs: audited.length,
      blockedIssuesCount: audited.filter((a) => a.blockingCount > 0).length,
      issues: audited
    },
    null,
    2
  );
}

export const handler = resolver.getDefinitions();
