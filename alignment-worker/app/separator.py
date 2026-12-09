
import subprocess
import sys
from pathlib import Path


def separate_vocals(audio_path: str, output_dir: str):
    audio_file = Path(audio_path).resolve()
    output_folder = Path(output_dir).resolve()

    if not audio_file.exists():
        raise FileNotFoundError(
            f"Audio file not found: {audio_file}"
        )

    output_folder.mkdir(parents=True, exist_ok=True)

    command = [
        sys.executable,
        "-m",
        "demucs",
        "--two-stems",
        "vocals",
        "-n",
        "htdemucs",
        "-o",
        str(output_folder),
        str(audio_file),
    ]

    result = subprocess.run(
        command,
        capture_output=True,
        text=True
    )

    if result.returncode != 0:
        raise RuntimeError(
            f"Demucs failed:\n{result.stderr}"
        )

    song_name = audio_file.stem

    result_folder = (
        output_folder
        / "htdemucs"
        / song_name
    )

    vocals_file = result_folder / "vocals.wav"
    instrumental_file = result_folder / "no_vocals.wav"

    if not vocals_file.exists():
        raise FileNotFoundError("Vocals output was not generated.")

    if not instrumental_file.exists():
        raise FileNotFoundError("Instrumental output was not generated.")

    return {
        "vocals": str(vocals_file),
        "instrumental": str(instrumental_file),
    }
 