import "../CSS/dashboard.css";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { listApplications } from "../../client/src/api/applications";
import StatusPill from "../../client/src/components/StatusPill";

const STATUS_OPTIONS = ["Saved", "Applied", "Interviewing", "Offer", "Rejected"];

// Summary cards along the top. Clicking a status card filters the table.
const STAT_CARDS = [
  { label: "Total", status: "" },
  { label: "Saved", status: "Saved" },
  { label: "Applied", status: "Applied" },
  { label: "Interviewing", status: "Interviewing" },
  { label: "Offers", status: "Offer" },
];

function formatApplicationDate(date) {
  if (!date) return "—";

  const [year, month, day] = date.split("-").map(Number);
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(year, month - 1, day));
}

function PlusIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg className="search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.5-3.5" />
    </svg>
  );
}

function Dashboard() {
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [searchResults, setSearchResults] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [filterError, setFilterError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadApplications() {
      setIsLoading(true);
      setError("");

      try {
        const applications = await listApplications({
          signal: controller.signal,
        });
        setApplications(applications);
      } catch (loadError) {
        if (loadError.name !== "AbortError") {
          setError(loadError.message || "Could not load applications.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    loadApplications();
    return () => controller.abort();
  }, [reloadKey]);

  useEffect(() => {
    const query = new URLSearchParams();
    const searchTerm = search.trim();
    if (searchTerm) query.set("q", searchTerm);
    if (statusFilter) query.set("status", statusFilter);
    const queryString = query.toString();

    if (!queryString) {
      return undefined;
    }

    const controller = new AbortController();

    async function loadFilteredApplications() {
      try {
        const applications = await listApplications({
          q: searchTerm,
          status: statusFilter,
          signal: controller.signal,
        });
        setSearchResults(applications);
      } catch (filterLoadError) {
        if (filterLoadError.name !== "AbortError") {
          setFilterError(
            filterLoadError.message || "Could not search applications.",
          );
        }
      }
    }

    const timeoutId = window.setTimeout(loadFilteredApplications, 250);
    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [search, statusFilter, reloadKey]);

  function handleSearchChange(event) {
    setSearch(event.target.value);
    setSearchResults(null);
    setFilterError("");
  }

  function selectStatus(status) {
    if (status === statusFilter) return;
    setStatusFilter(status);
    setSearchResults(null);
    setFilterError("");
  }

  function handleStatusChange(event) {
    selectStatus(event.target.value);
  }

  function retryLoading() {
    setError("");
    setFilterError("");
    setReloadKey((key) => key + 1);
  }

  function openApplication(id) {
    navigate(`/ticket/${id}`);
  }

  function handleRowKeyDown(event, id) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openApplication(id);
    }
  }

  const statusCounts = applications.reduce((counts, application) => {
    counts[application.status] = (counts[application.status] || 0) + 1;
    return counts;
  }, {});
  const countText = (count) =>
    isLoading ? "…" : error ? "—" : count;
  const isFiltering =
    Boolean(search.trim() || statusFilter) &&
    searchResults === null &&
    !filterError;
  const displayedApplications = searchResults ?? applications;

  function tableMessage(content, props = {}) {
    return (
      <tr className="table-message-row">
        <td colSpan="3" {...props}>
          {content}
        </td>
      </tr>
    );
  }

  return (
    <main className="page">
      <div className="page-header">
        <h1 className="page-title">My applications</h1>
        <button className="btn btn-primary" onClick={() => navigate("/newTicket")}>
          <PlusIcon />
          Add application
        </button>
      </div>

      <section className="stats" aria-label="Application counts">
        {STAT_CARDS.map(({ label, status }) => {
          const count = status ? statusCounts[status] || 0 : applications.length;
          const isActive = statusFilter === status;
          return (
            <button
              key={label}
              type="button"
              className={`stat${isActive ? " is-active" : ""}`}
              aria-pressed={isActive}
              onClick={() => selectStatus(status)}
            >
              <span className="stat-value">{countText(count)}</span>
              <span className="stat-label">{label}</span>
            </button>
          );
        })}
      </section>

      <div className="card table-card">
        <section className="filters">
          <div className="search-field">
            <SearchIcon />
            <input
              type="text"
              placeholder="Search company or role..."
              aria-label="Search company or role"
              maxLength={100}
              value={search}
              onChange={handleSearchChange}
            />
          </div>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={handleStatusChange}
          >
            <option value="">Status: All</option>
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </section>

        <div className="table-scroll">
          <table className="applications-table">
            <thead>
              <tr>
                <th>Company / role</th>
                <th>Status</th>
                <th>Applied</th>
              </tr>
            </thead>

            <tbody>
              {isLoading ? (
                tableMessage("Loading applications...")
              ) : error ? (
                tableMessage(
                  <span className="table-error">
                    {error}
                    <button className="btn btn-secondary btn-small" onClick={retryLoading}>
                      Retry
                    </button>
                  </span>,
                  { role: "alert" },
                )
              ) : filterError ? (
                tableMessage(
                  <span className="table-error">
                    {filterError}
                    <button className="btn btn-secondary btn-small" onClick={retryLoading}>
                      Retry
                    </button>
                  </span>,
                  { role: "alert" },
                )
              ) : isFiltering ? (
                tableMessage("Searching applications...", { role: "status" })
              ) : displayedApplications.length ? (
                displayedApplications.map((application) => (
                  <tr
                    key={application.id}
                    onClick={() => openApplication(application.id)}
                    onKeyDown={(event) => handleRowKeyDown(event, application.id)}
                    tabIndex={0}
                    className="clickable-row"
                  >
                    <td>
                      <span className="company">{application.company}</span>
                      <span className="role">{application.jobTitle}</span>
                    </td>
                    <td>
                      <StatusPill status={application.status} />
                    </td>
                    <td className="date-cell">
                      {formatApplicationDate(application.applicationDate)}
                    </td>
                  </tr>
                ))
              ) : applications.length ? (
                tableMessage("No applications match your search or status.")
              ) : (
                tableMessage("No applications yet. Add one to get started.")
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}

export default Dashboard;
