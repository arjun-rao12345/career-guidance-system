from __future__ import annotations

import os
import socket
import sys

import uvicorn


def is_port_bindable(port: int) -> bool:
    """Checks whether the operating system allows binding to the given port."""
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
            sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
            sock.bind(("0.0.0.0", port))
            return True
    except OSError:
        return False


def find_available_port(base_port: int, max_attempts: int = 10) -> int:
    for offset in range(max_attempts + 1):
        candidate = base_port + offset
        if is_port_bindable(candidate):
            if offset > 0:
                print(f"[Backend] Port {base_port} busy; using alternate port {candidate}")
            return candidate
    raise RuntimeError(f"No available port found in range {base_port}-{base_port + max_attempts}")


if __name__ == "__main__":
    base_port = int(os.getenv("PORT", "8010"))
    selected_port = find_available_port(base_port)
    reload_enabled = "--reload" in sys.argv
    print(f"[Backend] Starting FastAPI server on http://127.0.0.1:{selected_port}")
    uvicorn.run("backend.main:app", host="0.0.0.0", port=selected_port, reload=reload_enabled)
