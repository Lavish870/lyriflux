
from pathlib import Path

from app.separator import separate_vocals
from app.transcriber import transcribe_audio
from app.aligner import align_words
from app.exporter import export_lyrics
from app.validator import validate_timeline


def process_song(audio_path: str, output_dir: str = "outputs"):
    print("LYRIFLUX: Starting audio processing...")

    # 1. Separate vocals
    print("Step 1: Separating vocals...")

    separated = separate_vocals(
        audio_path=audio_path,
        output_dir=output_dir
    )

    vocals_path = separated["vocals"]

    # 2. Transcribe vocals
    print("Step 2: Transcribing vocals...")

    transcription = transcribe_audio(
        audio_path=vocals_path,
        language="en"
    )

    # 3. Align individual words
    print("Step 3: Aligning words...")

    alignment = align_words(
        audio_path=vocals_path,
        transcription=transcription
    )


    # 4. Prepare final result
    result = {
        "language": alignment["language"],
        "words": alignment["words"]
    }
        # 5. Validate word-level timeline
    print("Step 4: Validating timeline...")

    validation = validate_timeline(
        result["words"]
    )

    result["validation"] = {
        "totalWords": validation["totalWords"],
        "issueCount": validation["issueCount"],
        "issues": validation["issues"]
    }

    print(
        f"Validation completed: "
        f"{validation['issueCount']} issues found."
    )

    print(
        f"Processing completed: "
        f"{len(result['words'])} words aligned."
    )
    song_name = Path(audio_path).stem

    export_lyrics(
        result,
        f"{output_dir}/{song_name}_lyrics.json"
    )
    

    return result
