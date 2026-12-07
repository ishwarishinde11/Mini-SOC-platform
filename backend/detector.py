
from incident_manager import save_incidents
from alert_manager import save_alerts
from log_parser import parse_logs
from datetime import datetime, timedelta


# STEP 1: Read security logs
logs = parse_logs()

# STEP 2: Store failed login attempts by IP
failed_attempts = {}

for log in logs:

    if log["status"] == "FAILED":

        ip = log["ip_address"]

        timestamp = datetime.strptime(
            log["timestamp"],
            "%Y-%m-%d %H:%M:%S"
        )

        if ip not in failed_attempts:
            failed_attempts[ip] = []

        failed_attempts[ip].append({
            "timestamp": timestamp,
            "username": log["username"]
        })


# STEP 3: Create an empty alert list
alerts = []


# STEP 4: Detect brute-force attacks
for ip, events in failed_attempts.items():

    events.sort(key=lambda event: event["timestamp"])

    for i in range(len(events)):

        start_time = events[i]["timestamp"]
        end_time = start_time + timedelta(minutes=5)

        attempts = [
            event for event in events
            if start_time <= event["timestamp"] <= end_time
        ]

        if len(attempts) >= 5:

            alert = {
                "alert_id": len(alerts) + 1,
                "timestamp": start_time.strftime(
                    "%Y-%m-%d %H:%M:%S"
                ),
                "ip_address": ip,
                "failed_attempts": len(attempts),
                "threat": "Possible Brute Force Attack",
                "severity": "HIGH",
                "status": "OPEN"
            }

            alerts.append(alert)
            break


# STEP 5: Detect suspicious multi-account activity
for ip, events in failed_attempts.items():

    events.sort(key=lambda event: event["timestamp"])

    for i in range(len(events)):

        start_time = events[i]["timestamp"]
        end_time = start_time + timedelta(minutes=5)

        attempts = [
            event for event in events
            if start_time <= event["timestamp"] <= end_time
        ]

        unique_users = set(
            event["username"] for event in attempts
        )

        if len(unique_users) >= 3:

            alert = {
                "alert_id": len(alerts) + 1,
                "timestamp": start_time.strftime(
                    "%Y-%m-%d %H:%M:%S"
                ),
                "ip_address": ip,
                "failed_attempts": len(attempts),
                "threat": "Suspicious Multi-Account Login Activity",
                "severity": "MEDIUM",
                "status": "OPEN"
            }

            alerts.append(alert)
            break


# STEP 6: Display security alerts
print("===== MINI SOC SECURITY ALERTS =====")

if not alerts:
    print("No security threats detected.")

for alert in alerts:

    print("-----------------------------")

    for key, value in alert.items():
        print(key.upper() + ":", value)

print("-----------------------------")
print("Total alerts generated:", len(alerts))


# STEP 7: Save alerts and incidents
save_alerts(alerts)
save_incidents(alerts)
