
from app.separator import separate_vocals

if __name__ == "__main__":
    print("Starting LYRIFLUX Vocal Separation...")

    try:
        result = separate_vocals(
            audio_path="uploads/test-song.mp3",
            output_dir="outputs"
        )

        print("\nVocal separation successful!")
        print("Vocals:", result["vocals"])
        print("Instrumental:", result["instrumental"])

    except Exception as error:
        print("\nVocal separation failed:")
        print(error)
