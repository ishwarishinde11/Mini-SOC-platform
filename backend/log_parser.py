
from pathlib import Path

def parse_logs():

    # Locate the main project folder
    project_folder = Path(__file__).resolve().parent.parent

    # Locate the security log file
    log_file = project_folder / "sample_logs" / "login_logs.txt"

    parsed_logs = []

    # Read the log file
    with open(log_file, "r") as file:

        for line in file:

            line = line.strip()

            if not line:
                continue

            parts = line.split(",")

            # Check whether the record is valid
            if len(parts) != 4:
                print("Invalid log:", line)
                continue

            # Extract information
            log_entry = {
                "timestamp": parts[0],
                "username": parts[1],
                "ip_address": parts[2],
                "status": parts[3]
            }

            parsed_logs.append(log_entry)

    return parsed_logs
