import { useEffect, useState } from 'react';
import { SkeletonBlock } from './SkeletonBlock';

export interface AddonGitHubIssue {
  number: number;
  title: string;
  html_url: string;
  created_at: string;
}

export interface OpenIssuesListProps {
  githubRepo: string;
}

export function OpenIssuesList({ githubRepo }: OpenIssuesListProps) {
  const [issues, setIssues] = useState<AddonGitHubIssue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    if (!githubRepo) {
      setLoading(false);
      return;
    }
    fetch(`https://api.github.com/repos/${githubRepo}/issues?state=open&per_page=8`, {
      headers: { Accept: 'application/vnd.github+json' },
    })
      .then((res) => {
        if (!res.ok) throw new Error(`GitHub API ${res.status}`);
        return res.json();
      })
      .then((data: Array<AddonGitHubIssue & { pull_request?: unknown }>) => {
        if (active) setIssues(data.filter((i) => !i.pull_request));
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : String(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [githubRepo]);

  if (loading) return <SkeletonBlock count={3} className="h-14 rounded-xl" />;
  if (error) return <p className="text-xs text-rose-400">Failed to load issues: {error}</p>;
  if (!issues.length)
    return <p className="text-xs text-white/60">No open issues in {githubRepo}.</p>;

  return (
    <div className="divide-y divide-white/10">
      {issues.map((issue) => (
        <a
          key={issue.number}
          href={issue.html_url}
          target="_blank"
          rel="noopener noreferrer"
          className="block py-2.5 transition-colors hover:text-[#1ed760]"
        >
          <div className="text-sm font-semibold">
            #{issue.number} {issue.title}
          </div>
          <div className="mt-0.5 text-[11px] text-white/50">
            Opened {issue.created_at.slice(0, 10)}
          </div>
        </a>
      ))}
    </div>
  );
}
