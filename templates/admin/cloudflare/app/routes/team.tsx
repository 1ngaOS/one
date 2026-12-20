import { useEffect, useRef, useState, type FormEvent } from "react";
import { useLocation } from "react-router";
import {
  Check,
  Clock3,
  Mail,
  ShieldCheck,
  UserPlus,
  UsersRound,
  X,
} from "lucide-react";
import { useWorkspace } from "../lib/store";
import {
  initialsOf,
  inviteRoles,
  isValidEmail,
  ROLE_DESCRIPTIONS,
  type InviteRole,
} from "../lib/workspace-data";

export default function Team() {
  const { state, storageWarning, addInvite, removeInvite } = useWorkspace();
  const { workspace, invites } = state;
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<InviteRole>("Member");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const emailRef = useRef<HTMLInputElement>(null);
  const invitePanelRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (location.hash !== "#invite") return;
    invitePanelRef.current?.scrollIntoView({ block: "center" });
    emailRef.current?.focus({ preventScroll: true });
  }, [location.hash, location.key]);

  function handleInvite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = email.trim();
    if (!value) {
      setError("Enter an email address to invite.");
      setNotice("");
      return;
    }
    if (!isValidEmail(value)) {
      setError("Enter a valid email address, such as name@company.com.");
      setNotice("");
      return;
    }
    const normalized = value.toLowerCase();
    if (normalized === workspace.ownerEmail.trim().toLowerCase()) {
      setError("That email belongs to the workspace owner.");
      setNotice("");
      return;
    }
    const invite = addInvite(value, role);
    if (!invite) {
      setError("That email is already on the invite list.");
      setNotice("");
      return;
    }
    setEmail("");
    setError("");
    setNotice(`Invite prepared for ${invite.email} as ${invite.role}.`);
  }

  function handleRemove(id: string, inviteEmail: string) {
    removeInvite(id);
    setError("");
    setNotice(`Removed ${inviteEmail} from the team list.`);
  }

  const ownerName = workspace.ownerName.trim();
  const ownerLabel = ownerName || "Workspace owner";

  return (
    <>
      <div className="heading">
        <h1>
          Team<span>.</span>
        </h1>
        <p>
          Manage who can access {workspace.name || "this workspace"} and what
          they can do.
        </p>
      </div>

      <div className="team-grid">
        <section className="panel" aria-label="Workspace owner">
          <div className="panel-head">
            <div>
              <h2>Workspace owner</h2>
              <small>The primary contact for this workspace.</small>
            </div>
            <span className="pill pill-success">
              <ShieldCheck size={13} aria-hidden="true" /> Owner
            </span>
          </div>
          <div className="owner-card">
            <span className="avatar avatar-lg" aria-hidden="true">
              {initialsOf(workspace.ownerName, workspace.ownerEmail)}
            </span>
            <div className="owner-meta">
              <strong>{ownerLabel}</strong>
              <small>
                {workspace.ownerEmail || "No email provided"} · {workspace.role}
              </small>
            </div>
          </div>
        </section>

        <section
          className="panel"
          id="invite"
          ref={invitePanelRef}
          aria-label="Invite a teammate"
        >
          <div className="panel-head">
            <div>
              <h2>Invite a teammate</h2>
              <small>
                Add their email and choose an access role for the workspace.
              </small>
            </div>
          </div>
          <form className="invite-form" onSubmit={handleInvite} noValidate>
            <div className="invite-row">
              <label>
                Teammate email
                <input
                  ref={emailRef}
                  type="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setError("");
                    setNotice("");
                  }}
                  placeholder="teammate@company.com"
                  autoComplete="off"
                  maxLength={254}
                  required
                />
              </label>
              <label>
                Role
                <select
                  value={role}
                  onChange={(event) => {
                    setRole(event.target.value as InviteRole);
                    setNotice("");
                  }}
                >
                  {inviteRoles.map((value) => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ))}
                </select>
              </label>
              <button type="submit" className="button">
                <UserPlus size={16} aria-hidden="true" /> Add invite
              </button>
            </div>
            <p className="role-hint">
              <strong>{role}:</strong> {ROLE_DESCRIPTIONS[role]}
            </p>
            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}
            {notice && (
              <p className="form-success" role="status">
                {notice}
              </p>
            )}
            <p className="mini-note">
              Invites are stored in this browser. Connect your auth provider or
              backend to send real invitation emails.
            </p>
          </form>
        </section>
      </div>

      <section className="panel team-invites" aria-label="Pending invites">
        <div className="panel-head">
          <div>
            <h2>Pending invites</h2>
            <small>
              {invites.length === 0
                ? "No teammates invited yet."
                : `${invites.length} ${invites.length === 1 ? "invite" : "invites"} waiting to be accepted.`}
            </small>
          </div>
          <span className="pill pill-neutral">
            <UsersRound size={13} aria-hidden="true" />
            {invites.length + 1} {invites.length === 0 ? "member" : "members"}
          </span>
        </div>

        {invites.length === 0 ? (
          <div className="team-empty">
            <span className="team-empty-icon" aria-hidden="true">
              <Mail size={20} />
            </span>
            <strong>Bring your team on board</strong>
            <p>
              Invite an admin, manager or member using the form above. They will
              appear here until you remove them.
            </p>
          </div>
        ) : (
          <ul className="invite-list">
            {invites.map((invite) => (
              <li key={invite.id} className="invite-item">
                <span className="invite-avatar" aria-hidden="true">
                  {initialsOf("", invite.email)}
                </span>
                <span className="invite-details">
                  <strong>{invite.email}</strong>
                  <small>
                    <Clock3 size={12} aria-hidden="true" /> {invite.role} ·
                    Invited{" "}
                    {new Date(invite.invitedAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
                  </small>
                </span>
                <span className="pill pill-neutral">{invite.role}</span>
                <button
                  type="button"
                  className="icon-link danger"
                  aria-label={`Remove invitation for ${invite.email}`}
                  title="Remove invite"
                  onClick={() => handleRemove(invite.id, invite.email)}
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="role-guide" aria-label="Role permissions">
        {inviteRoles.map((value) => (
          <article className="panel role-card" key={value}>
            <span className="role-card-icon" aria-hidden="true">
              <Check size={15} />
            </span>
            <strong>{value}</strong>
            <p>{ROLE_DESCRIPTIONS[value]}</p>
          </article>
        ))}
      </section>

      {storageWarning && (
        <p className="page-note" role="status">
          Browser storage is unavailable. Team changes will last for this
          session only.
        </p>
      )}
    </>
  );
}
