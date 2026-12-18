"""Servidor local para ver la web sin que el navegador guarde cache.

Uso:  python3 serve.py        (abre en http://localhost:8099)
"""
import http.server
import socketserver

PORT = 8099


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, max-age=0")
        super().end_headers()


socketserver.TCPServer.allow_reuse_address = True
with socketserver.TCPServer(("", PORT), NoCacheHandler) as httpd:
    print(f"YouRock en http://localhost:{PORT}  (Ctrl+C para frenar)")
    httpd.serve_forever()
