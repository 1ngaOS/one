import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { useNavigate } from "react-router";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  LockKeyhole,
  Mail,
  Palette,
  ShieldCheck,
  Sparkles,
  UserPlus,
  X,
} from "lucide-react";
import { DEFAULT_BRAND_NAME } from "../lib/app-info";
import { normalizeHex } from "../lib/theme";
import { useWorkspace } from "../lib/store";
import {
  categories,
  inviteRoles,
  isValidEmail,
  ownerRoles,
  priorities,
  type InviteRole,
} from "../lib/workspace-data";
import { AccentPicker, DensityPicker, ModePicker } from "./appearance-controls";
import { AppearancePreview } from "./appearance-preview";
import { BrandMark } from "./brand";
import { Toggle } from "./toggle";

const steps = [
  {
    label: "Workspace",
    title: "Name your workspace",
    description:
      "Tell us who is setting things up. This becomes the home base for your team and requests.",
  },
  {
    label: "Brand color",
    title: "Choose your signature color",
    description:
      "Pick a preset or enter a custom hex value. Every accent across the workspace updates instantly.",
  },
  {
    label: "Appearance",
    title: "Set the look and feel",
    description:
      "Choose how the workspace looks and how densely lists should display. You can adjust this later.",
  },
  {
    label: "Workflow",
    title: "Set the ground rules",
    description:
      "Choose the default values for new requests and decide whether to start with example data.",
  },
  {
    label: "Invite team",
    title: "Build your team",
    description:
      "Invite a few teammates now, or leave this empty and add them later from the Team page.",
  },
  {
    label: "Review",
    title: "Ready to launch",
    description:
      "Give everything a quick check before opening your new workspace.",
  },
] as const;

const LAST_STEP = steps.length - 1;

const modeLabels = {
  light: "Light",
  dark: "Dark",
  system: "System",
} as const;

function Gauge({ step, total }: { step: number; total: number }) {
  const fraction = (step + 1) / total;
  return (
    <div
      className="setup-gauge"
      role="img"
      aria-label={`Setup progress: step ${step + 1} of ${total}`}
    >
      <svg viewBox="0 0 300 210" aria-hidden="true">
        <defs>
          <linearGradient id="setup-gauge-gradient" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" className="gauge-stop-a" />
            <stop offset="1" className="gauge-stop-b" />
          </linearGradient>
        </defs>
        <g transform="rotate(150 150 145)" fill="none" strokeLinecap="round">
          <circle
            cx="150"
            cy="145"
            r="108"
            pathLength="360"
            stroke="#33353d"
            strokeWidth="7"
            strokeDasharray="240 360"
          />
          <circle
            className="gauge-progress"
            cx="150"
            cy="145"
            r="108"
            pathLength="360"
            stroke="url(#setup-gauge-gradient)"
            strokeWidth="7"
            strokeDasharray={`${240 * fraction} 360`}
          />
        </g>
        {Array.from({ length: 61 }, (_, index) => (
          <path
            key={index}
            transform={`rotate(${index * 4 - 120} 150 145)`}
            d={`M150 16v${index % 5 ? 5 : 10}`}
            strokeWidth={index % 5 ? 1 : 2}
            className={index <= fraction * 60 ? "gauge-tick on" : "gauge-tick"}
          />
        ))}
        <circle
          cx="150"
          cy="145"
          r="94"
          fill="none"
          stroke="#fcfdff1a"
          strokeDasharray="1 6"
        />
      </svg>
      <div aria-hidden="true">
        <b>{String(step + 1).padStart(2, "0")}</b>
        <span> OF {String(total).padStart(2, "0")}</span>
      </div>
    </div>
  );
}

