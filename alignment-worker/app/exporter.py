
import json
from pathlib import Path


def export_lyrics(result: dict, output_path: str):
    destination = Path(output_path)
    destination.parent.mkdir(parents=True, exist_ok=True)

    payload = {
        "language": result["language"],
        "words": result["words"],
        "validation": result.get("validation", {})
    }

    with destination.open("w", encoding="utf-8") as file:
        json.dump(
            payload,
            file,
            ensure_ascii=False,
            indent=2
        )

    print(f"Lyrics exported to: {destination}")

    return str(destination)
