"""Run with python tests/mobile.py after starting the local preview. Uses isolated storage."""
from pathlib import Path
import re
import sys
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
url = re.search('href="(http[^"]+)"', (root / "Abrir-Leos.html").read_text(encoding="utf-8")).group(1)
output = root / ".checks"
output.mkdir(exist_ok=True)


def check(pw, engine):
    browser = getattr(pw, engine).launch(headless=True)
    context = browser.new_context(viewport={"width":402, "height":874}, is_mobile=True,
                                  has_touch=True, locale="es-ES", accept_downloads=True)
    errors = []

    def open_page():
        page = context.new_page()
        page.set_default_timeout(4500)
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
        page.goto(url, wait_until="networkidle")
        return page

    page = open_page()

    def button(label):
        return page.get_by_role("button", name=label, exact=True)

    def field(name):
        return page.get_by_label(name, exact=True)

    def tap(name):
        button(name).tap()

    def shot(name):
        page.screenshot(path=output / (engine + "-" + name + ".png"), animations="disabled")

    try:
        expect(page.get_by_text("Hola, Leo")).to_be_visible()
        shot("inicio")
        tap("Nueva nota")
        field("Título").fill("Reunión de diseño")
        field("Contenido").fill("Comprobar el guardado\nSegunda línea")
        tap("Color lila")
        tap("Fijar")
        page.close()
        page = open_page()
        tap("Abrir Reunión de diseño")
        expect(field("Contenido")).to_have_value("Comprobar el guardado\nSegunda línea")
        expect(button("Desfijar")).to_be_visible()
        field("Contenido").fill("Decisión de prueba")
        tap("Desfijar")
        tap("Listo")
        tap("Buscar")
        field("Buscar notas y listas").fill("decision reunion")
        expect(button("Abrir Reunión de diseño")).to_be_visible()
        expect(button("Abrir La compra")).to_have_count(0)
        shot("buscar")
        tap("Inicio")
        tap("Crear")
        shot("menu")
        page.get_by_role("dialog").get_by_role("button", name="Nueva lista").tap()
        field("Título").fill("Equipaje")
        field("Título").press("Enter")
        expect(field("Elemento 1")).to_be_focused()
        field("Elemento 1").fill("Bañador")
        field("Elemento 1").press("Enter")
        expect(field("Elemento 2")).to_be_focused()
        field("Elemento 2").fill("Cámara")
        tap("Marcar Bañador")
        shot("lista")
        expect(page.get_by_text("1 de 2 completados")).to_be_visible()
        tap("Listo")
        tap("Listas")
        tap("Abrir Equipaje")
        expect(button("Desmarcar Bañador")).to_be_visible()
        tap("Quitar elemento 2")
        tap("Listo")
        tap("Notas")
        tap("Abrir Reunión de diseño")
        tap("Mover a la papelera")
        tap("Confirmar borrado")
        expect(button("Abrir Reunión de diseño")).to_have_count(0)
        tap("Inicio")
        tap("Abrir La compra")
        tap("Marcar Tomates")
        tap("Listo")
        tap("Ajustes")
        field("Nombre").fill("Marta")
        tap("Guardar nombre")
        shot("ajustes")
        tap("Papelera")
        tap("Abrir Reunión de diseño")
        tap("Restaurar")
        tap("Volver")
        tap("Quitar ejemplos")
        tap("Quitar ejemplos originales")
        with page.expect_download() as download:
            tap("Exportar a texto")
        data = download.value.path().read_text(encoding="utf-8")
        assert "Decisión de prueba" in data and "[x] Bañador" in data and "[x] Tomates" in data
        assert "Ideas de viaje" not in data
        tap("Volver")
        page.reload(wait_until="networkidle")
        expect(page.get_by_text("Hola, Marta")).to_be_visible()
        expect(button("Abrir La compra")).to_be_visible()
        expect(button("Abrir Ideas de viaje")).to_have_count(0)
        tap("Ver todo")
        tap("Cambiar orden")
        expect(button("Abrir Equipaje")).to_be_visible()
        tap("Volver")
        page.set_viewport_size({"width": 320, "height": 650})
        shot("mini")
        tap("Abrir Reunión de diseño")
        shot("nota")
        tap("Listo")
        assert not errors, errors
        print(engine, "OK")
    except Exception:
        shot("error")
        print(page.locator("body").aria_snapshot()[:1700].encode("ascii","ignore"), errors)
        raise
    finally:
        browser.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        for engine in sys.argv[1:] or ("webkit", "chromium"):
            check(pw, engine)
