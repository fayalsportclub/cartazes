"""Robô dos aniversários: cria na véspera os cartazes de quem faz anos e avisa por email, no dia, se ninguém os validou.
Corre no GitHub Actions (.github/workflows/aniversarios.yml). Os registos são públicos: aqui nunca se escrevem nomes.
Ensaio local, sem servidor: python3 ferramentas/robo.py --ensaio foto.jpg saida.jpg
"""
import base64, functools, http.server, json, os, smtplib, ssl, sys, threading, time, urllib.request
from email.message import EmailMessage
from pathlib import Path
from playwright.sync_api import sync_playwright

API = 'https://rtpnvhjddmcjmomztens.supabase.co/functions/v1/cartazes-api'
APP = 'https://fayalsportclub.github.io/cartazes/'
SITE = str(Path(__file__).resolve().parent.parent / 'site')


def token():
    u = os.environ['ACTIONS_ID_TOKEN_REQUEST_URL'] + '&audience=cartazes-api'
    r = urllib.request.Request(u, headers={'Authorization': 'Bearer ' + os.environ['ACTIONS_ID_TOKEN_REQUEST_TOKEN']})
    return json.load(urllib.request.urlopen(r, timeout=30))['value']


def api(passo, dados=None):
    r = urllib.request.Request(f'{API}/robo/{passo}', json.dumps(dados or {}).encode(), {'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token()})
    return json.load(urllib.request.urlopen(r, timeout=60))


class Calado(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


def desenhar(pessoas, layout, entregar):
    """Abre a própria app, com um servidor simulado, para os cartazes saírem iguais aos feitos à mão."""
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Calado, directory=SITE))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    cab = {'access-control-allow-origin': '*', 'access-control-allow-headers': '*'}
    eu = {'eu': {'id': '1', 'nome': 'Robô', 'username': 'robo', 'papel': 'basico'}, 'config': {'layout_aniversario': layout}, 'apagados': [], 'aprovados': [], 'gostos': [], 'usos': [], 'lista': [], 'envios': []}
    falhas = 0
    with sync_playwright() as p:
        b = p.chromium.launch(channel=None if os.environ.get('CHROME') else 'chrome', executable_path=os.environ.get('CHROME') or None, args=['--no-sandbox'])
        for a in pessoas:
            c = b.new_context(bypass_csp=True, viewport={'width': 1200, 'height': 900})
            c.add_init_script("localStorage.setItem('fsc-cartazes-sessao', JSON.stringify({a: 'x', r: 'y', ate: Date.now() + 9e7}))")
            c.route('**/functions/v1/**', lambda r: r.fulfill(json=eu, headers=cab))
            if a.get('ficheiro'): c.route('**/foto-de-ensaio', lambda r: r.fulfill(path=a['ficheiro'], headers=cab))
            g = c.new_page()
            try:
                g.goto(f'http://127.0.0.1:{srv.server_port}/index.html')
                g.wait_for_function("window.Cartazes?.eu() && document.fonts.status === 'loaded'", timeout=60000); g.wait_for_timeout(1500)
                g.evaluate("document.getElementById('ir-aniv').click()")
                g.evaluate("a => Cartazes.aniversario({nome: a.nome, papel: a.papel, idade: a.idade || '', data: a.data, referencia: a.referencia})", a)
                g.evaluate("a => Cartazes.fotoDe(a.referencia, async () => a.foto)", a)
                if g.evaluate("!document.getElementById('enquadrar') || document.getElementById('enquadrar').hidden"): raise RuntimeError('foto')
                if not g.evaluate("document.getElementById('fundo').checked || document.getElementById('sem-fundo').hidden"):
                    g.evaluate("document.getElementById('fundo').click()")
                    g.wait_for_function("document.getElementById('progresso').hidden", timeout=300000)  # se falhar, o cartaz sai com a foto emoldurada
                for f in a['formatos']:
                    r = g.evaluate("""async f => { await document.fonts.ready; const a = {...Cartazes.atual(), formato: f}, c = document.createElement('canvas'); Cartazes.pintar(c, a, 1440 / 1080);
                        return {conceito: a.conceito, legenda: Envios.legenda(a), imagem: c.toDataURL('image/jpeg', .92).split(',')[1], w: c.width, h: c.height}; }""", f)
                    entregar(a, f, r)
            except Exception as e:
                falhas += 1; print('Um cartaz falhou:', str(e)[:300] if '--ensaio' in sys.argv else type(e).__name__)
            c.close()
        b.close()
    srv.shutdown(); return falhas


def entregar(a, formato, r):
    e = api('envio', {'referencia': a['referencia'], 'data': a['data'], 'formato': formato, 'conceito': r['conceito'], 'legenda': r['legenda']})
    urllib.request.urlopen(urllib.request.Request(e['url'], base64.b64decode(r['imagem']), {'Content-Type': 'image/jpeg'}, method='PUT'), timeout=120)
    api('concluir', {'id': e['id']})


def mensagem(conta, para, cartazes):
    m = EmailMessage(); n = len(cartazes)
    m['From'] = f'Cartazes FSC <{conta}>'; m['To'] = para
    m['Subject'] = 'Cartaz de aniversário de hoje por validar' if n == 1 else f'{n} cartazes de aniversário de hoje por validar'
    m.set_content(('Este cartaz é para hoje e ainda não foi validado:' if n == 1 else 'Estes cartazes são para hoje e ainda não foram validados:') + '\n\n' + '\n'.join('- ' + c for c in cartazes)
                  + f'\n\nPara validar, abre a app e entra em Cartazes enviados:\n{APP}\n\nSem validação, não é publicado. Se o dia passar, sai da lista.\n')
    return m


def alertar():
    a = api('alerta'); conta, senha = os.environ.get('GMAIL_CONTA', '').strip(), os.environ.get('GMAIL_SENHA_APP', '').replace(' ', '')
    if not a['cartazes'] or not a['para']: print('Sem alertas a enviar.'); return 0
    if not conta or not senha: print('::error::Há cartazes por validar, mas falta o segredo GMAIL_SENHA_APP para avisar por email.'); return 1
    with smtplib.SMTP_SSL('smtp.gmail.com', 465, context=ssl.create_default_context(), timeout=60) as s:
        s.login(conta, senha); s.send_message(mensagem(conta, a['para'], a['cartazes']))
    api('alertado'); print('Alerta enviado.'); return 0


if __name__ == '__main__':
    if sys.argv[1:2] == ['--ensaio']:
        _, _, foto, saida = sys.argv
        def guardar(a, f, r): Path(saida.replace('.jpg', f'-{f}.jpg')).write_bytes(base64.b64decode(r['imagem'])); print(f, r['w'], r['h'], r['conceito'], repr(r['legenda']))
        t = time.time(); n = desenhar([{'referencia': 'e', 'nome': 'Nome Apelido', 'papel': 'Juvenis', 'idade': 16, 'data': '2026-12-21', 'formatos': ['post', 'story'], 'foto': 'https://rtpnvhjddmcjmomztens.supabase.co/foto-de-ensaio', 'ficheiro': foto}], 'dia', guardar)
        print(f'{time.time() - t:.0f} s, falhas: {n}'); sys.exit(n)
    t = api('tarefas'); print(f"Pessoas com cartaz por fazer: {len(t['gerar'])}")
    falhas = desenhar(t['gerar'], t['layout'], entregar) if t['gerar'] else 0
    sys.exit(1 if alertar() + falhas else 0)