function SetupFrame({ step, children }: { step: number; children: ReactNode }) {
  return (
    <main className="setup">
      <title>{`${steps[step].label} · Workspace setup · ${DEFAULT_BRAND_NAME}`}</title>
      <header className="setup-bar">
        <div className="brand">
          <BrandMark />
          <span>
            {DEFAULT_BRAND_NAME}
            <small>Admin console</small>
          </span>
        </div>
        <span className="secure">
          <LockKeyhole size={14} aria-hidden="true" /> Guided setup
        </span>
      </header>
      <div className="setup-shell">
        <aside className="setup-rail">
          <h2>
            Workspace setup<span>.</span>
          </h2>
          <Gauge step={step} total={steps.length} />
          <ol aria-label="Workspace setup steps">
            {steps.map((item, index) => (
              <li
                key={item.label}
                aria-current={index === step ? "step" : undefined}
                className={index < step ? "finished" : ""}
              >
                <i aria-hidden="true">
                  {index < step ? <Check size={13} /> : index + 1}
                </i>
                {item.label}
              </li>
            ))}
          </ol>
        </aside>
        <div className="setup-stage">
          <div key={step} className="setup-content">
            <span className="eyebrow">
              Step {step + 1} / {steps.length} &nbsp;·&nbsp; {steps[step].label}
            </span>
            {children}
          </div>
        </div>
      </div>
      <footer>
        <ShieldCheck size={16} aria-hidden="true" /> Your answers stay in this
        browser. You can change them later in Settings.
      </footer>
    </main>
  );
}

