
import { useEffect, useState } from "react";
import "./App.css";
import SecurityAlerts from "./SecurityAlerts";
import IncidentHistory from "./IncidentHistory";
import ThreatMonitoring from "./ThreatMonitoring";

function App() {
  const [stats, setStats] = useState({});
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState("");
  const [currentPage, setCurrentPage] = useState("dashboard");

  async function loadDashboard() {
    try {
      const [statsResponse, incidentsResponse] = await Promise.all([
        fetch("/api/dashboard/stats"),
        fetch("/api/incidents")
      ]);

      if (!statsResponse.ok || !incidentsResponse.ok) {
        throw new Error("Failed to fetch dashboard data");
      }

      const statsData = await statsResponse.json();
      const incidentsData = await incidentsResponse.json();

      setStats(statsData);
      setIncidents(incidentsData);
      setLastUpdated(new Date().toLocaleTimeString());

    } catch (error) {
      console.error("Could not connect to SOC backend:", error);
    } finally {
      setLoading(false);
    }
  }

  async function updateStatus(id, status) {
    try {
      const response = await fetch(
        `/api/incidents/${id}/status?new_status=${status}`,
        { method: "PUT" }
      );

      if (!response.ok) {
        throw new Error("Update failed");
      }

      const result = await response.json();

      if (result.error) {
        throw new Error(result.error);
      }

      await loadDashboard();

    } catch (error) {
      console.error("Status update error:", error);
      alert("Could not update incident status.");
    }
  }

  useEffect(() => {
    loadDashboard();

    const interval = setInterval(loadDashboard, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="dashboard">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">S</div>
          <div>
            <h2>MINI SOC</h2>
            <span>SECURITY CENTER</span>
          </div>
        </div>

        <p className="menu-label">MAIN MENU</p>

        <div
          className={`menu-item ${currentPage === "dashboard" ? "active" : ""}`}
          onClick={() => setCurrentPage("dashboard")}
        >
          ▦ Dashboard
        </div>

        <div
          className={`menu-item ${currentPage === "alerts" ? "active" : ""}`}
          onClick={() => setCurrentPage("alerts")}
        >
          ⚠ Security Alerts
        </div>

        <div
          className={`menu-item ${currentPage === "incidents" ? "active" : ""}`}
          onClick={() => setCurrentPage("incidents")}
        >
          ◷ Incident History
        </div>

        <div
          className={`menu-item ${currentPage === "threats" ? "active" : ""}`}
          onClick={() => setCurrentPage("threats")}
        >
          ⌕ Threat Monitoring
        </div>

        <div className="sidebar-bottom">
          <div className="online-dot"></div>
          <span>Monitoring System</span>
          <strong>ONLINE</strong>
        </div>

      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">

        {currentPage === "alerts" ? (

          <SecurityAlerts />

        ) : currentPage === "incidents" ? (

          <IncidentHistory />

        ) : currentPage === "threats" ? (

          <ThreatMonitoring />

        ) : (

          <>
            {/* HEADER */}
            <header className="topbar">
              <div>
                <h1>Security Dashboard</h1>
                <p>Security Operations Centre / Overview</p>
              </div>

              <div>
                <div className="system-status">
                  <span className="online-dot"></span>
                  SYSTEM ONLINE
                </div>

                <p style={{
                  color: "#8192aa",
                  fontSize: "11px",
                  marginTop: "8px"
                }}>
                  Last Updated: {lastUpdated || "Waiting..."}
                </p>
              </div>
            </header>

            {/* WELCOME SECTION */}
            <section className="welcome">
              <div>
                <p className="eyebrow">THREAT MONITORING OVERVIEW</p>
                <h2>Welcome to Mini SOC</h2>
                <p>
                  Monitor security events and manage incidents in one place.
                </p>
              </div>

              <div className="shield">🛡️</div>
            </section>

            {/* STATISTICS */}
            <section className="stats-grid">

              <div className="stat-card">
                <span>Total Incidents</span>
                <h2>{stats.total_incidents ?? 0}</h2>
                <small>Recorded incidents</small>
              </div>

              <div className="stat-card">
                <span>Open Incidents</span>
                <h2 className="red">
                  {stats.open_incidents ?? 0}
                </h2>
                <small>Require attention</small>
              </div>

              <div className="stat-card">
                <span>Investigating</span>
                <h2 className="yellow">
                  {stats.investigating_incidents ?? 0}
                </h2>
                <small>Under investigation</small>
              </div>

              <div className="stat-card">
                <span>High Severity</span>
                <h2 className="red">
                  {stats.high_severity_alerts ?? 0}
                </h2>
                <small>High-risk incidents</small>
              </div>

            </section>

            {/* INCIDENT MANAGEMENT */}
            <section className="panel">

              <div className="panel-heading">
                <div>
                  <h2>Incident Management</h2>
                  <p>
                    Review and manage detected security incidents.
                  </p>
                </div>

                <button
                  className="refresh-button"
                  onClick={loadDashboard}
                >
                  ↻ Refresh
                </button>
              </div>

              {loading ? (

                <p className="empty">Loading incidents...</p>

              ) : incidents.length === 0 ? (

                <p className="empty">No incidents recorded yet.</p>

              ) : (

                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr>
                        <th>Incident ID</th>
                        <th>IP Address</th>
                        <th>Threat</th>
                        <th>Attempts</th>
                        <th>Severity</th>
                        <th>Status</th>
                        <th>Update Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {incidents.map((incident, index) => {
                        const incidentId =
                          incident.incident_id ?? incident.alert_id;

                        return (
                          <tr key={`${incidentId}-${incident.ip_address}-${incident.threat}-${index}`}>
                            <td>#{incidentId}</td>
                            <td>{incident.ip_address}</td>
                            <td>{incident.threat}</td>
                            <td>{incident.failed_attempts}</td>

                            <td>
                              <span className="severity">
                                {incident.severity}
                              </span>
                            </td>

                            <td>
                              <span className={`status ${incident.status.toLowerCase()}`}>
                                {incident.status}
                              </span>
                            </td>

                            <td>
                              <select
                                value={incident.status}
                                onChange={(e) =>
                                  updateStatus(incidentId, e.target.value)
                                }
                              >
                                <option value="OPEN">OPEN</option>
                                <option value="INVESTIGATING">INVESTIGATING</option>
                                <option value="CLOSED">CLOSED</option>
                              </select>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

            </section>

            {/* FOOTER */}
            <footer>
              MINI SOC PLATFORM · SECURITY MONITORING SYSTEM
            </footer>
          </>

        )}

      </main>
    </div>
  );
}

export default App;
