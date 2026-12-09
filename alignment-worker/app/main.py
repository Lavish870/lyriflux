
import uuid
from pathlib import Path

from fastapi import FastAPI, UploadFile, File, HTTPException
from starlette.concurrency import run_in_threadpool

from app.pipeline import process_song


app = FastAPI(
    title="LYRIFLUX Alignment Worker",
    description="Automatic vocal separation and word-level lyrics alignment",
    version="1.0.0"
)

BASE_DIR = Path(__file__).resolve().parent.parent
UPLOAD_DIR = BASE_DIR / "uploads"
OUTPUT_DIR = BASE_DIR / "outputs"

ALLOWED_EXTENSIONS = {".mp3", ".wav", ".m4a", ".flac"}


@app.get("/health")
async def health_check():
    return {
        "status": "ok",
        "message": "LYRIFLUX Alignment Worker is running!"
    }


@app.post("/process")
async def process_audio(file: UploadFile = File(...)):
    extension = Path(file.filename or "").suffix.lower()

    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Unsupported audio format."
        )

    job_id = uuid.uuid4().hex

    song_name = f"song_{job_id}"
    audio_path = UPLOAD_DIR / f"{song_name}{extension}"
    job_output_dir = OUTPUT_DIR / job_id

    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    job_output_dir.mkdir(parents=True, exist_ok=True)

    try:
        with audio_path.open("wb") as audio_file:
            while chunk := await file.read(1024 * 1024):
                audio_file.write(chunk)

        result = await run_in_threadpool(
            process_song,
            str(audio_path),
            str(job_output_dir)
        )

        json_path = job_output_dir / f"{song_name}_lyrics.json"

        return {
            "status": "completed",
            "jobId": job_id,
            "language": result["language"],
            "totalWords": len(result["words"]),
            "lyricsFile": str(json_path.relative_to(BASE_DIR)),
            "words": result["words"],
            "validation": result.get("validation", {})
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Audio processing failed: {str(error)}"
        )

    finally:
        await file.close()
