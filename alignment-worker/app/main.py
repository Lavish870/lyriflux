
from fastapi import FastAPI

app = FastAPI(
    title="LYRIFLUX Alignment Worker",
    description="Automatic vocal separation and word-level lyrics alignment",
    version="1.0.0"
)


@app.get("/health")
async def health_check():
    return {
        "status": "ok",
        "message": "LYRIFLUX Alignment Worker is running!"
    }
