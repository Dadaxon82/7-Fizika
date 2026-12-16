"""Generate the optional Uzbek MP3 cache from published textbook text.

From repository root, install playwright and edge-tts, then run
python -m playwright install chromium
python gen/audio_uz.py mavzu-1-1.html
python gen/audio_uz.py

Uses the online speech service through edge-tts. Only fixed lesson text is
submitted. No student inputs, personal profiles or saved results are loaded.
Review files before committing audio/uz to the published branch.
"""
import argparse
import asyncio
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / 'audio' / 'uz'
VOICE = 'uz-UZ-SardorNeural'


async def collect(names):
    from playwright.async_api import async_playwright
    texts = {}
    async with async_playwright() as pw:
        browser = await pw.chromium.launch()
        page = await browser.new_page()
        await page.route('https://**', lambda route: route.abort())
        await page.route('http://**', lambda route: route.abort())
        for name in names:
            if not re.fullmatch(r'(?:mavzu|mashq)-\d+-\d+\.html|lab-\d+\.html|index\.html', name):
                raise ValueError(name)
            await page.goto((ROOT / name).as_uri())
            items = await page.evaluate('window.YAF_TTS.items()')
            if len(items) < 2:
                raise RuntimeError(f'No reading blocks on {name}')
            for item in items:
                if texts.setdefault(item['h'], item['t']) != item['t']:
                    raise RuntimeError('Audio hash collision')
        await browser.close()
    return texts


async def main(names):
    import edge_tts
    texts = await collect(names)
    DEST.mkdir(exist_ok=True, parents=True)
    manifest = DEST / 'manifest.json'
    for key, text in texts.items():
        target = DEST / (key + '.mp3')
        if target.exists() and target.stat().st_size:
            continue
        temp = target.with_suffix('.part')
        for attempt in range(3):
            try:
                await edge_tts.Communicate(text, VOICE).save(str(temp))
                if not temp.stat().st_size:
                    raise ValueError('Empty recording')
                temp.replace(target)
                break
            except Exception:
                temp.unlink(missing_ok=True)
                if attempt == 2:
                    raise
                await asyncio.sleep(3 * (attempt + 1))
        files = sorted(p.stem for p in DEST.glob('*.mp3') if p.stat().st_size)
        draft = manifest.with_suffix('.tmp')
        draft.write_text(json.dumps(dict(voice=VOICE, files=files)), encoding='utf8')
        draft.replace(manifest)
        await asyncio.sleep(0.5)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('pages', nargs='*')
    pages = parser.parse_args().pages
    asyncio.run(main(pages or sorted(p.name for pat in
        ('mavzu-*.html', 'mashq-*.html', 'lab-*.html', 'index.html') for p in ROOT.glob(pat))))
