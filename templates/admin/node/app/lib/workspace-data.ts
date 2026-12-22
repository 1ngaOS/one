import { DEFAULT_WORKSPACE_NAME } from "./app-info";

export const STORAGE_KEY = "agency-admin-workspace-v1";

export const statuses = ["New", "In progress", "Completed"] as const;
export type RequestStatus = (typeof statuses)[number];

export const priorities = ["Low", "Medium", "High"] as const;
export type Priority = (typeof priorities)[number];

export const categories = [
  "General",
  "Billing",
  "Onboarding",
  "Support",
  "Feature",
] as const;
export type RequestCategory = (typeof categories)[number];

export const inviteRoles = ["Admin", "Manager", "Member"] as const;
export type InviteRole = (typeof inviteRoles)[number];

export const ownerRoles = [
  "Founder",
  "Operations",
  "Product",
  "Engineering",
  "Marketing",
  "Other",
] as const;
export type OwnerRole = (typeof ownerRoles)[number];

export const appearanceModes = ["light", "dark", "system"] as const;
export type AppearanceMode = (typeof appearanceModes)[number];

export const homePages = ["/", "/requests"] as const;
export type HomePage = (typeof homePages)[number];

export type AdminRequest = {
  id: string;
  title: string;
  description: string;
  customer: string;
  customerEmail: string;
  category: RequestCategory;
  status: RequestStatus;
  priority: Priority;
  owner: string;
  createdAt: string;
  sample?: boolean;
};

export type NewRequestInput = {
  title: string;
  description: string;
  customer: string;
  customerEmail: string;
  category: RequestCategory;
  priority: Priority;
};

export type TeamInvite = {
  id: string;
  email: string;
  role: InviteRole;
  invitedAt: string;
};

export type WorkspaceInfo = {
  name: string;
  ownerName: string;
  ownerEmail: string;
  role: OwnerRole;
};

export type AppearanceSettings = {
  accent: string;
  mode: AppearanceMode;
  sidebarCollapsed: boolean;
};

export type Preferences = {
  home: HomePage;
  compact: boolean;
  showSamples: boolean;
  notifications: boolean;
  defaultPriority: Priority;
  defaultCategory: RequestCategory;
};

export type WorkspaceState = {
  version: 1;
  onboardingComplete: boolean;
  workspace: WorkspaceInfo;
  appearance: AppearanceSettings;
  preferences: Preferences;
  requests: AdminRequest[];
  invites: TeamInvite[];
};

export const ROLE_DESCRIPTIONS: Record<InviteRole, string> = {
  Admin: "Manage workspace settings, billing, colors and team access.",
  Manager: "Create, assign and update requests across the workspace.",
  Member: "View requests and collaborate on assigned work.",
};

type SampleSeed = readonly [
  title: string,
  customer: string,
  email: string,
  category: RequestCategory,
  status: RequestStatus,
  priority: Priority,
  description: string,
  daysAgo: number,
];

