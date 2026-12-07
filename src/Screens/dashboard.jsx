import "../CSS/dashboard.css";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const API_URL = "http://localhost:3001/api";
const STATUS_OPTIONS = ["Saved", "Applied", "Interviewing", "Offer", "Rejected"];

function formatApplicationDate(date) {
  if (!date) return "—";

  const [year, month, day] = date.split("-").map(Number);
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(year, month - 1, day));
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
        const response = await fetch(`${API_URL}/applications`, {
          signal: controller.signal,
        });
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || "Could not load applications.");
        }
        if (!Array.isArray(result.applications)) {
          throw new Error("The server returned an invalid applications list.");
        }

        setApplications(result.applications);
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
        const response = await fetch(
          `${API_URL}/applications?${queryString}`,
          { signal: controller.signal },
        );
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || "Could not search applications.");
        }
        if (!Array.isArray(result.applications)) {
          throw new Error("The server returned an invalid applications list.");
        }

        setSearchResults(result.applications);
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

  function handleStatusChange(event) {
    setStatusFilter(event.target.value);
    setSearchResults(null);
    setFilterError("");
  }

  function retryLoading() {
    setError("");
    setFilterError("");
    setReloadKey((key) => key + 1);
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

  return (
    <>
      <header className="navbar" onClick={() => navigate("/dashboard")}>
        ApplyTrack
      </header>

      <main>
        <div className="page-header">
          <h1>My applications</h1>
          <button className="add-button" onClick={() => navigate("/newTicket")}>
            + Add Application
          </button>
        </div>

        <section className="stats">
          <div className="stat">{countText(applications.length)} total</div>
          <div className="stat">
            {countText(statusCounts.Applied || 0)} applied
          </div>
          <div className="stat">
            {countText(statusCounts.Interviewing || 0)} interviewed
          </div>
          <div className="stat">{countText(statusCounts.Saved || 0)} saved</div>
        </section>

        <section className="filters">
          <input
            type="text"
            placeholder="Search company or role..."
            aria-label="Search company or role"
            maxLength={100}
            value={search}
            onChange={handleSearchChange}
          />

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

        <table>
          <thead>
            <tr>
              <th>Company / role</th>
              <th>Status</th>
              <th>Applied</th>
            </tr>
          </thead>

          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan="3">Loading applications...</td>
              </tr>
            ) : error ? (
              <tr>
                <td colSpan="3" role="alert">
                  {error}{" "}
                  <button onClick={retryLoading}>Retry</button>
                </td>
              </tr>
            ) : filterError ? (
              <tr>
                <td colSpan="3" role="alert">
                  {filterError}{" "}
                  <button onClick={retryLoading}>Retry</button>
                </td>
              </tr>
            ) : isFiltering ? (
              <tr>
                <td colSpan="3" role="status">
                  Searching applications...
                </td>
              </tr>
            ) : displayedApplications.length ? (
              displayedApplications.map((application) => (
                <tr
                  key={application.id}
                  onClick={() => navigate(`/ticket/${application.id}`)}
                  className="clickable-row"
                >
                  <td>
                    {application.company} · {application.jobTitle}
                  </td>
                  <td>{application.status}</td>
                  <td>{formatApplicationDate(application.applicationDate)}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="3">
                  {applications.length
                    ? "No applications match your search or status."
                    : "No applications yet. Add one to get started."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </main>
    </>
  );
}

export default Dashboard;
