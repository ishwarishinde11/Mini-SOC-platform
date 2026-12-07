
import time
from pathlib import Path

from live_detector import process_new_logs


project_folder = Path(__file__).resolve().parent.parent
log_file = project_folder / "sample_logs" / "login_logs.txt"


print("========================================")
print("       MINI SOC LIVE MONITOR")
print("========================================")
print("Monitoring:", log_file)
print("Automatic threat detection: ENABLED")
print("Duplicate open incident protection: ENABLED")
print("----------------------------------------")


# Start monitoring from the end of the existing file
position = log_file.stat().st_size


while True:

    try:

        current_size = log_file.stat().st_size

        # Handle the log file being cleared or shortened
        if current_size < position:
            position = 0

        with open(log_file, "r") as file:

            file.seek(position)

            new_logs = file.readlines()

            position = file.tell()

        if new_logs:

            print("\nNEW SECURITY EVENTS RECEIVED")

            for log in new_logs:
                print(log.strip())

            print("\nRunning automatic threat detection...")

            process_new_logs(new_logs)

            print("\nMonitoring continues...")
            print("----------------------------------------")

        time.sleep(2)

    except KeyboardInterrupt:
        print("\nLive monitoring stopped.")
        break

    except Exception as error:
        print("Monitoring error:", error)
        time.sleep(2)