const SAMPLE_SEEDS: SampleSeed[] = [
  [
    "Billing portal access",
    "Daniel Banda",
    "daniel@northwind.example",
    "Billing",
    "New",
    "High",
    "Needs a secondary user added to the billing portal before the next invoice run.",
    0,
  ],
  [
    "Onboarding checklist review",
    "Chikondi Phiri",
    "chikondi@brightpath.example",
    "Onboarding",
    "In progress",
    "Medium",
    "Review the welcome checklist and confirm which steps should be required.",
    0,
  ],
  [
    "Import historical customer list",
    "Martha Moyo",
    "martha@lakeside.example",
    "Support",
    "Completed",
    "Medium",
    "CSV import completed and verified against the legacy export totals.",
    0,
  ],
  [
    "Custom report for regional sales",
    "Lakeside Logistics",
    "ops@lakeside.example",
    "Feature",
    "New",
    "High",
    "Requested a monthly summary grouped by region with downloadable CSV output.",
    0,
  ],
  [
    "Notification preferences mismatch",
    "Grace Jere",
    "grace@meridian.example",
    "Support",
    "In progress",
    "Medium",
    "Weekly digest is arriving on Monday instead of the selected Friday schedule.",
    0,
  ],
  [
    "Invoice PDF template update",
    "Tadala Kaluwa",
    "tadala@sunrise.example",
    "Billing",
    "New",
    "Low",
    "Update the footer address and add a purchase order reference field.",
    1,
  ],
  [
    "New workspace for field team",
    "Peter Zulu",
    "peter@valleycouriers.example",
    "Onboarding",
    "Completed",
    "Medium",
    "Additional workspace created and the field team accounts were invited.",
    1,
  ],
  [
    "Add approval notes to requests",
    "Lakeside Logistics",
    "ops@lakeside.example",
    "Feature",
    "Completed",
    "Low",
    "Approvals now capture an optional note for the audit trail.",
    1,
  ],
  [
    "SSO configuration questions",
    "Lindiwe Ngoma",
    "lindiwe@terrace.example",
    "General",
    "New",
    "Medium",
    "Wants an overview of the SSO metadata fields before connecting the identity provider.",
    2,
  ],
  [
    "Missing welcome email",
    "Mary Mwale",
    "mary@bloom.example",
    "Support",
    "In progress",
    "High",
    "Invited teammate did not receive the welcome email after two attempts.",
    2,
  ],
  [
    "Usage summary for quarterly review",
    "James Nyirenda",
    "james@gridline.example",
    "General",
    "New",
    "Low",
    "Needs a summary of active seats and request volume for last quarter.",
    2,
  ],
  [
    "Update billing contact",
    "Thoko Kamanga",
    "thoko@kindred.example",
    "Billing",
    "Completed",
    "Low",
    "Billing contact changed to the finance shared mailbox.",
    2,
  ],
  [
    "Bulk invite for new branch",
    "Valley Couriers",
    "team@valleycouriers.example",
    "Onboarding",
    "In progress",
    "High",
    "Invite eighteen branch coordinators with the Manager role.",
    3,
  ],
  [
    "Search misses archived requests",
    "Faith Dube",
    "faith@northstar.example",
    "Support",
    "In progress",
    "Medium",
    "Search should include archived items when the archived filter is enabled.",
    3,
  ],
  [
    "Request export API access",
    "Ruth Gondwe",
    "ruth@atlas.example",
    "Feature",
    "Completed",
    "Medium",
    "API credentials issued and documented for the data team.",
    3,
  ],
  [
    "Reschedule onboarding session",
    "Felix Lungu",
    "felix@kalahari.example",
    "Onboarding",
    "Completed",
    "Low",
    "Moved the kickoff call to Thursday and updated the calendar invite.",
    4,
  ],
  [
    "Duplicate request cleanup",
    "Janet Nkhoma",
    "janet@cedar.example",
    "General",
    "New",
    "Low",
    "Two duplicate submissions appeared after the contact form was resubmitted.",
    4,
  ],
  [
    "Quarterly plan upgrade",
    "Lakeside Logistics",
    "ops@lakeside.example",
    "Billing",
    "Completed",
    "Medium",
    "Upgraded the workspace and confirmed the new billing cycle.",
    4,
  ],
  [
    "Mobile layout feedback",
    "Daniel Banda",
    "daniel@northwind.example",
    "Feature",
    "In progress",
    "Low",
    "Request list needs tighter spacing and clearer status chips on small screens.",
    5,
  ],
  [
    "Password reset for new hire",
    "Martha Moyo",
    "martha@lakeside.example",
    "Onboarding",
    "Completed",
    "Medium",
    "Reset the temporary password and confirmed the new account can sign in.",
    5,
  ],
  [
    "Custom domain setup",
    "Chikondi Phiri",
    "chikondi@brightpath.example",
    "Feature",
    "In progress",
    "Medium",
    "Connect the custom help center domain and verify the TLS certificate.",
    5,
  ],
  [
    "Monthly billing export",
    "Grace Jere",
    "grace@meridian.example",
    "Billing",
    "Completed",
    "Medium",
    "Export generated and shared with the finance team for reconciliation.",
    6,
  ],
  [
    "Request category cleanup",
    "Peter Zulu",
    "peter@valleycouriers.example",
    "General",
    "Completed",
    "Low",
    "Merged two overlapping categories and reassigned open requests.",
    6,
  ],
  [
    "New feature walkthrough",
    "Mary Mwale",
    "mary@bloom.example",
    "Support",
    "In progress",
    "Low",
    "Booked a 30 minute walkthrough of saved views and request filters.",
    6,
  ],
];

export function createDefaultState(
  workspaceName: string = DEFAULT_WORKSPACE_NAME,
): WorkspaceState {
  return {
    version: 1,
    onboardingComplete: false,
    workspace: {
      name: workspaceName,
      ownerName: "",
      ownerEmail: "",
      role: "Founder",
    },
    appearance: {
      accent: "#df1829",
      mode: "light",
      sidebarCollapsed: false,
    },
    preferences: {
      home: "/",
      compact: false,
      showSamples: true,
      notifications: true,
      defaultPriority: "Medium",
      defaultCategory: "Support",
    },
    requests: [],
    invites: [],
  };
}

