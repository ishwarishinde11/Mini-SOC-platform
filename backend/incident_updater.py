
import json
from pathlib import Path

project_folder = Path(__file__).resolve().parent.parent
incident_file = project_folder / "incident_history.json"

if not incident_file.exists():
    print("No incident history found.")

else:
    with open(incident_file, "r") as file:
        incidents = json.load(file)

    if not incidents:
        print("No incidents available.")

    else:
        print("\n===== UPDATE INCIDENT STATUS =====")

        for i, incident in enumerate(incidents, start=1):
            print(
                f"{i}. {incident['ip_address']} | "
                f"{incident['threat']} | "
                f"Status: {incident['status']}"
            )

        try:
            choice = int(input("\nEnter incident number: "))

            if choice < 1 or choice > len(incidents):
                print("Invalid incident number.")

            else:
                print("\n1. OPEN")
                print("2. INVESTIGATING")
                print("3. CLOSED")

                status_choice = input("Select new status: ")

                status_options = {
                    "1": "OPEN",
                    "2": "INVESTIGATING",
                    "3": "CLOSED"
                }

                if status_choice in status_options:

                    incidents[choice - 1]["status"] = (
                        status_options[status_choice]
                    )

                    with open(incident_file, "w") as file:
                        json.dump(incidents, file, indent=4)

                    print("\nIncident status updated successfully!")

                else:
                    print("Invalid status selection.")

        except ValueError:
            print("Please enter a valid number.")
