#!/usr/bin/env python3
"""Management script for the backend."""
import uvicorn
import asyncio
from app.database import init_db


async def setup():
    print("Initializing database...")
    await init_db()
    print("Database initialized successfully!")


def run():
    asyncio.run(setup())
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)


if __name__ == "__main__":
    run()
