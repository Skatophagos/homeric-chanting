"""Browser check of the built index.html (needs Playwright and Chrome):
   python3 test/browser.py
Opens the page from disk, goes through every passage, the learned model, playback and the two downloads."""
import asyncio, os, sys
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME, args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width': 1400, 'height': 1000}, accept_downloads=True)
        errs = []
        pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)))
        pg.on('console', lambda m: errs.append('console: ' + m.text) if m.type == 'error' else None)
        reqs = []
        pg.on('request', lambda r: reqs.append(r.url) if not r.url.startswith(('file:', 'data:', 'blob:')) else None)
        await pg.goto('file://' + os.path.join(ROOT, 'index.html'))
        await pg.wait_for_selector('.verse')
        fonts = await pg.evaluate("""async () => { await document.fonts.ready;
          return ['GFS Didot', 'Gentium Book Plus', 'IBM Plex Sans', 'IBM Plex Mono'].map(f => f + ': ' + document.fonts.check('16px "' + f + '"', 'μῆνιν Aa')); }""")
        print('fonts', fonts)
        opts = await pg.eval_on_selector_all('#sel-passage option', 'os => os.map(o => o.value)')
        for v in opts:
            if v == 'custom': continue
            await pg.select_option('#sel-passage', v); await pg.wait_for_timeout(250)
            print(f'{v:8} verses {await pg.locator(".verse").count():3}  errors {await pg.locator(".verse .err").count()}')
        await pg.select_option('#sel-passage', 'dagm21'); await pg.wait_for_timeout(300)
        for kind in ('csv', 'json'):
            async with pg.expect_download() as d:
                await pg.click(f'[data-act="dl-{kind}"]')
            dl = await d.value
            path = await dl.path()
            print('download', dl.suggested_filename, os.path.getsize(path), 'bytes')
        await pg.click('#verse0 [data-act="playline"]'); await pg.wait_for_timeout(800); await pg.click('#b-play')
        await pg.select_option('#sel-passage', 'il1'); await pg.wait_for_timeout(300)
        await pg.click('[data-model="learned"]'); await pg.wait_for_timeout(400)
        print('learned:', (await pg.locator('button.tile').first.inner_text()).replace('\n', ' | '))
        await pg.click('[data-model="rules"]'); await pg.click('#lang-zh'); await pg.wait_for_timeout(300)
        print('zh about ends:', (await pg.locator('#about').inner_text())[-120:].replace('\n', ' '))
        print('network requests:', reqs or 'none')
        print('\n'.join(errs) or 'no page errors')
        await b.close()
        sys.exit(1 if errs else 0)
asyncio.run(main())
