from pathlib import Path
import json,subprocess
root=Path(__file__).resolve().parent
src=root/'frontend'
docs={k:(src/(k+'.html')).read_text(encoding='utf8') for k in ('breathing','boxes','rhythm')}
page=(src/'shell.html').read_text(encoding='utf8').replace('__SCENE_DOCUMENTS__',json.dumps(docs,ensure_ascii=False).replace('</','<\/'))
for p in [root/'index.html',root/'backend/worker/game.html']:
 p.write_bytes(page.encode())
for script in ['scripts/assemble.mjs','scripts/validate-artifact.mjs']:
 subprocess.run(['node',script],cwd=root/'backend',check=True)
