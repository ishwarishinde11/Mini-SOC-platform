
import json
from pathlib import Path
from datetime import datetime


project_folder = Path(__file__).resolve().parent.parent
incident_file = project_folder / "incident_history.json"


def save_incidents(alerts):

    if incident_file.exists():
        with open(incident_file, "r") as file:
            incidents = json.load(file)
    else:
        incidents = []

    for alert in alerts:

        # Check whether this same threat already exists
        duplicate = any(
            incident["ip_address"] == alert["ip_address"]
            and incident["threat"] == alert["threat"]
            and incident["status"] != "CLOSED"
            for incident in incidents
        )

        if duplicate:
            continue

        new_incident = alert.copy()

        new_incident["incident_id"] = (
            max(
                [incident.get("incident_id", 0) for incident in incidents],
                default=0
            ) + 1
        )

        new_incident["detected_at"] = datetime.now().strftime(
            "%Y-%m-%d %H:%M:%S"
        )

        incidents.append(new_incident)

    with open(incident_file, "w") as file:
        json.dump(incidents, file, indent=4)
