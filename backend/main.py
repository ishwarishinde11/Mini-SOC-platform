
from fastapi import FastAPI
from pathlib import Path
import json

app = FastAPI(
    title="Mini SOC Platform",
    description="Security Operations Centre Dashboard API",
    version="1.0.0"
)

# Locate the main project folder
project_folder = Path(__file__).resolve().parent.parent


# Home endpoint
@app.get("/")
def home():
    return {
        "message": "Mini SOC Platform is running!",
        "status": "ONLINE"
    }


# Health check
@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "Mini SOC Backend"
    }


# Retrieve security alerts
@app.get("/alerts")
def get_alerts():

    alert_file = project_folder / "alerts.json"

    if not alert_file.exists():
        return []

    with open(alert_file, "r") as file:
        alerts = json.load(file)

    return alerts


# Retrieve incident history
@app.get("/incidents")
def get_incidents():

    incident_file = project_folder / "incident_history.json"

    if not incident_file.exists():
        return []

    with open(incident_file, "r") as file:
        incidents = json.load(file)

    return incidents

# Update incident status
@app.put("/incidents/{incident_id}/status")
def update_incident_status(incident_id: int, new_status: str):

    incident_file = project_folder / "incident_history.json"

    if not incident_file.exists():
        return {"error": "Incident history not found"}

    with open(incident_file, "r") as file:
        incidents = json.load(file)

    allowed_statuses = ["OPEN", "INVESTIGATING", "CLOSED"]

    if new_status.upper() not in allowed_statuses:
        return {"error": "Invalid incident status"}

    for incident in incidents:

        if incident.get("incident_id", incident["alert_id"]) == incident_id:
            incident["status"] = new_status.upper()

            with open(incident_file, "w") as file:
                json.dump(incidents, file, indent=4)

            return {
                "message": "Incident status updated successfully",
                "incident_id": incident_id,
                "new_status": new_status.upper()
            }

    return {"error": "Incident not found"}

# SOC Dashboard Statistics
@app.get("/dashboard/stats")
def dashboard_stats():

    incident_file = project_folder / "incident_history.json"

    if not incident_file.exists():
        incidents = []

    else:
        with open(incident_file, "r") as file:
            incidents = json.load(file)

    total_incidents = len(incidents)

    open_incidents = sum(
        1 for i in incidents
        if i["status"] == "OPEN"
    )

    investigating = sum(
        1 for i in incidents
        if i["status"] == "INVESTIGATING"
    )

    closed_incidents = sum(
        1 for i in incidents
        if i["status"] == "CLOSED"
    )

    high_severity = sum(
        1 for i in incidents
        if i["severity"] == "HIGH"
    )

    return {
        "total_incidents": total_incidents,
        "open_incidents": open_incidents,
        "investigating_incidents": investigating,
        "closed_incidents": closed_incidents,
        "high_severity_alerts": high_severity
    }
