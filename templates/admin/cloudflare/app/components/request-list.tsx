import type { ReactNode } from "react";
import { ChevronRight, Inbox } from "lucide-react";
import { Link } from "react-router";
import {
  receivedLabel,
  type AdminRequest,
  type Priority,
  type RequestStatus,
} from "../lib/workspace-data";

export function StatusBadge({ status }: { status: RequestStatus }) {
  return (
    <span className="badge" data-status={status}>
      {status}
    </span>
  );
}

export function PriorityLabel({ priority }: { priority: Priority }) {
  return (
    <span className="priority" data-priority={priority}>
      {priority} priority
    </span>
  );
}

export function EmptyState({
  title = "Nothing here yet",
  text,
  action,
}: {
  title?: string;
  text?: string;
  action?: ReactNode;
}) {
  return (
    <div className="empty">
      <Inbox aria-hidden="true" />
      <strong>{title}</strong>
      {text && <p>{text}</p>}
      {action}
    </div>
  );
}

export function RequestList({
  jobs,
  recent = false,
  emptyTitle = "No requests found",
  emptyText = "Try another search or filter.",
  emptyAction,
}: {
  jobs: AdminRequest[];
  recent?: boolean;
  emptyTitle?: string;
  emptyText?: string;
  emptyAction?: ReactNode;
}) {
  if (!jobs.length) {
    return (
      <EmptyState title={emptyTitle} text={emptyText} action={emptyAction} />
    );
  }

  return (
    <div className={recent ? "requests recent" : "requests"}>
      <div className="request-grid table-head" aria-hidden="true">
        <span>Request / Customer</span>
        <span>Category</span>
        {!recent && <span className="received">Received</span>}
        <span>Status</span>
        <span />
      </div>
      {jobs.map((request) => (
        <Link
          className="request-grid row"
          to={`/requests/${request.id}`}
          key={request.id}
        >
          <span className="cell-main">
            <strong>{request.title}</strong>
            <small>{request.customer}</small>
          </span>
          <span className="cell-meta">
            <strong className="cell-category">{request.category}</strong>
            <small>
              {request.priority} priority · {request.owner}
            </small>
          </span>
          {!recent && (
            <span className="received">
              <small>{receivedLabel(request.createdAt)}</small>
            </span>
          )}
          <span className="cell-status">
            <StatusBadge status={request.status} />
          </span>
          <ChevronRight className="row-arrow" size={16} aria-hidden="true" />
        </Link>
      ))}
    </div>
  );
}
