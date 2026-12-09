
import whisperx
import torch


def transcribe_audio(audio_path: str, language: str = "en"):
    device = "cpu"
    compute_type = "int8"

    print("Loading WhisperX model...")

    model = whisperx.load_model(
        "small",
        device=device,
        compute_type=compute_type
    )

    print("Transcribing vocals...")

    audio = whisperx.load_audio(audio_path)

    result = model.transcribe(
        audio,
        batch_size=1,
        language=language
    )

    segments = result.get("segments", [])

    return {
        "language": result.get("language", language),
        "segments": segments
    }
