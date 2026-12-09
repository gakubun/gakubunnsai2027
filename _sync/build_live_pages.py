from pathlib import Path
import json
pages=['index.html', 'kaisaigaiyou.html', 'stage.html', 'stageout.html', 'specialguest.html', 'shops.html', 'exhibition.html', 'circles.html']
out=Path('site-output');out.mkdir(exist_ok=True)
for name in pages:
 endpoint='https://gakubun.pythonanywhere.com/public-site/'+name
 script="""fetch(ENDPOINT,{cache:'no-store',credentials:'omit'}).then(async r=>{if(!r.ok)throw new Error();const source=await r.text();document.open();document.write(source);document.close();}).catch(()=>{document.getElementById('status').textContent='読み込みに失敗しました。少し待って再読み込みしてください。';});""".replace('ENDPOINT',json.dumps(endpoint))
 html='<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow,noarchive"><title>学文祭</title></head><body><p id="status">読み込み中…</p><noscript>このサイトの表示にはJavaScriptを有効にしてください。</noscript><script>'+script+'</script></body></html>'
 (out/name).write_text(html,encoding='utf8')
(out/'.nojekyll').write_text('')
(out/'robots.txt').write_text('User-agent: *\nAllow: /\n')
(out/'404.html').write_text('<!doctype html><meta name="robots" content="noindex"><title>Not found</title>Not found')
