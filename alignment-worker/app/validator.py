
from statistics import median


def validate_timeline(words: list, audio_duration: float = None):
    issues = []
    valid_durations = []

    # Collect usable word durations for comparison.
    for index, word in enumerate(words):
        start = word.get("start")
        end = word.get("end")

        if (
            isinstance(start, (int, float))
            and isinstance(end, (int, float))
            and end > start
        ):
            valid_durations.append(end - start)

    typical_duration = (
        median(valid_durations)
        if valid_durations
        else None
    )

    for index, word in enumerate(words):
        text = word.get("text", "")
        start = word.get("start")
        end = word.get("end")
        confidence = word.get("confidence")

        if not text:
            issues.append({
                "index": index,
                "type": "missing_text",
                "message": "Word text is missing."
            })

        if start is None or end is None:
            issues.append({
                "index": index,
                "type": "missing_timestamp",
                "message": "Word timing is incomplete."
            })
            continue

        if end <= start:
            issues.append({
                "index": index,
                "type": "invalid_duration",
                "message": "Word end must be after its start."
            })
            continue

        if start < 0:
            issues.append({
                "index": index,
                "type": "negative_start",
                "message": "Word starts before the audio begins."
            })

        if audio_duration is not None and end > audio_duration:
            issues.append({
                "index": index,
                "type": "outside_audio",
                "message": "Word extends beyond the audio duration."
            })

        duration = end - start

        # Long words are flagged for review, never shortened.
        if (
            typical_duration is not None
            and duration > max(2.5, typical_duration * 4)
        ):
            issues.append({
                "index": index,
                "type": "long_duration_review",
                "message": (
                    "Unusually long word duration. "
                    "Check the actual vocal before changing it."
                )
            })

        # Low confidence is a review signal, not a rejection.
        if (
            isinstance(confidence, (int, float))
            and confidence < 0.35
        ):
            issues.append({
                "index": index,
                "type": "low_confidence",
                "message": "Word alignment confidence is low."
            })

        # Check chronological order.
        if index > 0:
            previous = words[index - 1]
            previous_end = previous.get("end")

            if (
                isinstance(previous_end, (int, float))
                and start < previous_end
            ):
                issues.append({
                    "index": index,
                    "type": "overlapping_words",
                    "message": "Word overlaps the previous word."
                })

    return {
        "words": words,
        "totalWords": len(words),
        "issueCount": len(issues),
        "issues": issues
    }
