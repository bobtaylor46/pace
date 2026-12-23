"""PACE // local server: like `python -m http.server`, but tells the browser never to reuse old copies of files.
Without this, a browser can keep an old store.js next to a new app.js after an update and the lab breaks.
  python shared/serve.py [port] [--open]     --open also opens PACE once the server answers
Progress is kept per browser, so --open uses the browser the progress was moved to (shared/move.html reports it)."""
import functools
import http.server
import os
import socket
import subprocess
import sys
import webbrowser

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = next((int(a) for a in sys.argv[1:] if a.isdigit()), 8765)
URL = f"http://127.0.0.1:{PORT}/"
BROWSER = os.path.join(ROOT, "shared", ".browser")
PROGRAMS = {"chrome": r"Google\Chrome\Application\chrome.exe", "edge": r"Microsoft\Edge\Application\msedge.exe"}


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, must-revalidate")
        super().end_headers()

    def do_POST(self):
        name = self.rfile.read(min(int(self.headers.get("Content-Length") or 0), 20)).decode("ascii", "ignore")
        ok = self.path == "/_browser" and name in PROGRAMS and self.headers.get("Origin") == URL[:-1]
        if ok:
            with open(BROWSER, "w") as f:
                f.write(name)
        self.send_response(204 if ok else 403)
        self.end_headers()

    def log_message(self, *args):
        pass


def open_pace():
    try:
        with open(BROWSER) as f:
            rel = PROGRAMS[f.read().strip()]
        for base in ("PROGRAMFILES", "PROGRAMFILES(X86)", "LOCALAPPDATA"):
            exe = os.path.join(os.environ.get(base, ""), rel)
            if os.path.isfile(exe):
                subprocess.Popen([exe, URL])
                return
    except (OSError, KeyError):
        pass
    webbrowser.open(URL)


def running():
    with socket.socket() as s:
        s.settimeout(0.5)
        return s.connect_ex(("127.0.0.1", PORT)) == 0


if __name__ == "__main__":
    wants_open = "--open" in sys.argv
    if running():
        print(f"PACE is already running at {URL}")
        if wants_open:
            open_pace()
        sys.exit(0)
    handler = functools.partial(NoCacheHandler, directory=ROOT)
    with http.server.ThreadingHTTPServer(("127.0.0.1", PORT), handler) as httpd:
        print(f"PACE is running at {URL}\nKeep this window open while you use PACE. Close it to stop.", flush=True)
        if wants_open:
            open_pace()
        httpd.serve_forever()
