from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Timer
import time
import webbrowser

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"

if not (DIST / "index.html").is_file():
    raise SystemExit("dist/index.html was not found. Please update the GitHub repository first.")


class NoCacheHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(DIST), **kwargs)

    def send_head(self):
        # Ignore conditional requests so an old cached blank page cannot be reused.
        if "If-Modified-Since" in self.headers:
            del self.headers["If-Modified-Since"]
        return super().send_head()

    def end_headers(self):
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        super().end_headers()


server = None
selected_port = None
for candidate in range(5173, 5190):
    try:
        server = ThreadingHTTPServer(("127.0.0.1", candidate), NoCacheHandler)
        selected_port = candidate
        break
    except OSError:
        continue

if server is None:
    raise SystemExit("Ports 5173–5189 are already in use. Close an old Water Rocket server window and try again.")

server.daemon_threads = True
url = "http://127.0.0.1:{}/?refresh={}".format(selected_port, int(time.time()))
print("成成水火箭本地服务器已启动：{}".format(url), flush=True)
print("缓存已禁用；本服务仅监听 127.0.0.1。关闭此窗口即可停止。", flush=True)
Timer(1.0, lambda: webbrowser.open(url, new=1)).start()

try:
    server.serve_forever()
except KeyboardInterrupt:
    print("\n本地服务器已停止。", flush=True)
finally:
    server.server_close()
