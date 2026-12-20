import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import { Search } from "lucide-react";
import { RequestList } from "../components/request-list";
import { useWorkspace } from "../lib/store";
import { categories, statuses } from "../lib/workspace-data";

export default function Requests() {
  const { requests } = useWorkspace();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState("");

  const status = params.get("status") ?? "";
  const category = params.get("category") ?? "";
  const customer = params.get("customer") ?? "";
  const search = query.trim().toLowerCase();

  function updateFilter(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  }

  const filtered = requests.filter((request) => {
    if (status && request.status !== status) return false;
    if (category && request.category !== category) return false;
    if (customer && request.customer.toLowerCase() !== customer.toLowerCase()) {
      return false;
    }
    if (!search) return true;
    return [
      request.title,
      request.description,
      request.customer,
      request.customerEmail,
      request.category,
      request.priority,
      request.status,
      request.id,
    ].some((field) => field.toLowerCase().includes(search));
  });

  const hasFilters = params.size > 0 || query.length > 0;
  const description = customer
    ? `Requests from ${customer}.`
    : "Review incoming requests and keep work moving.";

  return (
    <>
      <div className="heading">
        <h1>
          Requests<span>.</span>
        </h1>
        <p>{description}</p>
      </div>

      <div className="filters">
        <label className="search">
          <Search size={17} aria-hidden="true" />
          <input
            type="search"
            aria-label="Search requests"
            placeholder="Search requests, customers or categories"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <select
          aria-label="Status"
          value={status}
          onChange={(event) => updateFilter("status", event.target.value)}
        >
          <option value="">All statuses</option>
          {statuses.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
        <select
          aria-label="Category"
          value={category}
          onChange={(event) => updateFilter("category", event.target.value)}
        >
          <option value="">All categories</option>
          {categories.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
        {customer && (
          <button
            type="button"
            className="filter-chip"
            onClick={() => updateFilter("customer", "")}
            title="Remove customer filter"
          >
            Customer: {customer} ×
          </button>
        )}
        {hasFilters && (
          <Link
            className="text-link"
            to="/requests"
            onClick={() => setQuery("")}
          >
            Clear filters
          </Link>
        )}
      </div>

      <section className="panel" aria-label="Request list">
        <RequestList
          jobs={filtered}
          emptyTitle={
            hasFilters ? "No requests match these filters" : "No requests yet"
          }
          emptyText={
            hasFilters
              ? "Try a different search, status or category."
              : "Create your first request to start tracking work."
          }
          emptyAction={
            hasFilters ? (
              <Link
                className="text-link"
                to="/requests"
                onClick={() => setQuery("")}
              >
                Clear filters
              </Link>
            ) : (
              <Link className="text-link" to="/requests/new">
                Create your first request
              </Link>
            )
          }
        />
      </section>
    </>
  );
}
