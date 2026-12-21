import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Badge,
  Box,
  Button,
  Heading,
  Inline,
  Link,
  Lozenge,
  Spinner,
  Stack,
  Text,
  Textfield
} from '@forge/react';
import { invoke, rovo } from '@forge/bridge';

function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showTokenBox, setShowTokenBox] = useState(false);
  const [tokenInput, setTokenInput] = useState('');
  const [tokenSavedMsg, setTokenSavedMsg] = useState('');

  const load = async () => {
    setLoading(true);
    const res = await invoke('getReleaseGuardStatus');
    setData(res);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const openRovoReleaseAudit = async () => {
    try {
      if (rovo && typeof rovo.open === 'function') {
        await rovo.open({
          type: 'forge',
          agentName: 'Release Readiness Guard',
          agentKey: 'release-readiness-agent',
          prompt: data?.issueKey
            ? `Audit release readiness and PR blockers for Jira issue ${data.issueKey}`
            : 'Is this Jira issue ready to release?'
        });
      }
    } catch (_) {
      // Fallback gracefully if Rovo sidebar is unavailable on the current tenant tier
    }
  };

  if (loading) {
    return (
      <Inline space="space.100" alignBlock="center">
        <Spinner size="medium" />
        <Text>Auditing linked GitHub Pull Requests...</Text>
      </Inline>
    );
  }

  const checks = data?.checks || [];

  return (
    <Stack space="space.150">
      <Inline spread="space-between" alignBlock="center">
        <Inline space="space.100" alignBlock="center">
          <Heading as="h4">Release Readiness</Heading>
          {checks.length === 0 ? (
            <Lozenge appearance="default">NO LINKED PRS</Lozenge>
          ) : data?.releaseReady ? (
            <Lozenge appearance="success" isBold>READY TO RELEASE</Lozenge>
          ) : (
            <Lozenge appearance="removed" isBold>{`${data?.blockingCount} BLOCKING PR(S)`}</Lozenge>
          )}
        </Inline>
        <Inline space="space.100">
          <Button appearance="subtle" onClick={load}>Refresh</Button>
          <Button appearance="subtle" onClick={openRovoReleaseAudit}>Ask Rovo Guard</Button>
          <Button appearance="subtle" onClick={() => setShowTokenBox(!showTokenBox)}>
            {data?.hasTokenConfigured ? 'Private Repo Token ✓' : 'Connect Private Repo'}
          </Button>
        </Inline>
      </Inline>

      {showTokenBox && (
        <Box padding="space.150">
          <Stack space="space.100">
            <Text>Optional: Save a fine-grained read-only GitHub PAT in encrypted Forge Secret Storage for private repos.</Text>
            <Textfield
              placeholder="github_pat_..."
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
            />
            <Inline space="space.100">
              <Button
                appearance="primary"
                onClick={async () => {
                  await invoke('saveGithubToken', { token: tokenInput });
                  setTokenInput('');
                  setTokenSavedMsg('Token saved in encrypted Forge storage.');
                  setShowTokenBox(false);
                  load();
                }}
              >
                Save Encrypted Token
              </Button>
              {tokenSavedMsg ? <Text>{tokenSavedMsg}</Text> : null}
            </Inline>
          </Stack>
        </Box>
      )}

      {checks.length === 0 ? (
        <Text>Paste any GitHub Pull Request URL (`https://github.com/org/repo/pull/123`) in this Jira issue description or comments to track staleness, merge conflicts, and diff size—or invoke Release Readiness Guard via Rovo & Atlassian MCP.</Text>
      ) : (
        <Stack space="space.100">
          {checks.map((pr) => (
            <Box key={pr.id} padding="space.100">
              <Stack space="space.050">
                <Inline spread="space-between" alignBlock="center">
                  <Link href={pr.url} openNewTab>{`${pr.id} — ${pr.title}`}</Link>
                  <Lozenge appearance={pr.badgeAppearance === 'added' ? 'success' : pr.badgeAppearance === 'removed' ? 'removed' : pr.badgeAppearance === 'important' ? 'moved' : 'inprogress'} isBold>
                    {pr.state}
                  </Lozenge>
                </Inline>
                <Inline space="space.150">
                  {pr.author ? <Text>{`@${pr.author}`}</Text> : null}
                  {typeof pr.changedFiles === 'number' ? <Badge>{`${pr.changedFiles} files (+${pr.additions} / -${pr.deletions})`}</Badge> : null}
                  {pr.updatedHoursAgo !== null ? <Text>{`Updated ${pr.updatedHoursAgo}h ago`}</Text> : null}
                </Inline>
              </Stack>
            </Box>
          ))}
        </Stack>
      )}
    </Stack>
  );
}

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
