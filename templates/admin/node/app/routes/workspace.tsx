import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router";
import {
  Bell,
  CalendarDays,
  ChevronRight,
  ClipboardList,
  LayoutGrid,
  Palette,
  PanelLeft,
  RotateCcw,
  Settings,
  User,
  Users,
  UsersRound,
  X,
} from "lucide-react";
import { AppLoader } from "../components/app-loader";
import { BrandMark } from "../components/brand";
import { Onboarding } from "../components/onboarding";
import { QuickCreateFab } from "../components/quick-create";
import { DEFAULT_BRAND_NAME } from "../lib/app-info";
import { useWorkspace } from "../lib/store";
import { formatLongDate, initialsOf } from "../lib/workspace-data";

const navigation = [
  { to: "/", label: "Overview", icon: LayoutGrid, end: true },
  { to: "/requests", label: "Requests", icon: ClipboardList, end: false },
  { to: "/customers", label: "Customers", icon: UsersRound, end: false },
  { to: "/team", label: "Team", icon: Users, end: false },
  { to: "/settings", label: "Settings", icon: Settings, end: false },
];

const mobileNavigation = [
  { to: "/", label: "Overview", icon: LayoutGrid, end: true },
  { to: "/requests", label: "Requests", icon: ClipboardList, end: false },
  { to: "/customers", label: "Customers", icon: UsersRound, end: false },
  { to: "/settings", label: "Settings", icon: Settings, end: false },
];

function titleForPath(pathname: string): string {
  if (pathname === "/") return "Overview";
  if (pathname === "/requests") return "Requests";
  if (pathname === "/requests/new") return "New request";
  if (pathname.startsWith("/requests/")) return "Request details";
  if (pathname === "/customers") return "Customers";
  if (pathname === "/team") return "Team";
  if (pathname === "/settings") return "Settings";
  return "Overview";
}

