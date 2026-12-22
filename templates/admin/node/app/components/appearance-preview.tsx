import { ClipboardList, LayoutGrid, UsersRound } from "lucide-react";
import { BrandMark } from "./brand";

export function AppearancePreview({
  workspaceName,
}: {
  workspaceName: string;
}) {
  return (
    <div className="preview-card" aria-label="Live appearance preview">
      <div className="preview-sidebar" aria-hidden="true">
        <div className="preview-brand">
          <BrandMark />
          <span>Admin</span>
        </div>
        <div className="preview-links">
          <span className="active">
            <LayoutGrid size={13} /> Overview
          </span>
          <span>
            <ClipboardList size={13} /> Requests
          </span>
          <span>
            <UsersRound size={13} /> Customers
          </span>
        </div>
        <span className="preview-avatar" />
      </div>
      <div className="preview-main" aria-hidden="true">
        <div className="preview-top">
          <span>Overview</span>
          <i />
        </div>
        <div className="preview-content">
          <div className="preview-workspace">
            <small>Workspace preview</small>
            <strong>{workspaceName || "Your workspace"}</strong>
          </div>
          <div className="preview-metrics">
            <div className="preview-metric">
              <small>New</small>
              <strong>12</strong>
            </div>
            <div className="preview-metric">
              <small>Active</small>
              <strong>5</strong>
            </div>
          </div>
          <div className="preview-actions">
            <span className="preview-button">New request</span>
            <span className="preview-badge">In progress</span>
          </div>
          <div className="preview-rows">
            <span />
            <span />
            <span />
          </div>
        </div>
      </div>
    </div>
  );
}
