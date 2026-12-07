import os; os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH','/opt/pw-browsers')
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1300,'height':800}, device_scale_factor=2)
    pg.goto('file:///home/claude/ph/a/gallery.html'); pg.wait_for_timeout(1500)
    for i in range(1,7): pg.locator('#s%d'%i).screenshot(path='/home/claude/ph/g%d.png'%i)
    b.close()
