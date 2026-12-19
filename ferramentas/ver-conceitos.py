"""Desenha conceitos para os rever antes de publicar. Nada disto vai para a app.
Preparar: pip install --break-system-packages playwright scikit-image opencv-python-headless
Uso: python3 ferramentas/ver-conceitos.py saida.png id1,id2 post|story 0f,1r,0n 0.4 ['{"casa":false,"adversario":"…"}']
Com "patrocinadores": 1 a 5 nos dados, junta a faixa com logótipos inventados.
Cada exemplo: versão de cor (0 ou 1), foto (f = fotografia, r = recorte sem fundo, o = fundo tirado na app, com a original atrás, n = sem foto) e, opcional, frase (0 a 2). ids = todos para ver o banco inteiro.
A fotografia de teste é a "astronaut" do scikit-image (NASA, domínio público); fica em /tmp e não é publicada."""
import sys, os, json, threading, functools, http.server, shutil
import cv2, numpy as np
from skimage import data
from playwright.sync_api import sync_playwright

saida, ids, fmt, exemplos, escala = os.path.abspath(sys.argv[1]), *sys.argv[2:6]
dados = json.loads(sys.argv[6]) if len(sys.argv) > 6 else {}
SITE, T = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'site'), '/tmp/ver-conceitos'
shutil.rmtree(T, ignore_errors=True); os.makedirs(T); os.symlink(os.path.abspath(SITE), T + '/site')
a = cv2.resize(cv2.cvtColor(data.astronaut(), cv2.COLOR_RGB2BGR), (1400, 1400), interpolation=cv2.INTER_CUBIC); cv2.imwrite(T + '/foto.jpg', a)
s = cv2.resize(a, (512, 512)); m = np.full((512, 512), cv2.GC_PR_BGD, np.uint8); m[:, :12] = 0; m[:150, :120] = 0; m[:200, 330:] = 0; m[:8] = 0
cv2.ellipse(m, (225, 110), (50, 75), 0, 0, 360, 1, -1); cv2.rectangle(m, (130, 260), (330, 511), 1, -1); cv2.ellipse(m, (225, 210), (90, 40), 0, 0, 360, 1, -1); m[230:, 40:440] = np.where(m[230:, 40:440] == 2, 3, m[230:, 40:440])
cv2.grabCut(s, m, None, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_MASK)
k = cv2.GaussianBlur(cv2.resize(np.where((m == 1) | (m == 3), 255, 0).astype(np.uint8), (1400, 1400)), (0, 0), 3); ys, xs = np.where(k > 90)
cv2.imwrite(T + '/recorte.png', np.dstack([a, k])[ys.min():ys.max(), xs.min():xs.max()])

CX = [int(xs.min()), int(ys.min()), int(xs.max() - xs.min()), int(ys.max() - ys.min())]
e = float(escala); larg = int(4 * (1080 * e + 8))
html = f'<!DOCTYPE html><meta charset=utf-8><link rel=stylesheet href="site/fontes.css"><body style="margin:0;background:#777"><div id=z style="display:flex;flex-wrap:wrap;gap:8px;width:{larg}px"></div><script src="site/motor.js"></script>'
html += ''.join(f'<script src="site/conceitos/{f}"></script>' for f in sorted(os.listdir(SITE + '/conceitos')))
open(T + '/v.html', 'w').write(html)
JS = '''async([ids,fmt,ex,esc,dd,cx])=>{const logos=n=>[['CAFÉ DA PRAÇA',520,120,'#7a3b12'],['ilha',220,220,'#0b5cad'],['Oficina Central',480,170,'#c01822'],['MAR&SOL',360,200,'#e08a00'],['Padaria Nova',500,140,'#222']].slice(0,n).map(([t,w,h,k])=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle=k;x.fillRect(0,0,w,h);x.fillStyle='#fff';x.font=`bold ${Math.min(h*.5,w/t.length*1.5)}px Arial`;x.textAlign='center';x.textBaseline='middle';x.fillText(t,w/2,h/2);return c});const L=async u=>{const i=new Image();i.src=u;await i.decode();return i};
const s=FSC.prepararSimbolo(await L('site/img/simbolo.png')),F={f:{img:await L('foto.jpg'),x:.45,y:.25,zoom:1},r:{img:await L('recorte.png'),x:.5,y:.3,zoom:1,recorte:true},n:null};F.o={...F.r,original:F.f.img,corte:cx};
await Promise.all(['Cond','Larga','Texto','Forte','Mono','Mono Forte'].map(x=>document.fonts.load(`40px "FSC ${x}"`,'aéç')));
for(const k of ids==='todos'?FSC.conceitos:ids.split(',').map(i=>[...FSC.conceitos,...FSC.fixos,...FSC.aniversarios].find(k=>k.id===i)))for(const t of ex.split(',')){const c=document.createElement('canvas');
const d={escalao:'Juvenis',casa:!k.soPico,adversario:k.soPico?'FC da Madalena':'FC Flamengos',competicao:'Campeonato AFH',data:'2027-01-10',hora:'15:00',campo:k.soPico?'Municipal da Madalena':'Estádio da Alagoa',...dd};
FSC.render(c,k,{dados:d,foto:F[t[1]],simbolo:s,variante:+t[0],frase:FSC.frases(k,d)[+(t[2]||0)],formato:fmt,escala:esc,patrocinadores:logos(dd.patrocinadores||0)});document.getElementById('z').append(c)}}'''
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=T)); threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'), args=['--no-sandbox']); g = b.new_page(viewport={'width': larg, 'height': 600})
    g.on('pageerror', lambda x: print('ERRO', x)); g.goto(f'http://127.0.0.1:{srv.server_port}/v.html'); g.evaluate(JS, [ids, fmt, exemplos, e, dados, CX]); g.locator('#z').screenshot(path=saida); b.close()
