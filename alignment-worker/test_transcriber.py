
from app.transcriber import transcribe_audio

if __name__ == "__main__":
    print("Starting LYRIFLUX Transcription...")

    try:
        result = transcribe_audio(
            audio_path="outputs/htdemucs/test-song/vocals.wav",
            language="en"
        )

        print("\nTranscription successful!")
        print("Detected language:", result["language"])

        for segment in result["segments"]:
            print(segment["text"])

    except Exception as error:
        print("\nTranscription failed:")
        print(error)
