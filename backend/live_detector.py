
import json
from pathlib import Path
from collections import defaultdict
from datetime import datetime, timedelta

from incident_manager import save_incidents


project_folder = Path(__file__).resolve().parent.parent
alerts_file = project_folder / "alerts.json"
incidents_file = project_folder / "incident_history.json"

# Remember recent failed login attempts while monitoring
failed_attempts = defaultdict(list)


def read_json(file_path):
    if not file_path.exists():
        return []

    try:
        with open(file_path, "r") as file:
            return json.load(file)
    except (json.JSONDecodeError, OSError):
        return []


def save_live_alert(alert):

    existing_alerts = read_json(alerts_file)
    existing_incidents = read_json(incidents_file)

    # Do not create another alert for an existing open incident
    duplicate = any(
        incident.get("ip_address") == alert["ip_address"]
        and incident.get("threat") == alert["threat"]
        and incident.get("status") != "CLOSED"
        for incident in existing_incidents
    )

    if duplicate:
        print("Duplicate open incident skipped.")
        return

    # Generate a unique alert ID
    alert["alert_id"] = max(
        [item.get("alert_id", 0) for item in existing_alerts],
        default=0
    ) + 1

    # Save incident and alert
    save_incidents([alert])

    existing_alerts.append(alert)

    with open(alerts_file, "w") as file:
        json.dump(existing_alerts, file, indent=4)

    print("\n===== NEW SECURITY ALERT =====")
    print("Alert ID:", alert["alert_id"])
    print("IP Address:", alert["ip_address"])
    print("Threat:", alert["threat"])
    print("Severity:", alert["severity"])
    print("Status:", alert["status"])
    print("------------------------------")


def process_new_logs(new_logs):

    for line in new_logs:

        line = line.strip()

        if not line:
            continue

        parts = line.split(",")

        if len(parts) != 4:
            print("Invalid log entry:", line)
            continue

        timestamp_text, username, ip, status = [
            part.strip() for part in parts
        ]

        try:
            timestamp = datetime.strptime(
                timestamp_text,
                "%Y-%m-%d %H:%M:%S"
            )
        except ValueError:
            print("Invalid timestamp:", timestamp_text)
            continue

        if status.upper() != "FAILED":
            continue

        failed_attempts[ip].append({
            "timestamp": timestamp,
            "username": username
        })

        # Keep only attempts from the latest five-minute window
        window_start = timestamp - timedelta(minutes=5)

        failed_attempts[ip] = [
            event for event in failed_attempts[ip]
            if window_start <= event["timestamp"] <= timestamp
        ]

        events = failed_attempts[ip]

        unique_users = {
            event["username"] for event in events
        }

        # Check brute-force activity first
        if len(events) >= 5:

            alert = {
                "timestamp": timestamp_text,
                "ip_address": ip,
                "failed_attempts": len(events),
                "threat": "Possible Brute Force Attack",
                "severity": "HIGH",
                "status": "OPEN"
            }

            save_live_alert(alert)

        # Check suspicious multi-account activity
        elif len(unique_users) >= 3:

            alert = {
                "timestamp": timestamp_text,
                "ip_address": ip,
                "failed_attempts": len(events),
                "threat": "Suspicious Multi-Account Login Activity",
                "severity": "MEDIUM",
                "status": "OPEN"
            }

            save_live_alert(alert)
