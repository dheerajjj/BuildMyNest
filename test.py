from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=__import__('os').getenv('BROWSER_PATH'),args=['--no-sandbox'])
 t=b.new_page(viewport={'width':375,'height':812})
 errors=[]
 t.on("pageerror",lambda e:errors.append(str(e)))
 t.goto(Path('dist/index.html').resolve().as_uri())
 t.set_default_timeout(3000)
 t.screenshot(path='/tmp/home.png')
 t.locator('.card').nth(1).click()
 t.fill('#brief','36 by 60, 3 bhk, west facing, Kerala')
 t.get_by_text('Use my brief',exact=False).click()
 assert t.locator('#beds').input_value()=='3'
 t.get_by_text('3D model',exact=True).click()
 t.locator('canvas').screenshot(path='/tmp/model.png')
 t.get_by_text('Pause',exact=True).click()
 t.get_by_text('Mirror plan').click()
 t.get_by_text('Floor plan',exact=True).click()
 t.get_by_text('Interiors',exact=True).click()
 t.get_by_text('Save design').click()
 t.get_by_text('Engineer brief',exact=False).click()
 assert 'Bed 3' in t.inner_text('#report')
 t.pdf(path='/tmp/report.pdf')
 t.keyboard.press('Escape')
 t.click('nav a[href="#saved"]')
 t.click('.card')
 assert t.input_value('#w')=='36'
 t.fill('#w','20')
 assert t.inner_text('#notice')
 assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
 assert not errors,errors
 print('passed')
