"""Takes the README pictures from the built site in dist/."""
import functools
import http.server
import os
import threading
from playwright.sync_api import sync_playwright

here = os.path.dirname(os.path.abspath(__file__))
handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=os.path.join(here, '..', 'dist'))
server = http.server.ThreadingHTTPServer(('127.0.0.1', 8127), handler)
threading.Thread(target=server.serve_forever, daemon=True).start()

NIGHT_AR = "localStorage.setItem('tabeq-lang','ar');localStorage.setItem('tabeq-night','yes')"
SHOTS = [
    ('laptop-start', 1366, 768, '', 0), ('laptop-end', 1366, 768, '', 0.97), ('laptop-projects', 1366, 900, '', 'projects'),
    ('laptop-cost', 1366, 980, '', 'design'), ('laptop-arabic', 1366, 980, NIGHT_AR, 'design'),
    ('phone-start', 390, 844, '', 0), ('phone-end', 390, 844, '', 0.97), ('phone-services', 390, 844, '', 'services'), ('phone-projects', 390, 844, '', 'projects'),
]
with sync_playwright() as p:
    browser = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    for name, width, height, before, place in SHOTS:
        context = browser.new_context(viewport={'width': width, 'height': height})
        context.add_init_script(before)
        page = context.new_page()
        page.set_default_timeout(90000)
        page.goto('http://127.0.0.1:8127/')
        page.wait_for_timeout(3000)
        if isinstance(place, str):
            page.evaluate("id => document.getElementById(id).scrollIntoView({ behavior: 'instant' })", place)
        else:
            page.evaluate("k => scrollTo({ top: (document.querySelector('.build').offsetHeight - innerHeight) * k, behavior: 'instant' })", place)
        page.wait_for_timeout(9000)
        page.screenshot(path=f'{here}/{name}.png')
        context.close()
    browser.close()
