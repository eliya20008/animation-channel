import os;E=os.environ['EP_DIR']
import base64,json,subprocess
b=lambda p:base64.b64encode(open(p,'rb').read()).decode()
subprocess.check_call('npx esbuild src/app.js --alias:EPISODE_MAIN=./'+E+'/main.js --bundle --minify --charset=utf8 --outfile='+E+'/app.bundle.js --log-level=warning',shell=True)
d=json.load(open(E+'/data.json'));d['audio']=b(E+'/mix.m4a');ff='node_modules/@fontsource/fredoka/files/fredoka-latin-%d-normal.woff2'
js=open(E+'/app.bundle.js').read().replace('</script','<\\/script')
h='''<!doctype html><html lang="he" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Render</title><style>'''+''.join('@font-face{font-family:Fredoka;font-weight:%d;src:url(data:font/woff2;base64,%s)}'%(w,b(ff%w)) for w in(600,700))+'''
*{box-sizing:border-box}[hidden]{display:none!important}body{margin:0;min-height:100vh;background:#131019;color:#f3eee4;font:17px/1.55 "Segoe UI",Arial,sans-serif;display:flex;gap:48px;align-items:center;justify-content:center;padding:24px;flex-wrap:wrap}
#c{height:min(88vh,900px);aspect-ratio:9/16;border-radius:10px;background:#000}main{width:380px;max-width:100%}h1{font-size:28px;line-height:1.25;margin:0 0 20px}p{margin:0 0 16px}
button,#save{font:600 18px "Segoe UI",Arial;display:block;width:100%;padding:14px;border:0;border-radius:8px;cursor:pointer;margin:0 0 12px;text-align:center;text-decoration:none}#go{background:#ffc02e;color:#231700}#play,#save{background:#2c2638;color:#f3eee4}button:disabled{opacity:.45;cursor:default}button:focus-visible,#save:focus-visible{outline:3px solid #fff}
.t{height:8px;border-radius:4px;background:#2c2638;overflow:hidden;margin:20px 0 10px}#bar{height:100%;width:0;background:#ffc02e}.ok{color:#8fe3a2}.warn{color:#ffb27a}#hint{color:#d8cfc2;font-size:15px}bdi{font-weight:600}</style>
<canvas id="c"></canvas><main><h1>רינדור הסרטון עם כרטיס המסך</h1><p>כרטיס פעיל: <bdi id="gpu">בודק…</bdi></p>
<p id="hint" hidden>זה לא נראה כמו הכרטיס החזק. ב-Windows: הגדרות ← תצוגה ← גרפיקה ← הוסף את Chrome ← בחר "ביצועים גבוהים", ואז סגור את כל חלונות Chrome ופתח את הקובץ שוב.</p>
<button id="go" disabled>צור קובץ MP4 ליוטיוב</button><button id="play" disabled>נגן תצוגה מקדימה</button><a id="save" hidden>שמור שוב</a><div class="t"><div id="bar"></div></div><p id="msg" role="status">טוען…</p><p>השאר את הלשונית הזאת פתוחה וגלויה עד הסוף.</p></main>
<script>window.DATA='''+json.dumps(d)+'''</script><script>'''+js+'''</script></html>'''
open('../queue/'+os.path.basename(E)+'.html','w',encoding='utf8').write(h);print(len(h)//1024,'KB')
