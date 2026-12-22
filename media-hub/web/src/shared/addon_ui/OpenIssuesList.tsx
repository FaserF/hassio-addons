import { useEffect, useState } from "react";
import { SkeletonBlock } from "./SkeletonBlock";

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
  const [error, setError] = useState("");

  useEffect(() => {
    if (!githubRepo) {
      setLoading(false);
      setError("");
      setIssues([]);
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    setError("");
    fetch(`https://api.github.com/repos/${githubRepo}/issues?state=open&per_page=8`, {
      headers: { Accept: "application/vnd.github+json" },
      signal: controller.signal,
    })
      .then((res) => {
        if (!res.ok) throw new Error(`GitHub API ${res.status}`);
        return res.json();
      })
      .then((data: Array<AddonGitHubIssue & { pull_request?: unknown }>) => {
        setIssues(data.filter((i) => !i.pull_request));
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(err instanceof Error ? err.message : String(err));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => {
      controller.abort();
    };
  }, [githubRepo]);

  if (loading) return <SkeletonBlock count={3} className="h-14 rounded-xl" />;
  if (error) return <p className="text-xs text-rose-500">Failed to load issues: {error}</p>;
  if (!issues.length) return <p className="text-xs text-[var(--secondary-text-color)]">No open issues in {githubRepo}.</p>;

  return (
    <div className="divide-y divide-[var(--faserf-glass-border)]">
      {issues.map((issue) => (
        <a
          key={issue.number}
          href={issue.html_url}
          target="_blank"
          rel="noopener noreferrer"
          className="block py-2.5 text-[var(--primary-text-color)] transition-colors hover:text-[var(--faserf-accent,#03a9f4)]"
        >
          <div className="text-sm font-semibold">
            #{issue.number} {issue.title}
          </div>
          <div className="mt-0.5 text-[11px] text-[var(--secondary-text-color)]">Opened {issue.created_at.slice(0, 10)}</div>
        </a>
      ))}
    </div>
  );
}
