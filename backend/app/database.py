"""MongoDB connection management."""
import logging
from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from .config import settings

logger = logging.getLogger(__name__)

_client: AsyncIOMotorClient | None = None
_db: AsyncIOMotorDatabase | None = None


async def connect_db():
    """Connect to MongoDB on startup."""
    global _client, _db
    logger.info(f"[MongoDB] Connecting to {settings.MONGODB_URI[:30]}...")
    _client = AsyncIOMotorClient(settings.MONGODB_URI)
    _db = _client[settings.MONGODB_DB_NAME]

    await _create_indexes()
    logger.info(f"[MongoDB] Connected to database: {settings.MONGODB_DB_NAME}")


async def close_db():
    """Disconnect from MongoDB on shutdown."""
    global _client
    if _client:
        _client.close()
        logger.info("[MongoDB] Connection closed")


async def _create_indexes():
    """Create collection indexes."""
    db = get_db()

    await db.threads.create_index([("user_id", 1), ("updated_at", -1)])
    await db.messages.create_index([("thread_id", 1), ("created_at", 1)])

    logger.info("[MongoDB] Indexes created")


def get_db() -> AsyncIOMotorDatabase:
    """Return the database instance."""
    if _db is None:
        raise RuntimeError("Database not connected. Call connect_db() first.")
    return _db
