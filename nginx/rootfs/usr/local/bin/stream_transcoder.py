#!/usr/bin/env python3
"""Lightweight streaming H.264 + AAC HTTP transcoder for incompatible media."""

from __future__ import annotations

import json
import logging
import os
import shutil
import subprocess
import threading
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import PurePosixPath
from urllib.parse import quote, unquote, urlparse

logger = logging.getLogger("stream_transcoder")

HOST = os.environ.get("TRANSCODE_BIND", "127.0.0.1")
PORT = int(os.environ.get("TRANSCODE_PORT", "8099"))
UPSTREAM_BASE = os.environ.get("TRANSCODE_UPSTREAM", "http://127.0.0.1:8098").rstrip("/")
HWACCEL_MODE = os.environ.get("TRANSCODE_HWACCEL", "auto").strip().lower()
ALLOWED_PREFIXES = ("tv/", "movies/", "anime-crunchyroll/")
_VAAPI_READY: bool | None = None
_TRANSCODE_SEMAPHORE = threading.BoundedSemaphore(2)


def has_vaapi() -> bool:
    """Probe whether VAAPI H.264 hardware encoding works on /dev/dri/renderD128."""
    global _VAAPI_READY
    if HWACCEL_MODE == "cpu":
        return False
    if _VAAPI_READY is not None:
        return _VAAPI_READY
    if not os.path.exists("/dev/dri/renderD128"):
        _VAAPI_READY = False
        return False
    proc = subprocess.run(
        [
            "ffmpeg",
            "-hide_banner",
            "-loglevel",
            "error",
            "-f",
            "lavfi",
            "-i",
            "testsrc=duration=0.2:size=640x360",
            "-vaapi_device",
            "/dev/dri/renderD128",
            "-vf",
            "format=nv12,hwupload",
            "-c:v",
            "h264_vaapi",
            "-f",
            "null",
            "-",
        ],
        capture_output=True,
        text=True,
        timeout=10,
        check=False,
    )
    _VAAPI_READY = proc.returncode == 0
    return _VAAPI_READY


def sanitize_rel_path(raw_path: str) -> str | None:
    rel = unquote(raw_path).lstrip("/")
    if not rel or any(ch in rel for ch in ("\x00", "\r", "\n", "\\")):
        return None
    if rel.startswith("-"):
        return None
    parts = PurePosixPath(rel).parts
    if not parts or any(part in ("..", ".", "") for part in parts):
        return None
    norm = "/".join(parts)
    if norm.startswith("-") or not norm.startswith(ALLOWED_PREFIXES):
        return None
    return norm


class TranscodeHandler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, format: str, *args) -> None:  # noqa: A002
        return

    def do_HEAD(self) -> None:  # noqa: N802
        parsed = urlparse(self.path)
        if parsed.path in ("/transcode/health", "/health"):
            self.send_response(HTTPStatus.OK)
            self.send_header("Content-Type", "application/json")
            self.send_header("Connection", "close")
            self.end_headers()
            return
        if not parsed.path.startswith("/transcode/") or not sanitize_rel_path(parsed.path[len("/transcode/") :]):
            self.send_error(HTTPStatus.FORBIDDEN, "Invalid media path")
            return
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", "video/x-matroska")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Connection", "close")
        self.end_headers()

    def do_GET(self) -> None:  # noqa: N802
        parsed = urlparse(self.path)
        if parsed.path in ("/transcode/health", "/health"):
            payload = json.dumps({"ok": True, "vaapi": has_vaapi(), "upstream": UPSTREAM_BASE}).encode()
            self.send_response(HTTPStatus.OK)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(payload)))
            self.end_headers()
            self.wfile.write(payload)
            return

        if not parsed.path.startswith("/transcode/"):
            self.send_error(HTTPStatus.NOT_FOUND, "Not found")
            return

        rel = sanitize_rel_path(parsed.path[len("/transcode/") :])
        if not rel:
            self.send_error(HTTPStatus.FORBIDDEN, "Invalid media path")
            return

        src_url = f"{UPSTREAM_BASE}/{quote(rel)}"
        upstream_parsed = urlparse(UPSTREAM_BASE)
        src_parsed = urlparse(src_url)
        if (
            src_parsed.scheme not in ("http", "https")
            or src_parsed.scheme != upstream_parsed.scheme
            or src_parsed.netloc != upstream_parsed.netloc
            or any(ch.isspace() or ord(ch) < 32 for ch in src_url)
        ):
            self.send_error(HTTPStatus.FORBIDDEN, "Invalid upstream URL")
            return
        if not _TRANSCODE_SEMAPHORE.acquire(blocking=False):
            self.send_error(HTTPStatus.SERVICE_UNAVAILABLE, "Max concurrent transcodes reached")
            return
        proc = None
        try:
            cmd = [
                "ffmpeg",
                "-hide_banner",
                "-loglevel",
                "error",
                "-readrate",
                "2.0",
                "-readrate_initial_burst",
                "10",
                "-i",
                src_url,
                "-map",
                "0:v:0",
                "-map",
                "0:a:0?",
            ]
            if has_vaapi():
                cmd.extend(
                    [
                        "-vaapi_device",
                        "/dev/dri/renderD128",
                        "-vf",
                        "format=nv12,hwupload",
                        "-c:v",
                        "h264_vaapi",
                        "-qp",
                        "22",
                    ]
                )
            else:
                cmd.extend(
                    ["-c:v", "libx264", "-preset", "ultrafast", "-crf", "22", "-pix_fmt", "yuv420p", "-threads", "4"]
                )
            cmd.extend(["-c:a", "aac", "-ac", "2", "-b:a", "192k", "-f", "matroska", "pipe:1"])

            proc = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, shell=False, close_fds=True)
            self.send_response(HTTPStatus.OK)
            self.send_header("Content-Type", "video/x-matroska")
            self.send_header("Cache-Control", "no-store")
            self.send_header("Connection", "close")
            self.end_headers()
            try:
                assert proc.stdout is not None
                shutil.copyfileobj(proc.stdout, self.wfile, length=65536)
            except (BrokenPipeError, ConnectionResetError) as exc:
                logger.debug("Client disconnected during transcode stream: %s", type(exc).__name__)
        finally:
            if proc is not None and proc.poll() is None:
                proc.kill()
                try:
                    proc.wait(timeout=3)
                except subprocess.TimeoutExpired:
                    logger.warning("Timed out waiting for terminated ffmpeg process")
            _TRANSCODE_SEMAPHORE.release()


def main() -> int:
    server = ThreadingHTTPServer((HOST, PORT), TranscodeHandler)
    server.daemon_threads = True
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        logger.info("Shutting down stream transcoder")
    finally:
        server.server_close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
