import { useMemo, useState } from "react";
import { Link } from "react-router";
import { ChevronRight, Mail, Search, UsersRound } from "lucide-react";
import { EmptyState } from "../components/request-list";
import { useWorkspace } from "../lib/store";
import { initialsOf, type AdminRequest } from "../lib/workspace-data";

type CustomerSummary = {
  key: string;
  name: string;
  email: string;
  requests: number;
  completed: number;
  open: number;
  latestAt: string;
};

function summarizeCustomers(requests: AdminRequest[]): CustomerSummary[] {
  const grouped = new Map<string, CustomerSummary>();

  for (const request of requests) {
    const name = request.customer.trim() || "Unnamed customer";
    const email = request.customerEmail.trim().toLowerCase();
    const key = email || name.toLowerCase();
    const existing = grouped.get(key);
    if (existing) {
      existing.requests += 1;
      if (request.status === "Completed") existing.completed += 1;
      else existing.open += 1;
      if (!existing.email && email) existing.email = email;
      if (request.createdAt > existing.latestAt)
        existing.latestAt = request.createdAt;
    } else {
      grouped.set(key, {
        key,
        name,
        email,
        requests: 1,
        completed: request.status === "Completed" ? 1 : 0,
        open: request.status === "Completed" ? 0 : 1,
        latestAt: request.createdAt,
      });
    }
  }

  return Array.from(grouped.values()).sort((first, second) =>
    first.name.localeCompare(second.name),
  );
}

export default function Customers() {
  const { requests } = useWorkspace();
  const [query, setQuery] = useState("");
  const customers = useMemo(() => summarizeCustomers(requests), [requests]);
  const search = query.trim().toLowerCase();
  const filtered = customers.filter(
    (customer) =>
      !search ||
      customer.name.toLowerCase().includes(search) ||
      customer.email.toLowerCase().includes(search),
  );

  return (
    <>
      <div className="heading">
        <h1>
          Customers<span>.</span>
        </h1>
        <p>
          Everyone who has submitted a request. Select a customer to review
          their history.
        </p>
      </div>

      <div className="filters">
        <label className="search">
          <Search size={17} aria-hidden="true" />
          <input
            type="search"
            aria-label="Search customers"
            placeholder="Search by name or email"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        {search && (
          <button
            type="button"
            className="filter-chip"
            onClick={() => setQuery("")}
          >
            {filtered.length} of {customers.length} customers ×
          </button>
        )}
      </div>

      <section className="panel" aria-label="Customer list">
        {filtered.length === 0 ? (
          <EmptyState
            title={
              customers.length === 0
                ? "No customers yet"
                : "No customers match your search"
            }
            text={
              customers.length === 0
                ? "Customers appear here as soon as you create a request."
                : "Try a different name or email address."
            }
            action={
              customers.length === 0 ? (
                <Link className="text-link" to="/requests/new">
                  Create your first request
                </Link>
              ) : (
                <button
                  type="button"
                  className="text-link"
                  onClick={() => setQuery("")}
                >
                  Clear search
                </button>
              )
            }
          />
        ) : (
          <div className="customer-list">
            {filtered.map((customer) => (
              <Link
                key={customer.key}
                className="customer-row"
                to={`/requests?customer=${encodeURIComponent(customer.name)}`}
              >
                <span className="avatar" aria-hidden="true">
                  {initialsOf(customer.name, customer.email)}
                </span>
                <span className="customer-main">
                  <strong>{customer.name}</strong>
                  <small>
                    {customer.email ? (
                      <>
                        <Mail size={12} aria-hidden="true" /> {customer.email}
                      </>
                    ) : (
                      "No email on file"
                    )}
                  </small>
                </span>
                <span className="customer-stats">
                  <strong>
                    {customer.requests}{" "}
                    {customer.requests === 1 ? "request" : "requests"}
                  </strong>
                  <small>
                    {customer.open} open · {customer.completed} completed
                  </small>
                </span>
                <ChevronRight
                  className="row-arrow"
                  size={17}
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>
        )}
      </section>

      {customers.length > 0 && (
        <p className="page-note">
          <UsersRound size={14} aria-hidden="true" />
          {customers.length} {customers.length === 1 ? "customer" : "customers"}{" "}
          across {requests.length}{" "}
          {requests.length === 1 ? "request" : "requests"}.
        </p>
      )}
    </>
  );
}
