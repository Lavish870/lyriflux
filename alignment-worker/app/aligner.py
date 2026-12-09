
import whisperx


def align_words(
    audio_path: str,
    transcription: dict,
    device: str = "cpu"
):
    language = transcription.get("language", "en")
    segments = transcription.get("segments", [])

    if not segments:
        raise ValueError("No transcription segments found.")

    print("Loading word alignment model...")

    model, metadata = whisperx.load_align_model(
        language_code=language,
        device=device
    )

    print("Aligning individual words...")

    audio = whisperx.load_audio(audio_path)

    result = whisperx.align(
        segments,
        model,
        metadata,
        audio,
        device,
        return_char_alignments=False
    )

    words = []

    for segment in result.get("segments", []):
        for word in segment.get("words", []):
            if (
                word.get("start") is None
                or word.get("end") is None
                or not word.get("word")
            ):
                continue

            words.append({
                "text": word["word"].strip(),
                "start": float(word["start"]),
                "end": float(word["end"]),
                "lineId": int(segment.get("id", 0)),
                "confidence": word.get("score")
            })

    words.sort(key=lambda item: item["start"])

    return {
        "language": language,
        "words": words
    }
