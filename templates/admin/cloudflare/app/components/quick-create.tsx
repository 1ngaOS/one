import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import { ClipboardPlus, Palette, Plus, UserPlus } from "lucide-react";

const actions = [
  { to: "/requests/new", label: "New request", icon: ClipboardPlus },
  { to: "/team#invite", label: "Invite teammate", icon: UserPlus },
  { to: "/settings#appearance", label: "Customize colors", icon: Palette },
];

export function QuickCreateFab() {
  const [open, setOpen] = useState(false);
  const { pathname, hash } = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [pathname, hash]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <>
      {open && (
        <div
          className="fab-backdrop"
          aria-hidden="true"
          onClick={() => setOpen(false)}
        />
      )}
      <div
        className={`fab-dial${open ? " open" : ""}`}
        role="group"
        aria-label="Quick create"
      >
        {open && (
          <div className="fab-actions" role="menu" aria-label="Quick actions">
            {actions.map(({ to, label, icon: Icon }, index) => (
              <Link
                key={to}
                to={to}
                role="menuitem"
                className="fab-item"
                style={{
                  animationDelay: `${(actions.length - 1 - index) * 45}ms`,
                }}
                onClick={() => setOpen(false)}
              >
                <span className="fab-label">{label}</span>
                <span className="fab-mini" aria-hidden="true">
                  <Icon size={18} />
                </span>
              </Link>
            ))}
          </div>
        )}
        <button
          type="button"
          className={`request-fab${open ? " open" : ""}`}
          aria-label={open ? "Close quick actions" : "Quick actions"}
          aria-expanded={open}
          aria-haspopup="menu"
          onClick={() => setOpen((value) => !value)}
        >
          <Plus size={25} aria-hidden="true" />
        </button>
      </div>
    </>
  );
}
