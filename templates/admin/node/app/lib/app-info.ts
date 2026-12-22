export const APP_NAME = "@agency/admin";

export function formatPageTitle(projectName: string): string {
  return `${projectName} Admin`;
}

export function formatProjectName(projectName: string): string {
  return projectName
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export const DEFAULT_BRAND_NAME = formatProjectName("__PROJECT_NAME__");
export const DEFAULT_WORKSPACE_NAME = DEFAULT_BRAND_NAME;
