import { useEffect, useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router";
import {
  Check,
  Database,
  Palette,
  RotateCcw,
  Settings2,
  Trash2,
  User,
} from "lucide-react";
import {
  AccentPicker,
  DensityPicker,
  ModePicker,
} from "../components/appearance-controls";
import { AppearancePreview } from "../components/appearance-preview";
import { Toggle } from "../components/toggle";
import { useWorkspace } from "../lib/store";
import { DEFAULT_ACCENT } from "../lib/theme";
import {
  categories,
  homePages,
  isValidEmail,
  ownerRoles,
  priorities,
  type OwnerRole,
} from "../lib/workspace-data";

const tabs = [
  { id: "profile", label: "Profile", icon: User },
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "workspace", label: "Workspace", icon: Settings2 },
] as const;

type TabId = (typeof tabs)[number]["id"];

function isTabId(value: string): value is TabId {
  return tabs.some((tab) => tab.id === value);
}

function ProfileTab() {
  const { state, updateWorkspace } = useWorkspace();
  const { workspace, invites } = state;
  const [name, setName] = useState(workspace.name);
  const [ownerName, setOwnerName] = useState(workspace.ownerName);
  const [ownerEmail, setOwnerEmail] = useState(workspace.ownerEmail);
  const [role, setRole] = useState<OwnerRole>(workspace.role);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");

  useEffect(() => {
    setName(workspace.name);
    setOwnerName(workspace.ownerName);
    setOwnerEmail(workspace.ownerEmail);
    setRole(workspace.role);
  }, [workspace]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaved("");
    const cleanName = name.trim();
    const cleanOwner = ownerName.trim();
    const cleanEmail = ownerEmail.trim();

    if (cleanName.length < 2) {
      setError("Enter a workspace name with at least 2 characters.");
      return;
    }
    if (cleanOwner.length < 2) {
      setError("Enter the workspace owner's name.");
      return;
    }
    if (!isValidEmail(cleanEmail)) {
      setError("Enter a valid owner email address.");
      return;
    }
    if (invites.some((invite) => invite.email === cleanEmail.toLowerCase())) {
      setError(
        "That email is already on the invite list. Remove the invite first.",
      );
      return;
    }

    updateWorkspace({
      name: cleanName,
      ownerName: cleanOwner,
      ownerEmail: cleanEmail,
      role,
    });
    setError("");
    setSaved("Profile saved.");
  }

  return (
    <form className="panel flow pref-form" onSubmit={handleSubmit} noValidate>
      <div>
        <h2>Profile and workspace</h2>
        <p>
          These details identify who owns this workspace and appear across the
          admin console.
        </p>
      </div>
      <label>
        Workspace name
        <input
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setSaved("");
            setError("");
          }}
          maxLength={60}
          placeholder="Your workspace"
          autoComplete="organization"
          required
        />
      </label>
      <div className="field-grid">
        <label>
          Your name
          <input
            value={ownerName}
            onChange={(event) => {
              setOwnerName(event.target.value);
              setSaved("");
              setError("");
            }}
            maxLength={60}
            placeholder="Alex Morgan"
            autoComplete="name"
            required
          />
        </label>
        <label>
          Work email
          <input
            type="email"
            value={ownerEmail}
            onChange={(event) => {
              setOwnerEmail(event.target.value);
              setSaved("");
              setError("");
            }}
            maxLength={254}
            placeholder="alex@company.com"
            autoComplete="email"
            required
          />
        </label>
      </div>
      <label>
        Your role
        <select
          value={role}
          onChange={(event) => {
            setRole(event.target.value as OwnerRole);
            setSaved("");
          }}
        >
          {ownerRoles.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
      </label>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      {saved && (
        <p className="form-success" role="status">
          {saved}
        </p>
      )}
      <div className="form-actions">
        <button className="button" type="submit">
          Save profile
        </button>
      </div>
      <div className="settings-meta">
        <div className="settings-meta-row">
          <span>
            <strong>Access role</strong>
            <small>Shown to teammates across the workspace.</small>
          </span>
          <span className="pill pill-neutral">{workspace.role}</span>
        </div>
        <div className="settings-meta-row">
          <span>
            <strong>Workspace ID</strong>
            <small>Local starter workspace stored in this browser.</small>
          </span>
          <span className="settings-code">
            {workspace.name
              ? workspace.name
                  .toLowerCase()
                  .replace(/[^a-z0-9]+/g, "-")
                  .replace(/^-+|-+$/g, "")
                  .slice(0, 24) || "workspace"
              : "workspace"}
          </span>
        </div>
      </div>
    </form>
  );
}

function AppearanceTab() {
  const { state, updateAppearance, updatePreferences } = useWorkspace();
  const { appearance, preferences, workspace } = state;

  return (
    <div className="settings-two-col">
      <div className="settings-stack">
        <section className="panel flow pref-form">
          <div>
            <h2>Brand color</h2>
            <p>
              Pick a preset or a custom hex value. The accent updates buttons,
              links, charts and highlights right away.
            </p>
          </div>
          <AccentPicker
            accent={appearance.accent}
            onChange={(accent) => updateAppearance({ accent })}
          />
          <button
            type="button"
            className="text-link"
            onClick={() =>
              updateAppearance({ accent: DEFAULT_ACCENT, mode: "light" })
            }
          >
            <RotateCcw size={14} aria-hidden="true" /> Reset colors to default
          </button>
        </section>

        <section className="panel flow pref-form">
          <div>
            <h2>Theme and layout</h2>
            <p>
              Choose a color theme and how densely request lists should display.
            </p>
          </div>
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
              {homePages.map((page) => (
                <option key={page} value={page}>
                  {page === "/" ? "Overview dashboard" : "Requests list"}
                </option>
              ))}
            </select>
          </label>
          <p className="mini-note">
            The start page opens from the workspace logo and after guided setup.
          </p>
        </section>
      </div>

      <aside className="settings-preview">
        <span className="field-label">Live preview</span>
        <AppearancePreview workspaceName={workspace.name} />
        <p className="mini-note">
          Colors, theme and density apply instantly and are remembered on this
          device.
        </p>
      </aside>
    </div>
  );
}

