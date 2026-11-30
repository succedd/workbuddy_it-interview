import json
from threading import Thread
import unittest
from urllib.error import HTTPError
from urllib.request import urlopen
from app import HTTPServer, Orders


class Pagination(unittest.TestCase):
    def test_pages(self):
        with HTTPServer(("127.0.0.1", 0), Orders) as server:
            thread = Thread(target=server.serve_forever)
            thread.start()
            try:
                url = f"http://127.0.0.1:{server.server_port}/orders?page="
                for page, expected in enumerate([["A01", "A02"], ["A03", "A04"], ["A05"], []], 1):
                    with self.subTest(page=page), urlopen(url + str(page)) as response:
                        self.assertEqual(json.load(response), expected)
                for invalid in ["0", "-1", "x", ""]:
                    with self.assertRaises(HTTPError) as error:
                        urlopen(url + invalid)
                    self.assertEqual(error.exception.code, 400)
            finally:
                server.shutdown()
                thread.join()