function WorkspaceShell() {
  const {
    state,
    newRequestCount,
    storageWarning,
    updateAppearance,
    restartOnboarding,
  } = useWorkspace();
  const { workspace, appearance, preferences } = state;
  const location = useLocation();
  const navigate = useNavigate();
  const pathname = location.pathname.replace(/\/+$/, "") || "/";
  const [collapsed, setCollapsed] = useState(appearance.sidebarCollapsed);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setCollapsed(appearance.sidebarCollapsed);
  }, [appearance.sidebarCollapsed]);

  useEffect(() => {
    setUserMenuOpen(false);
    setMobileNavOpen(false);
  }, [pathname, location.hash]);

  useEffect(() => {
    if (!userMenuOpen && !mobileNavOpen) return;
    function onPointerDown(event: PointerEvent) {
      if (userMenuOpen && !menuRef.current?.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setUserMenuOpen(false);
        setMobileNavOpen(false);
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [userMenuOpen, mobileNavOpen]);

  function toggleSidebar() {
    const next = !collapsed;
    setCollapsed(next);
    updateAppearance({ sidebarCollapsed: next });
  }

  function handleRestartOnboarding() {
    setUserMenuOpen(false);
    if (
      window.confirm(
        "Restart the guided setup? Your requests, team and workspace details are kept.",
      )
    ) {
      restartOnboarding();
      void navigate("/");
    }
  }

  const title = titleForPath(pathname);
  const date = formatLongDate();
  const ownerLabel = workspace.ownerName.trim() || "Workspace owner";

  return (
    <>
      <title>{`${title} · ${DEFAULT_BRAND_NAME} Admin`}</title>
      <div
        className={`shell${collapsed ? " collapsed" : ""}${
          preferences.compact ? " compact" : ""
        }${mobileNavOpen ? " mobile-nav-open" : ""}`}
      >
        {mobileNavOpen && (
          <div
            className="mobile-nav-backdrop"
            aria-hidden="true"
            onClick={() => setMobileNavOpen(false)}
          />
        )}
        <aside className="sidebar" id="sidebar">
          <div className="sidebar-head">
            <Link
              className="brand"
              to={preferences.home}
              aria-label={`${DEFAULT_BRAND_NAME} start page`}
              onClick={() => setMobileNavOpen(false)}
            >
              <BrandMark />
              <span>
                {DEFAULT_BRAND_NAME}
                <small>Admin console</small>
              </span>
            </Link>
            <button
              type="button"
              className="mobile-nav-close"
              aria-label="Close navigation menu"
              onClick={() => setMobileNavOpen(false)}
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>
          <nav aria-label="Workspace">
            <p className="side-label" title={workspace.name}>
              {workspace.name || "Workspace"}
            </p>
            {navigation.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `side-link${isActive ? " active" : ""}`
                }
                title={label}
                aria-label={label}
                onClick={() => setMobileNavOpen(false)}
              >
                <Icon size={20} aria-hidden="true" />
                <span>{label}</span>
                {to === "/requests" && newRequestCount > 0 && (
                  <span className="count">{newRequestCount}</span>
                )}
              </NavLink>
            ))}
          </nav>
          <Link
            className="profile"
            to="/settings#profile"
            title="Profile and workspace preferences"
            onClick={() => setMobileNavOpen(false)}
          >
            <span className="avatar" aria-hidden="true">
              {initialsOf(workspace.ownerName, workspace.ownerEmail)}
            </span>
            <span>
              {ownerLabel}
              <small>{workspace.role}</small>
            </span>
            <ChevronRight size={18} aria-hidden="true" />
          </Link>
        </aside>

        <main>
          <header className="topbar">
            <button
              type="button"
              className={`mobile-menu-btn${mobileNavOpen ? " open" : ""}`}
              aria-controls="sidebar"
              aria-expanded={mobileNavOpen}
              aria-label={
                mobileNavOpen ? "Close navigation menu" : "Open navigation menu"
              }
              onClick={() => setMobileNavOpen((open) => !open)}
            >
              <span className="hamburger-bars" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
            </button>
            <button
              type="button"
              className="collapse"
              aria-controls="sidebar"
              aria-expanded={!collapsed}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              onClick={toggleSidebar}
            >
              <PanelLeft size={19} aria-hidden="true" />
            </button>
            <Link className="crumb" to={preferences.home}>
              Workspace
            </Link>
            <ChevronRight className="crumb" size={15} aria-hidden="true" />
            <div className="page-name">
              <strong>{title}</strong>
              <span className="data-source" title={workspace.name}>
                {workspace.name || "Local workspace"}
              </span>
            </div>
            <span className="date">
              <CalendarDays size={16} aria-hidden="true" />
              {date}
            </span>
            {preferences.notifications && (
              <Link
                className="icon-button"
                to="/requests?status=New"
                aria-label={`${newRequestCount} new requests`}
                title="New requests"
              >
                <Bell size={18} aria-hidden="true" />
                {newRequestCount > 0 && (
                  <span className="notif-dot" aria-hidden="true">
                    {newRequestCount > 99 ? "99+" : newRequestCount}
                  </span>
                )}
              </Link>
            )}
            <div className="user-menu" ref={menuRef}>
              <button
                type="button"
                className="user-menu-trigger"
                aria-haspopup="menu"
                aria-expanded={userMenuOpen}
                aria-label="Account menu"
                onClick={() => setUserMenuOpen((open) => !open)}
              >
                <User size={19} aria-hidden="true" />
              </button>
              {userMenuOpen && (
                <div
                  className="user-menu-dropdown"
                  role="menu"
                  aria-label="Account menu"
                >
                  <Link
                    className="user-menu-item"
                    role="menuitem"
                    to="/settings#profile"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    <User size={16} aria-hidden="true" />
                    <span>Profile</span>
                  </Link>
                  <Link
                    className="user-menu-item"
                    role="menuitem"
                    to="/settings#appearance"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    <Palette size={16} aria-hidden="true" />
                    <span>Appearance</span>
                  </Link>
                  <Link
                    className="user-menu-item"
                    role="menuitem"
                    to="/settings#workspace"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    <Settings size={16} aria-hidden="true" />
                    <span>Workspace settings</span>
                  </Link>
                  <div className="user-menu-divider" role="separator" />
                  <button
                    type="button"
                    className="user-menu-item user-menu-danger"
                    role="menuitem"
                    onClick={handleRestartOnboarding}
                  >
                    <RotateCcw size={16} aria-hidden="true" />
                    <span>Restart onboarding</span>
                  </button>
                </div>
              )}
            </div>
          </header>
          <div className="content">
            {storageWarning && (
              <p className="storage-banner" role="status">
                Browser storage is unavailable. Changes will not persist after a
                refresh.
              </p>
            )}
            <Outlet />
          </div>
          {pathname !== "/requests/new" && <QuickCreateFab />}
        </main>

        <nav className="mobile-bottom-nav" aria-label="Quick navigation">
          {mobileNavigation.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `mobile-bottom-link${isActive ? " active" : ""}`
              }
              aria-label={label}
            >
              <span className="mobile-bottom-icon">
                <Icon size={20} aria-hidden="true" />
                {to === "/requests" && newRequestCount > 0 && (
                  <span className="mobile-bottom-badge">
                    {newRequestCount > 99 ? "99+" : newRequestCount}
                  </span>
                )}
              </span>
              <span className="mobile-bottom-label">{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </>
  );
}

export default function WorkspaceLayout() {
  const { hydrated, state } = useWorkspace();

  if (!hydrated) {
    return <AppLoader full label="Loading workspace…" />;
  }
  if (!state.onboardingComplete) {
    return <Onboarding />;
  }
  return <WorkspaceShell />;
}
