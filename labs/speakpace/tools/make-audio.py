"""Makes audio/*.mp3 and js/audio-index.js: the lab's sentences and words, read by Microsoft's 曉臻 (Taiwan Mandarin).

Run it again after adding sentences or words; it only makes what is missing.
  pip install edge-tts        (unofficial; sends the texts to Microsoft)
  python tools/make-audio.py
"""
import asyncio, hashlib, json, pathlib, subprocess
import edge_tts

VOICE = 'zh-TW-HsiaoChenNeural'
LAB = pathlib.Path(__file__).resolve().parent.parent
OUT = LAB / 'audio'


def name(text):
    return hashlib.sha1(text.encode('utf-8')).hexdigest()[:10]


async def make(text, gate):
    path = OUT / (name(text) + '.mp3')
    if path.exists() and path.stat().st_size > 2000:
        return True
    async with gate:
        for wait in (1, 3, 8):
            try:
                data = b''.join([c['data'] async for c in edge_tts.Communicate(text, VOICE).stream() if c['type'] == 'audio'])
                if len(data) > 2000:
                    path.write_bytes(data)
                    return True
            except Exception as e:  # network or service hiccup: try again
                print('retry', text, type(e).__name__)
            await asyncio.sleep(wait)
    print('FAILED', text)
    return False


async def main():
    OUT.mkdir(exist_ok=True)
    texts = json.loads(subprocess.run(['node', str(LAB / 'tools/list-speech.js')], capture_output=True, check=True).stdout.decode('utf-8'))
    assert len({name(t) for t in texts}) == len(texts), 'two texts share a file name'
    gate = asyncio.Semaphore(6)
    done = await asyncio.gather(*(make(t, gate) for t in texts))
    clips = {t: name(t) for t, ok in zip(texts, done) if ok}
    body = ',\n'.join(f'  {json.dumps(t, ensure_ascii=False)}: "{f}"' for t, f in clips.items())
    (LAB / 'js/audio-index.js').write_text(
        '/* SPEAKPACE // RECORDED AUDIO: text → file name in audio/ (.mp3). Made by tools/make-audio.py; do not edit by hand. */\n'
        'window.SP_AUDIO = {\n' + body + '\n};\n', encoding='utf-8', newline='\n')
    print(f'{len(clips)}/{len(texts)} clips')


asyncio.run(main())
