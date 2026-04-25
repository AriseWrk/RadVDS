"""
In-memory log storage for admin dashboard
"""
from datetime import datetime, timezone
from typing import Optional
from collections import deque
import threading
import logging


logger = logging.getLogger(__name__)


class LogEntry:
    def __init__(self, level: str, category: str, message: str, source: str = "system", user: Optional[str] = None):
        self.id = f"{int(datetime.now(timezone.utc).timestamp() * 1000)}-{id(self) % 10000}"
        self.timestamp = datetime.now(timezone.utc)
        self.level = level  # error, warning, info, success, auth, user_mgmt
        self.category = category  # system, auth, user, role, api
        self.message = message
        self.source = source
        self.user = user

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "timestamp": self.timestamp.isoformat(),
            "level": self.level,
            "category": self.category,
            "message": self.message,
            "source": self.source,
            "user": self.user,
        }


class LogStore:
    """Thread-safe in-memory log storage with rotation"""
    
    def __init__(self, max_entries: int = 5000):
        self._logs: deque = deque(maxlen=max_entries)
        self._lock = threading.Lock()
        self._listeners = []

    def add(self, level: str, category: str, message: str, source: str = "system", user: Optional[str] = None) -> LogEntry:
        entry = LogEntry(level, category, message, source, user)
        with self._lock:
            self._logs.appendleft(entry)  # Newest first
        
        # Notify listeners (for SSE)
        for callback in self._listeners:
            try:
                callback(entry)
            except Exception:
                logger.exception("Log listener callback failed")
        
        return entry

    def get_logs(
        self,
        level: Optional[str] = None,
        category: Optional[str] = None,
        search: Optional[str] = None,
        limit: int = 100,
        offset: int = 0,
    ) -> tuple[list[dict], int]:
        with self._lock:
            logs = list(self._logs)
        
        # Filter
        if level:
            logs = [l for l in logs if l.level == level]
        if category:
            logs = [l for l in logs if l.category == category]
        if search:
            search_lower = search.lower()
            logs = [l for l in logs if search_lower in l.message.lower() or (l.user and search_lower in l.user.lower())]
        
        total = len(logs)
        paginated = logs[offset:offset + limit]
        
        return [l.to_dict() for l in paginated], total

    def get_stats(self) -> dict:
        with self._lock:
            logs = list(self._logs)
        
        stats = {"total": len(logs), "by_level": {}, "by_category": {}, "last_hour": 0}
        now = datetime.now(timezone.utc)
        
        for log in logs:
            # By level
            stats["by_level"][log.level] = stats["by_level"].get(log.level, 0) + 1
            # By category
            stats["by_category"][log.category] = stats["by_category"].get(log.category, 0) + 1
            # Last hour
            if (now - log.timestamp).total_seconds() < 3600:
                stats["last_hour"] += 1
        
        return stats

    def add_listener(self, callback):
        self._listeners.append(callback)

    def clear(self):
        with self._lock:
            self._logs.clear()


# Global instance
log_store = LogStore()
