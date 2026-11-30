"""Local pagination exercise. Run with Python 3.9+."""
from http.server import BaseHTTPRequestHandler, HTTPServer
import json
from urllib.parse import parse_qs, urlsplit

ORDERS = ["A01", "A02", "A03", "A04", "A05"]
PAGE = """<!doctype html><html lang="zh"><meta charset="utf-8"><title>订单分页</title>
<h1>订单</h1><ol></ol><button>下一页</button><output></output><script>
let page = 1;
async function show() {
  const response = await fetch('/orders?page=' + page);
  const items = await response.json();
  document.querySelector('ol').replaceChildren(...items.map(x => {
    const li = document.createElement('li'); li.textContent=x; return li;
  }));
  document.querySelector('output').textContent = '第 ' + page + ' 页';
  document.querySelector('button').disabled = items.length < 2;
}
document.querySelector('button').onclick=()=>{page++;show()};show();
</script></html>"""


class Orders(BaseHTTPRequestHandler):
    def do_GET(self):
        url = urlsplit(self.path)
        if url.path == "/":
            content, mime = PAGE.encode(), "text/html; charset=utf-8"
        elif url.path == "/orders":
            try:
                page = int(parse_qs(url.query, keep_blank_values=True).get("page", ["1"])[0])
                if page < 1:
                    raise ValueError
            except ValueError:
                self.send_error(400)
                return
            start = (page - 1) * 2
            content, mime = json.dumps(ORDERS[start:start + 2]).encode(), "application/json"
        else:
            self.send_error(404)
            return
        self.send_response(200)
        self.send_header("Content-Type", mime)
        self.end_headers()
        self.wfile.write(content)


if __name__ == "__main__":
    HTTPServer(("127.0.0.1", 8787), Orders).serve_forever()