export function Onboarding() {
  const {
    state,
    storageWarning,
    updateWorkspace,
    updateAppearance,
    updatePreferences,
    addInvite,
    removeInvite,
    completeOnboarding,
  } = useWorkspace();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<InviteRole>("Member");
  const [inviteError, setInviteError] = useState("");

  const { workspace, appearance, preferences, invites } = state;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [step]);

  function go(nextStep: number) {
    setError("");
    setInviteError("");
    setStep(nextStep);
  }

  function addTeammate() {
    const email = inviteEmail.trim();
    if (!email) {
      setInviteError("Enter an email address first.");
      return false;
    }
    if (!isValidEmail(email)) {
      setInviteError("Enter a valid email address.");
      return false;
    }
    if (
      email.toLowerCase() === workspace.ownerEmail.trim().toLowerCase() ||
      invites.some((invite) => invite.email === email.toLowerCase())
    ) {
      setInviteError("That email is already on the team list.");
      return false;
    }
    const invite = addInvite(email, inviteRole);
    if (!invite) {
      setInviteError("That email is already on the team list.");
      return false;
    }
    setInviteEmail("");
    setInviteError("");
    return true;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (step === 0) {
      const name = workspace.name.trim();
      const ownerName = workspace.ownerName.trim();
      const ownerEmail = workspace.ownerEmail.trim();
      if (name.length < 2) {
        setError("Enter a workspace name with at least 2 characters.");
        return;
      }
      if (ownerName.length < 2) {
        setError("Enter your name so teammates know who owns the workspace.");
        return;
      }
      if (!isValidEmail(ownerEmail)) {
        setError("Enter a valid work email address.");
        return;
      }
      updateWorkspace({ name, ownerName, ownerEmail });
      go(1);
      return;
    }

    if (step === 1) {
      if (!normalizeHex(appearance.accent)) {
        setError("Choose a valid accent color before continuing.");
        return;
      }
      go(2);
      return;
    }

    if (step === 4) {
      if (inviteEmail.trim() && !addTeammate()) return;
      go(5);
      return;
    }

    if (step === 5) {
      completeOnboarding();
      void navigate(preferences.home, { replace: true });
      return;
    }

    go(Math.min(step + 1, LAST_STEP));
  }

  return (
    <SetupFrame step={step}>
      <form className="flow" onSubmit={handleSubmit} noValidate>
        <div>
          <h1>
            {steps[step].title}
            <span>.</span>
          </h1>
          <p>{steps[step].description}</p>
        </div>

        {storageWarning && (
          <p className="form-warning" role="status">
            Browser storage is unavailable. Setup and changes will last for this
            session only.
          </p>
        )}

        {step === 0 && (
          <>
            <label>
              Workspace name
              <input
                value={workspace.name}
                onChange={(event) =>
                  updateWorkspace({ name: event.target.value })
                }
                placeholder="e.g. Northstar Studio"
                autoComplete="organization"
                maxLength={60}
              />
            </label>
            <div className="field-grid">
              <label>
                Your name
                <input
                  value={workspace.ownerName}
                  onChange={(event) =>
                    updateWorkspace({ ownerName: event.target.value })
                  }
                  placeholder="Alex Morgan"
                  autoComplete="name"
                  maxLength={60}
                />
              </label>
              <label>
                Work email
                <input
                  type="email"
                  value={workspace.ownerEmail}
                  onChange={(event) =>
                    updateWorkspace({ ownerEmail: event.target.value })
                  }
                  placeholder="alex@company.com"
                  autoComplete="email"
                  maxLength={254}
                />
              </label>
            </div>
            <label>
              Your role
              <select
                value={workspace.role}
                onChange={(event) =>
                  updateWorkspace({
                    role: event.target.value as typeof workspace.role,
                  })
                }
              >
                {ownerRoles.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </label>
          </>
        )}

        {step === 1 && (
          <>
            <AccentPicker
              accent={appearance.accent}
              onChange={(accent) => updateAppearance({ accent })}
            />
            <AppearancePreview workspaceName={workspace.name} />
          </>
        )}

        {step === 2 && (
          <>
            <div className="flow-section">
              <span className="field-label">Color theme</span>
              <ModePicker
                value={appearance.mode}
                onChange={(mode) => updateAppearance({ mode })}
              />
            </div>
            <div className="flow-section">
              <span className="field-label">List density</span>
              <DensityPicker
                compact={preferences.compact}
                onChange={(compact) => updatePreferences({ compact })}
              />
            </div>
            <label>
              Start page
              <select
                value={preferences.home}
                onChange={(event) =>
                  updatePreferences({
                    home: event.target.value as typeof preferences.home,
                  })
                }
              >
                <option value="/">Overview dashboard</option>
                <option value="/requests">Requests list</option>
              </select>
            </label>
          </>
        )}

        {step === 3 && (
          <>
            <div className="field-grid">
              <label>
                Default category
                <select
                  value={preferences.defaultCategory}
                  onChange={(event) =>
                    updatePreferences({
                      defaultCategory: event.target
                        .value as typeof preferences.defaultCategory,
                    })
                  }
                >
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Default priority
                <select
                  value={preferences.defaultPriority}
                  onChange={(event) =>
                    updatePreferences({
                      defaultPriority: event.target
                        .value as typeof preferences.defaultPriority,
                    })
                  }
                >
                  {priorities.map((priority) => (
                    <option key={priority} value={priority}>
                      {priority}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <Toggle
              label="Load sample requests"
              hint="Start with a realistic set of requests, customers, charts and activity."
              checked={preferences.showSamples}
              onChange={(showSamples) => updatePreferences({ showSamples })}
            />
            <Toggle
              label="New request notifications"
              hint="Show a quick alert shortcut in the top bar when requests need attention."
              checked={preferences.notifications}
              onChange={(notifications) => updatePreferences({ notifications })}
            />
          </>
        )}

        {step === 4 && (
          <>
            <div className="invite-row">
              <label>
                Teammate email
                <input
                  type="email"
                  value={inviteEmail}
                  onChange={(event) => {
                    setInviteEmail(event.target.value);
                    setInviteError("");
                  }}
                  placeholder="teammate@company.com"
                  autoComplete="off"
                  maxLength={254}
                />
              </label>
              <label>
                Role
                <select
                  value={inviteRole}
                  onChange={(event) =>
                    setInviteRole(event.target.value as InviteRole)
                  }
                >
                  {inviteRoles.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                className="outline add-invite"
                onClick={addTeammate}
              >
                <UserPlus size={16} aria-hidden="true" /> Add
              </button>
            </div>
            {inviteError && (
              <p className="form-error" role="alert">
                {inviteError}
              </p>
            )}
            {invites.length > 0 ? (
              <ul className="invite-list" aria-label="Invited teammates">
                {invites.map((invite) => (
                  <li key={invite.id} className="invite-item">
                    <span className="invite-avatar" aria-hidden="true">
                      <Mail size={15} />
                    </span>
                    <span className="invite-details">
                      <strong>{invite.email}</strong>
                      <small>{invite.role} · Invited</small>
                    </span>
                    <button
                      type="button"
                      className="icon-link"
                      aria-label={`Remove invitation for ${invite.email}`}
                      onClick={() => removeInvite(invite.id)}
                    >
                      <X size={16} aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="form-empty">
                No teammates added yet. Continue to finish setup and invite
                people from the Team page whenever you are ready.
              </p>
            )}
            <p className="mini-note">
              Invitations are stored locally in this starter. Connect your
              backend or auth provider to deliver invite emails.
            </p>
          </>
        )}

        {step === 5 && (
          <>
            <div className="review-grid">
              <div className="review-card">
                <div className="review-head">
                  <span className="review-icon">
                    <Building2 size={16} aria-hidden="true" />
                  </span>
                  <strong>Workspace</strong>
                  <button
                    type="button"
                    className="text-link review-edit"
                    onClick={() => go(0)}
                  >
                    Edit
                  </button>
                </div>
                <div className="review-row">
                  <span>Name</span>
                  <strong>{workspace.name}</strong>
                </div>
                <div className="review-row">
                  <span>Owner</span>
                  <strong>
                    {workspace.ownerName} · {workspace.role}
                  </strong>
                </div>
                <div className="review-row">
                  <span>Email</span>
                  <strong>{workspace.ownerEmail}</strong>
                </div>
              </div>

              <div className="review-card">
                <div className="review-head">
                  <span className="review-icon">
                    <Palette size={16} aria-hidden="true" />
                  </span>
                  <strong>Brand & appearance</strong>
                  <button
                    type="button"
                    className="text-link review-edit"
                    onClick={() => go(1)}
                  >
                    Edit
                  </button>
                </div>
                <div className="review-row">
                  <span>Accent</span>
                  <strong className="review-color">
                    <i
                      className="color-swatch"
                      style={{ background: appearance.accent }}
                    />
                    {appearance.accent}
                  </strong>
                </div>
                <div className="review-row">
                  <span>Theme</span>
                  <strong>{modeLabels[appearance.mode]}</strong>
                </div>
                <div className="review-row">
                  <span>Layout</span>
                  <strong>
                    {preferences.compact ? "Compact" : "Comfortable"} ·{" "}
                    {preferences.home === "/" ? "Overview" : "Requests"} start
                  </strong>
                </div>
              </div>

              <div className="review-card span-two">
                <div className="review-head">
                  <span className="review-icon">
                    <Sparkles size={16} aria-hidden="true" />
                  </span>
                  <strong>Workflow & team</strong>
                  <button
                    type="button"
                    className="text-link review-edit"
                    onClick={() => go(3)}
                  >
                    Edit
                  </button>
                </div>
                <div className="review-row">
                  <span>New requests start as</span>
                  <strong>
                    {preferences.defaultCategory} ·{" "}
                    {preferences.defaultPriority} priority
                  </strong>
                </div>
                <div className="review-row">
                  <span>Sample data</span>
                  <strong>
                    {preferences.showSamples
                      ? "Included for the first look"
                      : "Off — start with an empty workspace"}
                  </strong>
                </div>
                <div className="review-row">
                  <span>Team invites</span>
                  <strong>
                    {invites.length === 0
                      ? "None yet"
                      : `${invites.length} teammate${invites.length === 1 ? "" : "s"}`}
                  </strong>
                </div>
                {invites.length > 0 && (
                  <div className="review-invites">
                    {invites.map((invite) => (
                      <span key={invite.id}>
                        {invite.email} <small>{invite.role}</small>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <ul className="review-features" aria-label="Included features">
              <li>
                <Check size={14} aria-hidden="true" /> Overview trends
              </li>
              <li>
                <Check size={14} aria-hidden="true" /> Request workflow
              </li>
              <li>
                <Check size={14} aria-hidden="true" /> Customer directory
              </li>
              <li>
                <Check size={14} aria-hidden="true" /> Team access
              </li>
              <li>
                <Check size={14} aria-hidden="true" /> Live color themes
              </li>
            </ul>
          </>
        )}

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <div className="setup-actions">
          {step > 0 && (
            <button
              type="button"
              className="text-link"
              onClick={() => go(step - 1)}
            >
              <ArrowLeft size={16} aria-hidden="true" /> Back
            </button>
          )}
          <button className="button" type="submit">
            {step === LAST_STEP ? (
              <>
                Launch workspace <Sparkles size={18} aria-hidden="true" />
              </>
            ) : (
              <>
                Continue <ArrowRight size={18} aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      </form>
    </SetupFrame>
  );
}
