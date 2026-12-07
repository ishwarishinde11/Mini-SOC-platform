
import { useEffect, useState } from "react";

function ThreatMonitoring() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  async function loadThreats() {
    try {
      const response = await fetch("/api/alerts");

      if (!response.ok) {
        throw new Error("Failed to load threats");
      }

      const data = await response.json();
      setAlerts(data);
    } catch (error) {
      console.error("Threat monitoring error:", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadThreats();

    const interval = setInterval(loadThreats, 5000);
    return () => clearInterval(interval);
  }, []);

  const suspiciousIPs = [...new Set(
    alerts.map(alert => alert.ip_address)
  )];

  const highThreats = alerts.filter(
    alert => alert.severity === "HIGH"
  );

  return (
    <div className="threat-page">
      <h1>Threat Monitoring</h1>
      <p>Monitor suspicious activity detected by the Mini SOC engine.</p>

      <div className="threat-stats">
        <div className="stat-card">
          <span>Total Threats</span>
          <h2>{alerts.length}</h2>
        </div>

        <div className="stat-card">
          <span>Suspicious IPs</span>
          <h2>{suspiciousIPs.length}</h2>
        </div>

        <div className="stat-card">
          <span>High Severity</span>
          <h2 className="red">{highThreats.length}</h2>
        </div>
      </div>

      <section className="panel">
        <h2>Threat Activity</h2>

        {loading ? (
          <p>Loading threat data...</p>
        ) : alerts.length === 0 ? (
          <p>No threats detected.</p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>IP Address</th>
                  <th>Threat Type</th>
                  <th>Failed Attempts</th>
                  <th>Severity</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {alerts.map((alert, index) => (
                  <tr key={`${alert.alert_id}-${index}`}>
                    <td>{alert.ip_address}</td>
                    <td>{alert.threat}</td>
                    <td>{alert.failed_attempts}</td>
                    <td>{alert.severity}</td>
                    <td>{alert.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default ThreatMonitoring;
