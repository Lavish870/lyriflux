
from app.transcriber import transcribe_audio
from app.aligner import align_words

if __name__ == "__main__":
    audio_path = "outputs/htdemucs/test-song/vocals.wav"

    try:
        print("Starting transcription...")

        transcription = transcribe_audio(
            audio_path=audio_path,
            language="en"
        )

        print("Starting word alignment...")

        result = align_words(
            audio_path=audio_path,
            transcription=transcription
        )

        print("\nWord alignment successful!")
        print("Total words:", len(result["words"]))

        for word in result["words"][:30]:
            print(
                f'{word["text"]}: '
                f'{word["start"]:.2f}s - '
                f'{word["end"]:.2f}s'
            )

    except Exception as error:
        print("\nAlignment failed:")
        print(error)
