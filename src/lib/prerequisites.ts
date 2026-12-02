import type { Concept } from "@/lib/types";

export interface PrerequisiteAudit {
  total: number;
  declared: number;
  missing: { concept: string; prerequisite: string }[];
  cycles: string[][];
  roots: string[];
}

/**
 * Walk the prerequisite graph and report missing nodes and cycles. A missing
 * prerequisite is not automatically an error — it may be a taxonomy alias —
 * but it must be visible rather than silently treated as satisfied.
 */
export function auditPrerequisites(concepts: Concept[]): PrerequisiteAudit {
  const byId = new Map(concepts.map((c) => [c.id, c]));
  const missing: { concept: string; prerequisite: string }[] = [];
  const declared = concepts.filter((c) => c.prerequisites.length > 0).length;

  for (const c of concepts) {
    for (const p of c.prerequisites) {
      if (!byId.has(p)) missing.push({ concept: c.id, prerequisite: p });
    }
  }

  const cycles: string[][] = [];
  const state = new Map<string, 0 | 1 | 2>();
  const stack: string[] = [];

  const visit = (id: string) => {
    const s = state.get(id) ?? 0;
    if (s === 2) return;
    if (s === 1) {
      const at = stack.indexOf(id);
      if (at >= 0) cycles.push([...stack.slice(at), id]);
      return;
    }
    state.set(id, 1);
    stack.push(id);
    for (const p of byId.get(id)?.prerequisites ?? []) {
      if (byId.has(p)) visit(p);
    }
    stack.pop();
    state.set(id, 2);
  };

  for (const c of concepts) visit(c.id);

  const roots = concepts.filter((c) => c.prerequisites.length === 0).map((c) => c.id);
  return { total: concepts.length, declared, missing, cycles, roots };
}
