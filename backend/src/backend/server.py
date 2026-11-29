from fastapi import FastAPI
import uvicorn

app = FastAPI()

def main():
    uvicorn.run(
        "backend.server:app",
        host="127.0.0.1",
        port=8000,
        reload=True,
    )
