
from pathlib import Path

# Find the project folder
project_folder = Path(__file__).resolve().parent.parent

# Find the security log file
log_file = project_folder / "sample_logs" / "login_logs.txt"

# Read the log file
with open(log_file, "r") as file:

    logs = file.readlines()

# Display all the logs
print("===== MINI SOC LOG MONITOR =====")

for log in logs:

    print(log.strip())
