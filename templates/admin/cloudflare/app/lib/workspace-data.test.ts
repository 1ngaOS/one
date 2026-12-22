import { describe, expect, it } from "vitest";
import { DEFAULT_WORKSPACE_NAME } from "./app-info";
import {
  createDefaultState,
  createSampleRequests,
  daysSince,
  formatLongDate,
  initialsOf,
  isValidEmail,
  parseStoredState,
  receivedLabel,
  STORAGE_KEY,
  visibleRequests,
} from "./workspace-data";

const DAY = 86_400_000;

describe("workspace state", () => {
  it("starts with onboarding open and sample preference enabled", () => {
    const state = createDefaultState("Acme Workspace");
    expect(state.onboardingComplete).toBe(false);
    expect(state.workspace.name).toBe("Acme Workspace");
    expect(state.preferences.showSamples).toBe(true);
    expect(state.appearance.accent).toBe("#df1829");
    expect(state.requests).toEqual([]);
    expect(state.invites).toEqual([]);
    expect(STORAGE_KEY).toBe("agency-admin-workspace-v1");
    expect(DEFAULT_WORKSPACE_NAME.length).toBeGreaterThan(0);
  });

  it("generates a deterministic sample request set", () => {
    const now = Date.UTC(2026, 5, 15, 12);
    const samples = createSampleRequests(now);
    expect(samples.length).toBeGreaterThanOrEqual(20);
    expect(samples.every((request) => request.sample)).toBe(true);
    expect(new Set(samples.map((request) => request.id)).size).toBe(
      samples.length,
    );
    expect(Date.parse(samples[0].createdAt)).toBe(now);
    expect(createSampleRequests(now)).toEqual(samples);
  });

  it("parses and sanitizes stored state", () => {
    expect(parseStoredState(null)).toBeNull();
    expect(parseStoredState("{not json")).toBeNull();
    expect(parseStoredState("[]")).toBeNull();

    const parsed = parseStoredState(
      JSON.stringify({
        onboardingComplete: true,
        workspace: { name: "Northwind", ownerName: "Alex", role: "Unknown" },
        appearance: { accent: "#2563eb", mode: "dark" },
        preferences: { showSamples: false, compact: true },
        requests: [
          {
            id: "r1",
            title: "First request",
            category: "Billing",
            status: "In progress",
            priority: "High",
            createdAt: "2026-06-01T00:00:00.000Z",
          },
          { id: "missing-title" },
          "nope",
        ],
        invites: [
          { id: "i1", email: "Sam@Example.com", role: "Admin" },
          { id: "i2" },
        ],
      }),
    );

    expect(parsed).not.toBeNull();
    expect(parsed?.onboardingComplete).toBe(true);
    expect(parsed?.workspace.name).toBe("Northwind");
    expect(parsed?.workspace.role).toBe("Founder");
    expect(parsed?.appearance.mode).toBe("dark");
    expect(parsed?.appearance.accent).toBe("#2563eb");
    expect(parsed?.preferences.showSamples).toBe(false);
    expect(parsed?.preferences.compact).toBe(true);
    expect(parsed?.preferences.home).toBe("/");
    expect(parsed?.requests).toHaveLength(1);
    expect(parsed?.requests[0].title).toBe("First request");
    expect(parsed?.requests[0].status).toBe("In progress");
    expect(parsed?.invites).toHaveLength(1);
    expect(parsed?.invites[0].email).toBe("sam@example.com");
    expect(parsed?.invites[0].role).toBe("Admin");
  });

  it("hides sample requests when samples are disabled and sorts newest first", () => {
    const state = createDefaultState();
    state.requests = [
      {
        id: "sample-01",
        title: "Sample",
        description: "",
        customer: "Demo",
        customerEmail: "demo@example.com",
        category: "General",
        status: "New",
        priority: "Low",
        owner: "Demo team",
        createdAt: "2026-05-01T00:00:00.000Z",
        sample: true,
      },
      {
        id: "real-1",
        title: "Older real",
        description: "",
        customer: "Acme",
        customerEmail: "acme@example.com",
        category: "Support",
        status: "New",
        priority: "Medium",
        owner: "Alex",
        createdAt: "2026-06-01T00:00:00.000Z",
      },
      {
        id: "real-2",
        title: "Newer real",
        description: "",
        customer: "Acme",
        customerEmail: "acme@example.com",
        category: "Feature",
        status: "Completed",
        priority: "High",
        owner: "Alex",
        createdAt: "2026-06-05T00:00:00.000Z",
      },
    ];

    expect(visibleRequests(state).map((request) => request.id)).toEqual([
      "real-2",
      "real-1",
      "sample-01",
    ]);
    state.preferences.showSamples = false;
    expect(visibleRequests(state).map((request) => request.id)).toEqual([
      "real-2",
      "real-1",
    ]);
  });

  it("formats relative and absolute date labels", () => {
    const now = Date.UTC(2026, 5, 15, 12);
    expect(daysSince(new Date(now - 2 * DAY).toISOString(), now)).toBe(2);
    expect(daysSince("invalid", now)).toBe(0);
    expect(receivedLabel(new Date(now - 3 * 60_000).toISOString(), now)).toBe(
      "Today",
    );
    expect(receivedLabel(new Date(now - DAY).toISOString(), now)).toBe(
      "Yesterday",
    );
    expect(receivedLabel(new Date(now - 4 * DAY).toISOString(), now)).toBe(
      "4 days ago",
    );
    expect(formatLongDate(new Date(Date.UTC(2026, 5, 15, 12)))).toContain(
      "2026",
    );
  });

  it("builds initials and validates invites", () => {
    expect(initialsOf("Alex Morgan")).toBe("AM");
    expect(initialsOf("", "sam@example.com")).toBe("S");
    expect(initialsOf("", "sam.smith@example.com")).toBe("SS");
    expect(initialsOf("  ")).toBe("?");
    expect(initialsOf("prince")).toBe("P");
    expect(isValidEmail("alex@company.com")).toBe(true);
    expect(isValidEmail(" nope@example.org ")).toBe(true);
    expect(isValidEmail("missing-domain")).toBe(false);
    expect(isValidEmail("a@b")).toBe(false);
  });
});
