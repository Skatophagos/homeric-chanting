"""Draws homeric-chanting-card.png (1200 x 630, the link-preview image) from the built page.
   python3 tools/card.py"""
import asyncio, os, base64
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME, args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 1060, 'height': 900}, device_scale_factor=2)
        await pg.emulate_media(color_scheme='light')
        await pg.goto('file://' + os.path.join(ROOT, 'index.html'))
        await pg.wait_for_selector('.verse')
        await pg.evaluate('document.fonts.ready')
        await pg.locator('#verse0 svg').first.screenshot(path='/tmp/card-verse4.png')
        await pg.click('button.tile[data-scale="seven"]'); await pg.wait_for_timeout(300)
        await pg.locator('#verse0 svg').first.screenshot(path='/tmp/card-verse7.png')
        img4 = base64.b64encode(open('/tmp/card-verse4.png', 'rb').read()).decode()
        img7 = base64.b64encode(open('/tmp/card-verse7.png', 'rb').read()).decode()
        import re
        fonts = re.sub(r'url\(([^)]+\.woff2)\)', lambda m: 'url(data:font/woff2;base64,' + base64.b64encode(open(os.path.join(ROOT, 'fonts', m.group(1)), 'rb').read()).decode() + ')',
                       open(os.path.join(ROOT, 'fonts', 'fonts.css'), encoding='utf8').read())
        html = f'''<!DOCTYPE html><html><head><meta charset="utf-8"><style>{fonts}
        body {{ margin: 0; width: 1200px; height: 630px; background: #F5F6F4; font-family: 'IBM Plex Sans', sans-serif; color: #1B252C; }}
        .wrap {{ display: grid; grid-template-columns: 430px 1fr; gap: 28px; padding: 54px 44px 40px 56px; box-sizing: border-box; height: 630px; }}
        h1 {{ font-family: 'GFS Didot', serif; font-weight: 400; font-size: 50px; line-height: 1.04; margin: 0; color: #2A5D8C; }}
        .gr {{ font-family: 'GFS Didot', serif; font-size: 27px; color: #5B6870; margin: 12px 0 18px; }}
        .sub {{ font-size: 21px; line-height: 1.42; color: #5B6870; margin: 0 0 22px; }}
        .chips span {{ display: inline-block; border: 1px solid #C7CECE; border-radius: 99px; padding: 6px 14px; margin: 0 6px 8px 0; font-size: 16px; background: #fff; }}
        .chips span.on {{ background: #2A5D8C; border-color: #2A5D8C; color: #fff; }}
        .fig {{ margin-top: 14px; font-size: 16px; color: #5B6870; }}
        .fig b {{ display: block; font-size: 58px; line-height: 1.05; font-weight: 600; color: #A8731A; }}
        .url {{ position: absolute; left: 56px; bottom: 30px; font-size: 16px; color: #5B6870; }}
        .panel {{ background: #fff; border-radius: 14px; border: 1px solid #DDE2E1; display: flex; flex-direction: column; justify-content: center; gap: 4px; padding: 16px 16px; }}
        .panel .ref {{ font-family: 'IBM Plex Mono', monospace; font-size: 13px; color: #5B6870; margin: 0 0 6px 4px; }}
        .panel .line {{ font-family: 'GFS Didot', serif; font-size: 25px; margin: 0 0 8px 4px; }}
        .panel img {{ width: 100%; display: block; }}
        </style></head><body><div class="wrap"><div>
        <h1>Singing Homer by the Accent</h1>
        <div class="gr">μῆνιν ἄειδε θεά</div>
        <p class="sub">The hexameter gives the rhythm, the word accents the rises and falls: every note’s probability, syllable by syllable.</p>
        <div class="chips"><span class="on">4-note phorminx</span><span>7-note lyre</span><span>7 notated pieces</span><span>learned model</span></div>
        <div class="fig"><b>97%</b>of 332 accented words in seven notated pieces peak on the accent</div>
        </div><div class="panel"><div class="line">μῆνιν ἄειδε θεὰ Πηληϊάδεω Ἀχιλῆος</div><div class="ref">Il. 1.1 · four notes (West 1981) · most likely melody</div><img src="data:image/png;base64,{img4}"><div class="ref" style="margin-top:10px">seven notes · probability of every note above each syllable</div><img src="data:image/png;base64,{img7}"></div></div>
        <div class="url">koprophagos.neocities.org/homeric-chanting</div></body></html>'''
        card = await b.new_page(viewport={'width': 1200, 'height': 630})
        await card.set_content(html)
        await card.evaluate('document.fonts.ready')
        await card.wait_for_timeout(300)
        await card.screenshot(path=os.path.join(ROOT, 'homeric-chanting-card.png'))
        await b.close()
asyncio.run(main())
