
import json
from pathlib import Path


project_folder = Path(__file__).resolve().parent.parent

incident_file = project_folder / "incident_history.json"


if not incident_file.exists():

    print("No incident history found.")

else:

    with open(incident_file, "r") as file:

        incidents = json.load(file)

    print("\n===== MINI SOC INCIDENT HISTORY =====")

    if not incidents:
        print("No incidents recorded.")

    for incident in incidents:

        print("\n--------------------------------")
        print("Incident ID:", incident["alert_id"])
        print("Detected At:", incident["detected_at"])
        print("IP Address:", incident["ip_address"])
        print("Threat:", incident["threat"])
        print("Failed Attempts:", incident["failed_attempts"])
        print("Severity:", incident["severity"])
        print("Status:", incident["status"])

    print("\n--------------------------------")
    print("Total incidents:", len(incidents))
