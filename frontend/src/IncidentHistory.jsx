
import { useEffect, useState } from "react";

function IncidentHistory() {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [severityFilter, setSeverityFilter] = useState("ALL");

  async function loadIncidents() {
    try {
      const response = await fetch("/api/incidents");

      if (!response.ok) {
        throw new Error("Failed to load incidents");
      }

      const data = await response.json();
      setIncidents(data);
    } catch (error) {
      console.error("Incident loading error:", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadIncidents();
    const interval = setInterval(loadIncidents, 5000);

    return () => clearInterval(interval);
  }, []);

  const filteredIncidents = incidents.filter((incident) => {
    const matchesSearch =
      incident.ip_address?.toLowerCase().includes(search.toLowerCase()) ||
      incident.threat?.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "ALL" || incident.status === statusFilter;

    const matchesSeverity =
      severityFilter === "ALL" || incident.severity === severityFilter;

    return matchesSearch && matchesStatus && matchesSeverity;
  });

  return (
    <div className="incident-history">
      <h1>Incident History</h1>
      <p>Review and track previously detected security incidents.</p>

      <div className="alert-filters">
        <input
          type="text"
          placeholder="Search IP address or threat..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="ALL">All Statuses</option>
          <option value="OPEN">OPEN</option>
          <option value="INVESTIGATING">INVESTIGATING</option>
          <option value="CLOSED">CLOSED</option>
        </select>

        <select
          value={severityFilter}
          onChange={(e) => setSeverityFilter(e.target.value)}
        >
          <option value="ALL">All Severities</option>
          <option value="HIGH">HIGH</option>
          <option value="MEDIUM">MEDIUM</option>
          <option value="LOW">LOW</option>
        </select>
      </div>

      {loading ? (
        <p>Loading incidents...</p>
      ) : filteredIncidents.length === 0 ? (
        <p>No incidents found.</p>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Incident ID</th>
                <th>IP Address</th>
                <th>Threat</th>
                <th>Failed Attempts</th>
                <th>Severity</th>
                <th>Status</th>
                <th>Detected At</th>
              </tr>
            </thead>

            <tbody>
              {filteredIncidents.map((incident, index) => (
                <tr key={`${incident.incident_id ?? incident.alert_id}-${incident.ip_address}-${incident.threat}-${index}`}>
                  <td>#{incident.incident_id || incident.alert_id}</td>
                  <td>{incident.ip_address}</td>
                  <td>{incident.threat}</td>
                  <td>{incident.failed_attempts}</td>
                  <td>{incident.severity}</td>
                  <td>{incident.status}</td>
                  <td>{incident.detected_at || "Not available"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default IncidentHistory;
