import { useMemo, useState } from "react";
import { ChevronDown, ChevronRight, File, Folder, Search } from "lucide-react";
import { fmtBytes } from "@faserf/ui-core";
import { EmptyState } from "./UiCoreWrappers";

export interface TreeNode {
  id: string;
  label: string;
  kind?: "folder" | "file" | "item";
  size?: number;
  badge?: string;
  children?: ReadonlyArray<TreeNode>;
}

export interface TreeExplorerProps {
  nodes: ReadonlyArray<TreeNode>;
  selectedIds?: ReadonlySet<string>;
  onSelect?: (node: TreeNode) => void;
  onToggleCheck?: (node: TreeNode) => void;
  searchPlaceholder?: string;
  emptyHeading?: string;
  className?: string;
}

function filterTree(nodes: ReadonlyArray<TreeNode>, query: string): TreeNode[] {
  if (!query) return [...nodes];
  const out: TreeNode[] = [];
  for (const n of nodes) {
    const kids = n.children ? filterTree(n.children, query) : [];
    if (n.label.toLowerCase().includes(query) || kids.length > 0) {
      out.push({ ...n, children: n.children ? kids : undefined });
    }
  }
  return out;
}

export function TreeExplorer({
  nodes,
  selectedIds,
  onSelect,
  onToggleCheck,
  searchPlaceholder = "Filter items...",
  emptyHeading = "No matching items",
  className = "",
}: TreeExplorerProps) {
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());
  const visible = useMemo(() => filterTree(nodes, query.trim().toLowerCase()), [nodes, query]);

  const toggle = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const renderNode = (node: TreeNode, depth: number) => {
    const hasKids = Boolean(node.children && node.children.length > 0);
    const isOpen = expanded.has(node.id) || query.trim().length > 0;
    const isSel = selectedIds?.has(node.id) ?? false;
    return (
      <div key={node.id}>
        <div
          className={`flex min-h-[44px] items-center gap-1.5 rounded-[var(--faserf-radius-sm,10px)] pr-2 text-sm transition ${
            isSel ? "bg-[var(--faserf-accent-soft)] text-[var(--faserf-text)]" : "hover:bg-[var(--faserf-surface-2)]"
          }`}
          style={{ paddingLeft: 8 + depth * 18 }}
        >
          {hasKids ? (
            <button
              type="button"
              onClick={() => toggle(node.id)}
              aria-expanded={isOpen}
              aria-label={isOpen ? `Collapse ${node.label}` : `Expand ${node.label}`}
              className="grid h-8 w-8 shrink-0 place-items-center rounded-md text-[var(--faserf-text-muted)] hover:text-[var(--faserf-text)]"
            >
              {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            </button>
          ) : (
            <span className="h-8 w-8 shrink-0" />
          )}
          {onToggleCheck && (
            <input
              type="checkbox"
              checked={isSel}
              onChange={() => onToggleCheck(node)}
              aria-label={`Select ${node.label}`}
              className="h-4 w-4 shrink-0 accent-[var(--faserf-accent)]"
            />
          )}
          <button
            type="button"
            onClick={() => (hasKids && !onSelect ? toggle(node.id) : onSelect?.(node))}
            className="flex min-w-0 flex-1 items-center gap-2 py-2 text-left"
          >
            {node.kind === "folder" || hasKids ? (
              <Folder className="h-4 w-4 shrink-0 text-[var(--faserf-accent-text)]" />
            ) : (
              <File className="h-4 w-4 shrink-0 text-[var(--faserf-text-muted)]" />
            )}
            <span className="truncate font-medium">{node.label}</span>
          </button>
          {node.size !== undefined && (
            <span className="faserf-num whitespace-nowrap text-xs text-[var(--faserf-text-muted)]">
              {fmtBytes(node.size)}
            </span>
          )}
          {node.badge && (
            <span className="rounded-full border border-[var(--faserf-border)] bg-[var(--faserf-surface-2)] px-2 py-0.5 text-[10px] font-semibold text-[var(--faserf-text-muted)]">
              {node.badge}
            </span>
          )}
        </div>
        {hasKids && isOpen && node.children?.map((child) => renderNode(child, depth + 1))}
      </div>
    );
  };

  return (
    <div
      className={`rounded-[var(--faserf-radius-lg,18px)] border border-[var(--faserf-border)] bg-[var(--faserf-surface)] p-3 ${className}`}
    >
      <div className="relative mb-3">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--faserf-text-muted)]" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label={searchPlaceholder}
          placeholder={searchPlaceholder}
          className="min-h-[44px] w-full rounded-[var(--faserf-radius-sm,10px)] border border-[var(--faserf-border)] bg-[var(--faserf-surface-2)] pl-9 pr-3 text-sm text-[var(--faserf-text)]"
        />
      </div>
      {visible.length === 0 ? (
        <EmptyState heading={emptyHeading} />
      ) : (
        <div role="tree" className="flex flex-col gap-0.5">
          {visible.map((node) => renderNode(node, 0))}
        </div>
      )}
    </div>
  );
}
