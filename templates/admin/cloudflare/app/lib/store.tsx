import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { applyTheme } from "./theme";
import {
  createDefaultState,
  createId,
  createSampleRequests,
  isValidEmail,
  parseStoredState,
  STORAGE_KEY,
  visibleRequests,
  type AdminRequest,
  type AppearanceSettings,
  type InviteRole,
  type NewRequestInput,
  type Preferences,
  type TeamInvite,
  type WorkspaceInfo,
  type WorkspaceState,
} from "./workspace-data";

type WorkspaceContextValue = {
  state: WorkspaceState;
  hydrated: boolean;
  storageWarning: boolean;
  requests: AdminRequest[];
  newRequestCount: number;
  updateWorkspace: (patch: Partial<WorkspaceInfo>) => void;
  updateAppearance: (patch: Partial<AppearanceSettings>) => void;
  updatePreferences: (patch: Partial<Preferences>) => void;
  addRequest: (input: NewRequestInput) => string;
  updateRequest: (id: string, patch: Partial<AdminRequest>) => void;
  deleteRequest: (id: string) => void;
  addInvite: (email: string, role: InviteRole) => TeamInvite | null;
  removeInvite: (id: string) => void;
  completeOnboarding: () => void;
  restartOnboarding: () => void;
  resetSamples: () => void;
  resetWorkspace: () => void;
};

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<WorkspaceState>(() =>
    createDefaultState(),
  );
  const [hydrated, setHydrated] = useState(false);
  const [storageWarning, setStorageWarning] = useState(false);
  const [systemDark, setSystemDark] = useState(false);

  useEffect(() => {
    try {
      const saved = parseStoredState(window.localStorage.getItem(STORAGE_KEY));
      if (saved) setState(saved);
    } catch {
      setStorageWarning(true);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      setStorageWarning(false);
    } catch {
      setStorageWarning(true);
    }
  }, [state, hydrated]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const sync = () => setSystemDark(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    applyTheme(state.appearance, systemDark);
  }, [state.appearance, systemDark, hydrated]);

  const updateWorkspace = useCallback((patch: Partial<WorkspaceInfo>) => {
    setState((previous) => ({
      ...previous,
      workspace: { ...previous.workspace, ...patch },
    }));
  }, []);

  const updateAppearance = useCallback((patch: Partial<AppearanceSettings>) => {
    setState((previous) => ({
      ...previous,
      appearance: { ...previous.appearance, ...patch },
    }));
  }, []);

  const updatePreferences = useCallback((patch: Partial<Preferences>) => {
    setState((previous) => {
      const preferences = { ...previous.preferences, ...patch };
      let requests = previous.requests;
      if (
        patch.showSamples === true &&
        !requests.some((request) => request.sample)
      ) {
        requests = [...createSampleRequests(), ...requests];
      }
      return { ...previous, preferences, requests };
    });
  }, []);

  const addRequest = useCallback((input: NewRequestInput): string => {
    const id = createId("request");
    setState((previous) => ({
      ...previous,
      requests: [
        {
          ...input,
          id,
          status: "New",
          owner: previous.workspace.ownerName.trim() || "Unassigned",
          createdAt: new Date().toISOString(),
          sample: false,
        },
        ...previous.requests,
      ],
    }));
    return id;
  }, []);

  const updateRequest = useCallback(
    (id: string, patch: Partial<AdminRequest>) => {
      setState((previous) => ({
        ...previous,
        requests: previous.requests.map((request) =>
          request.id === id ? { ...request, ...patch } : request,
        ),
      }));
    },
    [],
  );

  const deleteRequest = useCallback((id: string) => {
    setState((previous) => ({
      ...previous,
      requests: previous.requests.filter((request) => request.id !== id),
    }));
  }, []);

  const addInvite = useCallback(
    (email: string, role: InviteRole): TeamInvite | null => {
      const normalized = email.trim().toLowerCase();
      if (
        !isValidEmail(normalized) ||
        normalized === state.workspace.ownerEmail.trim().toLowerCase() ||
        state.invites.some((invite) => invite.email === normalized)
      ) {
        return null;
      }
      const invite: TeamInvite = {
        id: createId("invite"),
        email: normalized,
        role,
        invitedAt: new Date().toISOString(),
      };
      setState((previous) => ({
        ...previous,
        invites: [...previous.invites, invite],
      }));
      return invite;
    },
    [state.invites, state.workspace.ownerEmail],
  );

  const removeInvite = useCallback((id: string) => {
    setState((previous) => ({
      ...previous,
      invites: previous.invites.filter((invite) => invite.id !== id),
    }));
  }, []);

  const completeOnboarding = useCallback(() => {
    setState((previous) => {
      const requests =
        previous.preferences.showSamples &&
        !previous.requests.some((request) => request.sample)
          ? [...createSampleRequests(), ...previous.requests]
          : previous.requests;
      return { ...previous, onboardingComplete: true, requests };
    });
  }, []);

  const restartOnboarding = useCallback(() => {
    setState((previous) => ({ ...previous, onboardingComplete: false }));
  }, []);

  const resetSamples = useCallback(() => {
    setState((previous) => ({
      ...previous,
      preferences: { ...previous.preferences, showSamples: true },
      requests: [
        ...createSampleRequests(),
        ...previous.requests.filter((request) => !request.sample),
      ],
    }));
  }, []);

  const resetWorkspace = useCallback(() => {
    setState(createDefaultState());
  }, []);

  const requests = useMemo(() => visibleRequests(state), [state]);
  const newRequestCount = useMemo(
    () => requests.filter((request) => request.status === "New").length,
    [requests],
  );

  const value = useMemo<WorkspaceContextValue>(
    () => ({
      state,
      hydrated,
      storageWarning,
      requests,
      newRequestCount,
      updateWorkspace,
      updateAppearance,
      updatePreferences,
      addRequest,
      updateRequest,
      deleteRequest,
      addInvite,
      removeInvite,
      completeOnboarding,
      restartOnboarding,
      resetSamples,
      resetWorkspace,
    }),
    [
      state,
      hydrated,
      storageWarning,
      requests,
      newRequestCount,
      updateWorkspace,
      updateAppearance,
      updatePreferences,
      addRequest,
      updateRequest,
      deleteRequest,
      addInvite,
      removeInvite,
      completeOnboarding,
      restartOnboarding,
      resetSamples,
      resetWorkspace,
    ],
  );

  return (
    <WorkspaceContext.Provider value={value}>
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace(): WorkspaceContextValue {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error("useWorkspace must be used within a WorkspaceProvider");
  }
  return context;
}
