"""Optional, real-device QA harness. Requires installed Python Playwright/Chromium.
Start node scripts/serve-b63b44.mjs in the same machine and network namespace.
Only synthetic data and ephemeral D1; never run against the published app.
"""
from playwright.sync_api import sync_playwright, expect
import os
URL = 'http://127.0.0.1:18744/qa/'
with sync_playwright() as p:
    path=os.environ.get('CHROMIUM')
    browser=p.chromium.launch(headless=True, **({'executable_path':path} if path else {}))
    context=browser.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    page=context.new_page()
    page.goto(URL)
    page.get_by_role('button',name='Activar copia de prueba').click()
    expect(page.get_by_text('Copia confirmada · revisión 1')).to_be_visible(timeout=30000)
    page.wait_for_function('!!navigator.serviceWorker.controller')
    expect(page.get_by_text('Inicio sin red preparado',exact=False)).to_be_visible()
    context.set_offline(True)
    page.reload()
    expect(page.get_by_text('Copia confirmada · revisión 1')).to_be_visible(timeout=30000)
    page.get_by_role('button',name='Ajustes',exact=True).click()
    page.get_by_text('Perfil técnico',exact=True).click()
    preference=page.get_by_label('Mis preferencias')
    preference.fill('Preferencias ficticias offline B44')
    expect(page.get_by_text('Cambios guardados · pendientes')).to_be_visible(timeout=30000)
    page.reload()
    expect(page.get_by_text('Cambios guardados · pendientes')).to_be_visible(timeout=30000)
    page.get_by_role('button',name='Ajustes',exact=True).click()
    page.get_by_text('Perfil técnico',exact=True).click()
    expect(page.get_by_label('Mis preferencias')).to_have_value('Preferencias ficticias offline B44')
    context.set_offline(False)
    page.locator('button.status').click()
    expect(page.get_by_text('Copia confirmada · revisión 2')).to_be_visible(timeout=30000)
    page.get_by_role('button',name='Plan',exact=True).click()
    page.get_by_role('button',name='Propuestas de ChatGPT').click()
    expect(page.get_by_role('dialog')).to_be_visible()
    expect(page.get_by_text('No hay propuestas.')).to_be_visible(timeout=30000)
    assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth+2'), 'Desbordamiento horizontal en iPhone simulado'
    page.get_by_role('button',name='Cerrar',exact=True).click()
    page.set_viewport_size({'width':820,'height':1180})
    page.get_by_role('button',name='Biblioteca',exact=True).click()
    assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth+2'), 'Desbordamiento horizontal en iPad simulado'
    print('OK · navegador real: arranque, recarga offline, recuperación, sincronización, bandeja y anchuras móviles')
    browser.close()
