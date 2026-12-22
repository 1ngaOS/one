import { describe, expect, it } from "vitest";
import { APP_NAME, formatPageTitle } from "./app-info";

describe("app metadata", () => {
  it("formats the admin page title", () => {
    expect(formatPageTitle("acme")).toBe("acme Admin");
  });

  it("exposes the workspace package name", () => {
    expect(APP_NAME).toBe("@agency/admin");
  });
});
