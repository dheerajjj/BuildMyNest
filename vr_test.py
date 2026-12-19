from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('BROWSER_PATH'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 t=b.new_page(viewport={'width':1250,'height':900})
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.set_default_timeout(4000)
 t.goto(Path('dist/reference-studio.html').resolve().as_uri()+'#studio')
 def click(n):t.get_by_role('button',name=n,exact=True).click()
 click('Floor plan')
 t.locator('#drawing').screenshot(path='/tmp/plan.png')
 click('Walkthrough')
 for name in ['Living','Kitchen','Bed 1','Bath','Garden']:
  click(name)
  t.wait_for_timeout(600)
  a=t.locator('#vr').screenshot(path='/tmp/'+name+'.png')
  click('← Left')
  assert a!=t.locator('#vr').screenshot(),name
 assert not errors,errors
 print('VR passed')
