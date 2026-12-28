"""Loopback-only HTTP fixture for RangeCases.cs. Stop with Ctrl+C."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import time


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.headers.get('Range') != 'bytes=3-':
            self.send_error(400)
            return
        if self.path == '/stall':
            time.sleep(7)
            return
        responses = {
            '/resume': (206, b'def'), '/bad': (206, b'def'), '/ignore': (200, b'UVWXYZ'),
            '/416': (416, b''), '/429': (429, b''), '/503': (503, b''),
        }
        code, body = responses.get(self.path, (404, b''))
        self.send_response(code)
        if code == 206:
            suffix = '3-5/6' if self.path == '/resume' else '2-4/6'
            self.send_header('Content-Range', 'bytes ' + suffix)
        if code in (429, 503):
            self.send_header('Retry-After', '3')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)


if __name__ == '__main__':
    with ThreadingHTTPServer(('127.0.0.1', 0), Handler) as server:
        print(f'R4_HTTP=http://127.0.0.1:{server.server_port}/', flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
