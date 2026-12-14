import { useCallback, useEffect, useMemo, useState } from "react";
import { LocalWorkspaceRepository, type WorkspaceRepository } from "../data/workspaceRepository";
import type { WorkspaceData } from "../types/workspace";

export function useWorkspace() {
  const repo = useMemo<WorkspaceRepository>(() => new LocalWorkspaceRepository(), []);
  const [data, setData] = useState<WorkspaceData>(() => repo.load());

  useEffect(() => repo.subscribe(() => setData(repo.reload())), [repo]);

  /** Runs a repository change; validation errors propagate to the caller so forms can show them. */
  const run = useCallback((mutation: (repo: WorkspaceRepository) => WorkspaceData) => setData(mutation(repo)), [repo]);

  const me = data.users.find((u) => u.id === data.meId) ?? data.users[0];
  return { data, me, run };
}