export function createId(prefix: string): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function createSampleRequests(now: number = Date.now()): AdminRequest[] {
  return SAMPLE_SEEDS.map(
    (
      [
        title,
        customer,
        email,
        category,
        status,
        priority,
        description,
        daysAgo,
      ],
      index,
    ) => ({
      id: `sample-${String(index + 1).padStart(2, "0")}`,
      title,
      description,
      customer,
      customerEmail: email,
      category,
      status,
      priority,
      owner: "Demo team",
      createdAt: new Date(now - daysAgo * 86_400_000).toISOString(),
      sample: true,
    }),
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readString(value: unknown, fallback: string): string {
  return typeof value === "string" ? value : fallback;
}

function readBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

function readEnum<T extends string>(
  value: unknown,
  allowed: readonly T[],
  fallback: T,
): T {
  return typeof value === "string" &&
    (allowed as readonly string[]).includes(value)
    ? (value as T)
    : fallback;
}

function readRequest(value: unknown): AdminRequest | null {
  if (!isRecord(value)) return null;
  const title = readString(value.title, "").trim();
  const id = readString(value.id, "").trim();
  if (!title || !id) return null;
  const createdAt = readString(value.createdAt, "");
  return {
    id,
    title,
    description: readString(value.description, ""),
    customer: readString(value.customer, ""),
    customerEmail: readString(value.customerEmail, ""),
    category: readEnum(value.category, categories, "General"),
    status: readEnum(value.status, statuses, "New"),
    priority: readEnum(value.priority, priorities, "Medium"),
    owner: readString(value.owner, "Unassigned"),
    createdAt: Number.isNaN(Date.parse(createdAt))
      ? new Date().toISOString()
      : createdAt,
    sample: value.sample === true ? true : undefined,
  };
}

function readInvite(value: unknown): TeamInvite | null {
  if (!isRecord(value)) return null;
  const email = readString(value.email, "").trim().toLowerCase();
  const id = readString(value.id, "").trim();
  if (!email || !id) return null;
  const invitedAt = readString(value.invitedAt, "");
  return {
    id,
    email,
    role: readEnum(value.role, inviteRoles, "Member"),
    invitedAt: Number.isNaN(Date.parse(invitedAt))
      ? new Date().toISOString()
      : invitedAt,
  };
}

export function parseStoredState(raw: string | null): WorkspaceState | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed) || Array.isArray(parsed)) return null;
    const defaults = createDefaultState();
    const workspace = isRecord(parsed.workspace) ? parsed.workspace : {};
    const appearance = isRecord(parsed.appearance) ? parsed.appearance : {};
    const preferences = isRecord(parsed.preferences) ? parsed.preferences : {};
    const requests = Array.isArray(parsed.requests)
      ? parsed.requests
          .map(readRequest)
          .filter((item): item is AdminRequest => item !== null)
      : [];
    const invites = Array.isArray(parsed.invites)
      ? parsed.invites
          .map(readInvite)
          .filter((item): item is TeamInvite => item !== null)
      : [];

    return {
      version: 1,
      onboardingComplete: readBoolean(parsed.onboardingComplete, false),
      workspace: {
        name: readString(workspace.name, defaults.workspace.name),
        ownerName: readString(workspace.ownerName, ""),
        ownerEmail: readString(workspace.ownerEmail, ""),
        role: readEnum(workspace.role, ownerRoles, "Founder"),
      },
      appearance: {
        accent: readString(appearance.accent, defaults.appearance.accent),
        mode: readEnum(appearance.mode, appearanceModes, "light"),
        sidebarCollapsed: readBoolean(appearance.sidebarCollapsed, false),
      },
      preferences: {
        home: readEnum(preferences.home, homePages, "/"),
        compact: readBoolean(preferences.compact, false),
        showSamples: readBoolean(preferences.showSamples, true),
        notifications: readBoolean(preferences.notifications, true),
        defaultPriority: readEnum(
          preferences.defaultPriority,
          priorities,
          "Medium",
        ),
        defaultCategory: readEnum(
          preferences.defaultCategory,
          categories,
          "Support",
        ),
      },
      requests,
      invites,
    };
  } catch {
    return null;
  }
}

export function visibleRequests(state: WorkspaceState): AdminRequest[] {
  return state.requests
    .filter((request) => !request.sample || state.preferences.showSamples)
    .slice()
    .sort((first, second) => second.createdAt.localeCompare(first.createdAt));
}

export function daysSince(createdAt: string, now: number = Date.now()): number {
  const timestamp = Date.parse(createdAt);
  if (Number.isNaN(timestamp)) return 0;
  return Math.max(0, Math.floor((now - timestamp) / 86_400_000));
}

export function receivedLabel(
  createdAt: string,
  now: number = Date.now(),
): string {
  const days = daysSince(createdAt, now);
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  return `${days} days ago`;
}

export function formatLongDate(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(now);
}

export function initialsOf(name: string, email: string = ""): string {
  const source = name.trim() || email.trim().split("@")[0] || "";
  if (!source) return "?";
  const parts = source.split(/[\s._-]+/).filter(Boolean);
  return parts
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}
