
import json
from pathlib import Path


def save_alerts(alerts):

    project_folder = Path(__file__).resolve().parent.parent

    alert_file = project_folder / "alerts.json"

    with open(alert_file, "w") as file:
        json.dump(alerts, file, indent=4)

    print("Security alerts saved successfully!")
