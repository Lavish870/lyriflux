
from app.validator import validate_timeline
from app.exporter import export_lyrics

sample = {
    "language": "en",
    "words": [
        {
            "text": "I'm",
            "start": 0.1,
            "end": 0.3,
            "lineId": 0,
            "confidence": 0.9
        },
        {
            "text": "the",
            "start": 0.5,
            "end": 4.5,
            "lineId": 0,
            "confidence": 0.8
        },
        {
            "text": "word",
            "start": 4.6,
            "end": 4.9,
            "lineId": 0,
            "confidence": 0.2
        }
    ]
}

validation = validate_timeline(sample["words"])

sample["validation"] = {
    "totalWords": validation["totalWords"],
    "issueCount": validation["issueCount"],
    "issues": validation["issues"]
}

export_lyrics(sample, "outputs/validator-test.json")

print("Total words:", validation["totalWords"])
print("Issues found:", validation["issueCount"])
print("Original duration of 'the':", sample["words"][1]["end"] - sample["words"][1]["start"])
print("Validation test completed!")

