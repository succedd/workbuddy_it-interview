from threading import Thread
from playwright.sync_api import expect, sync_playwright
from app import Orders, HTTPServer

with HTTPServer(("127.0.0.1", 0), Orders) as server:
    thread = Thread(target=server.serve_forever)
    thread.start()
    try:
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch()
            page = browser.new_page()
            page.goto(f"http://127.0.0.1:{server.server_port}")
            for index, items in enumerate([["A01", "A02"], ["A03", "A04"], ["A05"]]):
                if index:
                    page.get_by_role("button").click()
                expect(page.get_by_role("listitem")).to_have_text(items)
            expect(page.get_by_role("button")).to_be_disabled()
            browser.close()
    finally:
        server.shutdown()
        thread.join()
