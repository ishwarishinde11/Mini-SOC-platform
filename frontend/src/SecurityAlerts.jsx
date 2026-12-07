
import { useEffect, useState } from "react";
import "./SecurityAlerts.css";

function SecurityAlerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [severityFilter, setSeverityFilter] = useState("ALL");
  const [selectedAlert, setSelectedAlert] = useState(null);

  async function loadAlerts() {
    try {
      const response = await fetch("/api/alerts");

      if (!response.ok) {
        throw new Error("Could not load alerts");
      }

      const data = await response.json();
      setAlerts(data);

    } catch (error) {
      console.error("Alert loading error:", error);

    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAlerts();

    const interval = setInterval(loadAlerts, 5000);

    return () => clearInterval(interval);
  }, []);

  const filteredAlerts = alerts.filter((alert) => {
    const matchesSearch =
      alert.ip_address?.toLowerCase().includes(search.toLowerCase()) ||
      alert.threat?.toLowerCase().includes(search.toLowerCase());

    const matchesSeverity =
      severityFilter === "ALL" ||
      alert.severity === severityFilter;

    return matchesSearch && matchesSeverity;
  });

  return (
    <div className="alerts-page">

      {/* HEADER */}
      <div className="alerts-header">
        <div>
          <h1>Security Alerts</h1>
          <p>Monitor and review detected security threats.</p>
        </div>

        <button onClick={loadAlerts}>
          ↻ Refresh
        </button>
      </div>

      {/* ALERT SUMMARY */}
      <div className="alerts-summary">

        <div>
          <span>Total Alerts</span>
          <h2>{alerts.length}</h2>
        </div>

        <div>
          <span>High Severity</span>
          <h2 className="alert-red">
            {alerts.filter(a => a.severity === "HIGH").length}
          </h2>
        </div>

      </div>

      {/* ALERT TABLE */}
      <div className="alerts-table-panel">

        <h2>Detected Security Events</h2>

        {/* SEARCH AND FILTER */}
        <div className="alert-filters">

          <input
            type="text"
            placeholder="Search IP address or threat..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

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

          <p>Loading alerts...</p>

        ) : filteredAlerts.length === 0 ? (

          <p>No matching security alerts found.</p>

        ) : (

          <div className="table-wrapper">

            <table>

              <thead>
                <tr>
                  <th>Alert ID</th>
                  <th>IP Address</th>
                  <th>Threat</th>
                  <th>Failed Attempts</th>
                  <th>Severity</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>

                {filteredAlerts.map((alert, index) => (

                  <tr
  key={`${alert.alert_id}-${index}`}
  onClick={() => {
    console.log("Alert clicked:", alert);
    setSelectedAlert(alert);
  }}
  style={{ cursor: "pointer" }}
>
                    <td>#{alert.alert_id}</td>
                    <td>{alert.ip_address}</td>
                    <td>{alert.threat}</td>
                    <td>{alert.failed_attempts}</td>

                    <td>
                      <span className="alert-severity">
                        {alert.severity}
                      </span>
                    </td>

                    <td>{alert.status}</td>
                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </div>

      {/* ALERT INVESTIGATION POPUP */}
      {selectedAlert && (

        <div
          className="alert-modal-overlay"
          onClick={() => setSelectedAlert(null)}
        >

          <div
            className="alert-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="alert-modal-header">
              <h2>Alert Investigation</h2>

              <button onClick={() => setSelectedAlert(null)}>
                ✕
              </button>
            </div>

            <p className="modal-subtitle">
              Detailed security alert information
            </p>

            <div className="alert-details">

              <div>
                <span>Alert ID</span>
                <strong>#{selectedAlert.alert_id}</strong>
              </div>

              <div>
                <span>Source IP Address</span>
                <strong>{selectedAlert.ip_address}</strong>
              </div>

              <div>
                <span>Threat Detected</span>
                <strong>{selectedAlert.threat}</strong>
              </div>

              <div>
                <span>Failed Attempts</span>
                <strong>{selectedAlert.failed_attempts}</strong>
              </div>

              <div>
                <span>Severity</span>
                <strong>{selectedAlert.severity}</strong>
              </div>

              <div>
                <span>Current Status</span>
                <strong>{selectedAlert.status}</strong>
              </div>

            </div>

            <div className="recommended-action">
              <h3>Recommended Action</h3>

              <p>
                Investigate the source IP address, review authentication
                logs, and verify whether the login attempts were authorized.
                Consider blocking the IP if malicious activity is confirmed.
              </p>
            </div>

            <button
              className="close-modal-button"
              onClick={() => setSelectedAlert(null)}
            >
              Close Investigation
            </button>

          </div>

        </div>

      )}

    </div>
  );
}

export default SecurityAlerts;
