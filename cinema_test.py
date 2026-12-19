from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('BROWSER_PATH'),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 t=b.new_page(viewport={'width':1280,'height':960})
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.set_default_timeout(4000)
 t.goto(Path('dist/reference-studio.html').resolve().as_uri()+'#studio')
 t.select_option('#style','3')
 t.select_option('#finish','0')
 t.select_option('#beds','3')
 assert t.locator('.finish0').count()==1
 t.screenshot(path='/tmp/studio.png')
 t.get_by_text('MEP',exact=True).click()
 t.get_by_role('button',name='Plumbing').click()
 assert t.locator('#drawing circle').count()==2
 t.get_by_text('Video study',exact=True).click()
 print(t.inner_text('#cinema'),errors,flush=True)
 t.click('#play')
 t.locator('#movie').screenshot(path='/tmp/shot.png')
 t.eval_on_selector('#seek',"(s)=>{s.value=6;s.dispatchEvent(new Event('input'))}")
 t.locator('#movie').screenshot(path='/tmp/kitchen.png')
 assert 'Kitchen' in t.inner_text('#shot')
 t.eval_on_selector('#seek',"(s)=>{s.value=9;s.dispatchEvent(new Event('input'))}")
 t.locator('#movie').screenshot(path='/tmp/ref.png')
 t.click('#export')
 t.wait_for_selector('#download',timeout=55000)
 with t.expect_download() as info:t.click('#download')
 info.value.save_as('/tmp/tour.webm')
 assert not errors,errors
 print('Video passed')
