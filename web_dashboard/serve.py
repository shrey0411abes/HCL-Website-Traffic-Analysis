"""
Lightweight local HTTP server for the HCL Website Traffic Analysis web dashboard.
Automatically ensures dashboard_data.json is built from data/*.csv on startup.
"""

from __future__ import annotations

import argparse
import functools
import http.server
import socketserver
from pathlib import Path

from build_data import DATA_DIR, OUT_PATH, build_dashboard_data

WEB_DIR = Path(__file__).resolve().parent


class DashboardHTTPHandler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".js": "application/javascript; charset=utf-8",
        ".mjs": "application/javascript; charset=utf-8",
        ".css": "text/css; charset=utf-8",
        ".json": "application/json; charset=utf-8",
        ".html": "text/html; charset=utf-8",
        ".svg": "image/svg+xml",
    }

    def end_headers(self) -> None:
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


class ReusableThreadingServer(socketserver.ThreadingMixIn, socketserver.TCPServer):
    allow_reuse_address = True
    daemon_threads = True


def ensure_fresh_data() -> None:
    daily_csv = DATA_DIR / "daily_website_traffic.csv"
    event_csv = DATA_DIR / "event_level_sample.csv"
    if not OUT_PATH.exists():
        print("dashboard_data.json not found — building from source CSVs...")
        build_dashboard_data()
        return

    out_mtime = OUT_PATH.stat().st_mtime
    if daily_csv.stat().st_mtime > out_mtime or event_csv.stat().st_mtime > out_mtime:
        print("Source CSVs are newer than dashboard_data.json — rebuilding...")
        build_dashboard_data()


def main() -> None:
    parser = argparse.ArgumentParser(description="Serve the HCL Website Traffic Analysis web dashboard.")
    parser.add_argument("--host", default="127.0.0.1", help="Host interface to bind (default: 127.0.0.1)")
    parser.add_argument("--port", type=int, default=8050, help="Port to listen on (default: 8050)")
    args = parser.parse_args()

    ensure_fresh_data()
    handler = functools.partial(DashboardHTTPHandler, directory=str(WEB_DIR))

    with ReusableThreadingServer((args.host, args.port), handler) as httpd:
        print(f"HCL Website Traffic Intelligence serving at http://{args.host}:{args.port}")
        print("Press Ctrl+C to stop.")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nShutting down server.")


if __name__ == "__main__":
    main()
