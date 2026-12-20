import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { ArrowLeft, Check, Mail, Trash2 } from "lucide-react";
import {
  EmptyState,
  PriorityLabel,
  StatusBadge,
} from "../components/request-list";
import { useWorkspace } from "../lib/store";
import {
  formatLongDate,
  priorities,
  receivedLabel,
  statuses,
  type AdminRequest,
  type Priority,
} from "../lib/workspace-data";

function RequestDetail({ request }: { request: AdminRequest }) {
  const { updateRequest, deleteRequest } = useWorkspace();
  const navigate = useNavigate();
  const [message, setMessage] = useState("");

  function changeStatus(status: AdminRequest["status"]) {
    updateRequest(request.id, { status });
    setMessage(`Status updated to ${status}.`);
  }

  function changePriority(priority: Priority) {
    updateRequest(request.id, { priority });
    setMessage(`Priority updated to ${priority}.`);
  }

  function removeRequest() {
    if (
      window.confirm(
        `Delete "${request.title}"? This removes the request from this browser.`,
      )
    ) {
      deleteRequest(request.id);
      void navigate("/requests");
    }
  }

  return (
    <>
      <Link className="text-link back" to="/requests">
        <ArrowLeft size={15} aria-hidden="true" /> All requests
      </Link>
      <div className="heading detail-heading">
        <div className="heading-row">
          <div>
            <h1>{request.title}</h1>
            <p>
              {request.customer} · Received {receivedLabel(request.createdAt)}
            </p>
          </div>
          <StatusBadge status={request.status} />
        </div>
      </div>

      <div className="detail-grid">
        <section className="panel">
          <div className="panel-head">
            <div>
              <h2>Request details</h2>
              <small>Everything captured for this request.</small>
            </div>
          </div>
          <div className="detail-list">
            <div className="detail-item">
              <small>Customer</small>
              <strong>{request.customer || "Not provided"}</strong>
            </div>
            <div className="detail-item">
              <small>Email</small>
              <strong>
                {request.customerEmail ? (
                  <a
                    className="detail-link"
                    href={`mailto:${request.customerEmail}`}
                  >
                    <Mail size={13} aria-hidden="true" />
                    {request.customerEmail}
                  </a>
                ) : (
                  "Not provided"
                )}
              </strong>
            </div>
            <div className="detail-item">
              <small>Category</small>
              <strong>{request.category}</strong>
            </div>
            <div className="detail-item">
              <small>Priority</small>
              <PriorityLabel priority={request.priority} />
            </div>
            <div className="detail-item">
              <small>Owner</small>
              <strong>{request.owner}</strong>
            </div>
            <div className="detail-item">
              <small>Received</small>
              <strong>{formatLongDate(new Date(request.createdAt))}</strong>
            </div>
          </div>
          <div className="detail-description">
            <small>Description</small>
            <p>
              {request.description ||
                "No extra details were included with this request."}
            </p>
          </div>
          <div className="status-track" aria-label="Request progress">
            {statuses.map((status) => {
              const currentIndex = statuses.indexOf(request.status);
              const stepIndex = statuses.indexOf(status);
              const state =
                stepIndex < currentIndex
                  ? "done"
                  : stepIndex === currentIndex
                    ? "current"
                    : "upcoming";
              return (
                <div key={status} className="status-step" data-state={state}>
                  <i aria-hidden="true">
                    {state === "done" ? <Check size={13} /> : stepIndex + 1}
                  </i>
                  <span>{status}</span>
                </div>
              );
            })}
          </div>
        </section>

        <aside className="detail-side">
          <section className="panel flow form-card">
            <div>
              <h2>Update request</h2>
              <p>Move this request through your workflow or change priority.</p>
            </div>
            <div
              className="status-options"
              role="group"
              aria-label="Update request status"
            >
              {statuses.map((status) => {
                const active = request.status === status;
                return (
                  <button
                    key={status}
                    type="button"
                    className={`status-option${active ? " active" : ""}`}
                    aria-pressed={active}
                    onClick={() => changeStatus(status)}
                  >
                    <span className="status-option-dot" data-status={status} />
                    {status}
                    {active && <Check size={16} aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
            <label>
              Priority
              <select
                value={request.priority}
                onChange={(event) =>
                  changePriority(event.target.value as Priority)
                }
              >
                {priorities.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </select>
            </label>
            {message && (
              <p className="form-success" role="status">
                {message}
              </p>
            )}
            <div className="detail-actions">
              <button
                type="button"
                className="outline danger"
                onClick={removeRequest}
              >
                <Trash2 size={15} aria-hidden="true" /> Delete request
              </button>
            </div>
          </section>
        </aside>
      </div>
    </>
  );
}

export default function RequestRoute() {
  const { id } = useParams();
  const { requests } = useWorkspace();
  const request = requests.find((item) => item.id === id);

  if (!request) {
    return (
      <>
        <Link className="text-link back" to="/requests">
          <ArrowLeft size={15} aria-hidden="true" /> All requests
        </Link>
        <section className="panel">
          <EmptyState
            title="Request not found"
            text="This request may have been deleted, or the link is out of date."
            action={
              <Link className="text-link" to="/requests">
                Back to requests
              </Link>
            }
          />
        </section>
      </>
    );
  }

  return <RequestDetail request={request} />;
}
