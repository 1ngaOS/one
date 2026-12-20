import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowLeft, ArrowRight, ClipboardList, Info } from "lucide-react";
import { useWorkspace } from "../lib/store";
import {
  categories,
  isValidEmail,
  priorities,
  type RequestCategory,
  type Priority,
} from "../lib/workspace-data";

export default function NewRequest() {
  const { state, addRequest } = useWorkspace();
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [customer, setCustomer] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [category, setCategory] = useState<RequestCategory>(
    state.preferences.defaultCategory,
  );
  const [priority, setPriority] = useState<Priority>(
    state.preferences.defaultPriority,
  );
  const [error, setError] = useState("");
  const titleRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanTitle = title.trim();
    const cleanCustomer = customer.trim();
    const cleanEmail = customerEmail.trim();

    if (cleanTitle.length < 3) {
      setError("Enter a request title with at least 3 characters.");
      return;
    }
    if (!cleanCustomer) {
      setError("Add the customer name so the request can be followed up.");
      return;
    }
    if (cleanEmail && !isValidEmail(cleanEmail)) {
      setError("Enter a valid customer email address or leave it blank.");
      return;
    }

    const id = addRequest({
      title: cleanTitle,
      description: description.trim(),
      customer: cleanCustomer,
      customerEmail: cleanEmail,
      category,
      priority,
    });
    void navigate(`/requests/${id}`);
  }

  return (
    <div className="intake">
      <Link className="text-link back" to="/requests">
        <ArrowLeft size={15} aria-hidden="true" /> All requests
      </Link>

      <div className="heading intake-heading">
        <h1>
          New request<span>.</span>
        </h1>
        <p>Capture the details now and refine the status as work progresses.</p>
      </div>

      <div className="sheet-layout">
        <form className="panel flow" onSubmit={handleSubmit} noValidate>
          <div className="flow-section">
            <span className="eyebrow">Request details</span>
            <label>
              Title
              <input
                ref={titleRef}
                value={title}
                onChange={(event) => {
                  setTitle(event.target.value);
                  setError("");
                }}
                placeholder="e.g. Update billing contact"
                maxLength={120}
                required
              />
            </label>
            <label>
              Description
              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Add context, steps already taken, or anything the team should know."
                rows={5}
                maxLength={2000}
              />
            </label>
          </div>

          <div className="flow-section">
            <span className="eyebrow">Customer</span>
            <div className="field-grid">
              <label>
                Customer name
                <input
                  value={customer}
                  onChange={(event) => {
                    setCustomer(event.target.value);
                    setError("");
                  }}
                  placeholder="e.g. Northwind Studio"
                  autoComplete="organization"
                  maxLength={120}
                  required
                />
              </label>
              <label>
                Email (optional)
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(event) => {
                    setCustomerEmail(event.target.value);
                    setError("");
                  }}
                  placeholder="name@company.com"
                  autoComplete="off"
                  maxLength={254}
                />
              </label>
            </div>
          </div>

          <div className="flow-section">
            <span className="eyebrow">Triage</span>
            <div className="field-grid">
              <label>
                Category
                <select
                  value={category}
                  onChange={(event) =>
                    setCategory(event.target.value as RequestCategory)
                  }
                >
                  {categories.map((value) => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Priority
                <select
                  value={priority}
                  onChange={(event) =>
                    setPriority(event.target.value as Priority)
                  }
                >
                  {priorities.map((value) => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          <div className="actions">
            <Link className="text-link" to="/requests">
              Cancel
            </Link>
            <button className="button" type="submit">
              Create request <ArrowRight size={17} aria-hidden="true" />
            </button>
          </div>
        </form>

        <aside className="panel intake-aside">
          <span className="intake-aside-icon" aria-hidden="true">
            <ClipboardList size={22} />
          </span>
          <h2>What happens next</h2>
          <ul className="check-list">
            <li>New requests start with a New status.</li>
            <li>You are set as the owner and can reassign later.</li>
            <li>Update status, priority or details from the request page.</li>
            <li>Everything is saved in this browser for this starter.</li>
          </ul>
          <p className="mini-note">
            <Info size={14} aria-hidden="true" /> Defaults come from your
            workspace preferences. Change them any time in Settings.
          </p>
        </aside>
      </div>
    </div>
  );
}
