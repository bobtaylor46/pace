"""PACE // local server: like `python -m http.server`, but tells the browser never to reuse old copies of files.
Without this, a browser can keep an old store.js next to a new app.js after an update and the lab breaks."""
import functools
import http.server
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8765


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, must-revalidate")
        super().end_headers()


if __name__ == "__main__":
    handler = functools.partial(NoCacheHandler, directory=ROOT)
    with http.server.ThreadingHTTPServer(("127.0.0.1", PORT), handler) as httpd:
        print(f"PACE serving {ROOT} at http://127.0.0.1:{PORT}/ (Ctrl+C to stop)")
        httpd.serve_forever()
