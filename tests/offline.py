"""Check the packed application in a fresh browser, then stop serving files."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
from zipfile import ZipFile
from playwright.sync_api import sync_playwright, expect
import sys


class Static(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript', '.ttf': 'font/ttf',
                      '.webmanifest': 'application/manifest+json'}

    def log_message(self, fmt, *args):
        pass


def check(engine, directory):
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Static, directory=directory))
    address = f'http://127.0.0.1:{server.server_port}/'
    Thread(target=server.serve_forever, daemon=True).start()
    browser = engine.launch(headless=True)
    context = browser.new_context(viewport={'width': 402, 'height': 874}, is_mobile=True, has_touch=True)
    errors = []

    def open_app():
        page = context.new_page()
        page.set_default_timeout(9000)
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('requestfailed', lambda req: errors.append(req.url))
        page.goto(address, wait_until='networkidle')
        expect(page.get_by_text('Hola, Leo')).to_be_visible()
        return page

    try:
        page = open_app()
        page.wait_for_function('!!navigator.serviceWorker?.controller', timeout=10000)
        page.get_by_label('Nueva nota', exact=True).tap()
        page.get_by_label('Título', exact=True).fill('Viaje sin cobertura')
        page.close()
        server.shutdown()
        server.server_close()
        context.set_offline(True)
        page = open_app()
        page.get_by_label('Abrir Viaje sin cobertura', exact=True).tap()
        page.get_by_label('Contenido', exact=True).fill('Escrito sin conexión')
        page.get_by_label('Listo', exact=True).tap()
        page.close()
        page = open_app()
        expect(page.get_by_text('Escrito sin conexión')).to_be_visible()
        page.get_by_label('Abrir La compra', exact=True).tap()
        page.get_by_label('Marcar Tomates', exact=True).tap()
        page.reload(wait_until='networkidle')
        expect(page.get_by_text('3 de 5 completados')).to_be_visible()
        assert not errors, errors
        print(engine.name, 'OK')
    finally:
        server.shutdown()
        server.server_close()
        browser.close()


if __name__ == '__main__':
    with TemporaryDirectory() as directory, sync_playwright() as pw:
        with ZipFile(Path(__file__).resolve().parents[1] / 'Leos-PWA.zip') as archive:
            archive.extractall(directory)
        for engine in sys.argv[1:] or ('webkit', 'chromium'):
            check(getattr(pw, engine), directory)