function WorkspaceTab() {
  const {
    state,
    updatePreferences,
    restartOnboarding,
    resetSamples,
    resetWorkspace,
  } = useWorkspace();
  const navigate = useNavigate();
  const { preferences } = state;
  const [notice, setNotice] = useState("");

  function handleRestart() {
    if (
      window.confirm(
        "Restart the guided setup? Your requests, team and workspace details are kept.",
      )
    ) {
      restartOnboarding();
      void navigate("/");
    }
  }

  function handleResetSamples() {
    resetSamples();
    setNotice("Sample requests restored.");
  }

  function handleResetWorkspace() {
    if (
      window.confirm(
        "Reset the workspace? This clears requests, invites, workspace details and appearance settings in this browser.",
      )
    ) {
      resetWorkspace();
      void navigate("/");
    }
  }

  return (
    <div className="settings-stack">
      <section className="panel flow pref-form">
        <div>
          <h2>Workflow defaults</h2>
          <p>Applied automatically when you create a new request.</p>
        </div>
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
          label="New request notifications"
          hint="Show a quick alert shortcut in the top bar when requests need attention."
          checked={preferences.notifications}
          onChange={(notifications) => updatePreferences({ notifications })}
        />
        <Toggle
          label="Show sample requests"
          hint="Include the example requests, customers and chart data in this workspace."
          checked={preferences.showSamples}
          onChange={(showSamples) => updatePreferences({ showSamples })}
        />
        <div className="form-actions split">
          <button
            type="button"
            className="outline"
            onClick={handleResetSamples}
          >
            <RotateCcw size={15} aria-hidden="true" /> Reset sample data
          </button>
        </div>
        {notice && (
          <p className="form-success" role="status">
            <Check size={14} aria-hidden="true" /> {notice}
          </p>
        )}
      </section>

      <section className="panel flow pref-form">
        <div>
          <h2>Guided setup</h2>
          <p>
            Walk through workspace details, colors, appearance and team invites
            again without losing your data.
          </p>
        </div>
        <div className="form-actions split">
          <button type="button" className="outline" onClick={handleRestart}>
            <RotateCcw size={15} aria-hidden="true" /> Restart onboarding
          </button>
        </div>
      </section>

      <section className="panel flow pref-form danger-zone">
        <div>
          <h2>Reset workspace</h2>
          <p>
            Start over with a clean browser workspace. This removes all local
            requests, invites and saved preferences.
          </p>
        </div>
        <div className="form-actions split">
          <button
            type="button"
            className="outline danger"
            onClick={handleResetWorkspace}
          >
            <Trash2 size={15} aria-hidden="true" /> Reset workspace
          </button>
        </div>
      </section>
    </div>
  );
}

export default function Settings() {
  const location = useLocation();
  const navigate = useNavigate();
  const hash = location.hash.slice(1);
  const [activeTab, setActiveTab] = useState<TabId>(
    isTabId(hash) ? hash : "profile",
  );

  useEffect(() => {
    if (isTabId(hash)) setActiveTab(hash);
    else if (!hash) setActiveTab("profile");
  }, [hash]);

  function selectTab(id: TabId) {
    setActiveTab(id);
    void navigate(`/settings#${id}`, { replace: true });
  }

  return (
    <>
      <div className="heading">
        <h1>
          Settings<span>.</span>
        </h1>
        <p>
          Manage your profile, live color customization, theme preferences and
          workspace defaults.
        </p>
      </div>

      <div
        className="settings-tabs"
        role="tablist"
        aria-label="Settings sections"
      >
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            id={`tab-${id}`}
            type="button"
            role="tab"
            aria-selected={activeTab === id}
            aria-controls={`panel-${id}`}
            className={`settings-tab${activeTab === id ? " active" : ""}`}
            onClick={() => selectTab(id)}
          >
            <Icon size={16} aria-hidden="true" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      <div className="settings-panels">
        {activeTab === "profile" && (
          <section
            id="panel-profile"
            role="tabpanel"
            aria-labelledby="tab-profile"
          >
            <ProfileTab />
          </section>
        )}
        {activeTab === "appearance" && (
          <section
            id="panel-appearance"
            role="tabpanel"
            aria-labelledby="tab-appearance"
          >
            <div className="settings-banner">
              <span className="settings-banner-icon" aria-hidden="true">
                <Palette size={18} />
              </span>
              <div>
                <strong>Make it yours</strong>
                <p>
                  Every color and theme change is applied live to the sidebar,
                  charts, badges and onboarding.
                </p>
              </div>
            </div>
            <AppearanceTab />
          </section>
        )}
        {activeTab === "workspace" && (
          <section
            id="panel-workspace"
            role="tabpanel"
            aria-labelledby="tab-workspace"
          >
            <WorkspaceTab />
          </section>
        )}
      </div>

      <p className="page-note">
        <Database size={14} aria-hidden="true" /> This starter stores workspace
        data in your browser so you can explore every feature without a backend.
      </p>
    </>
  );
}
