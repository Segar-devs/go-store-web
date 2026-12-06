"""Servidor SPA para el frontend de la tienda.

Sirve index.html para cualquier ruta sin extensión, de modo que
/cart, /product, /login y /orders funcionen al recargar.
"""
import http.server
import os
import socketserver

FRONTEND = os.path.dirname(os.path.abspath(__file__))
PORT = int(os.environ.get("PORT", "8765"))


class SPAHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=FRONTEND, **kwargs)

    def do_GET(self):
        path = self.path.split("?")[0]
        if "." in os.path.basename(path):
            return super().do_GET()
        self.path = "/index.html"
        return super().do_GET()

    def log_message(self, *args):
        pass


if __name__ == "__main__":
    with socketserver.TCPServer(("", PORT), SPAHandler) as httpd:
        print(f"Frontend en http://127.0.0.1:{PORT}")
        httpd.serve_forever()
