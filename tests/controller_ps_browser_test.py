# Test nel browser del controller PlayStation (0.25.9): PS5 (DualSense) con mappatura standard, "grezzo" come arriva
# su Windows e Mac (assi e croce sull'asse 9) e "grezzo" come arriva su Linux, più un controller Xbox per vedere che
# non cambia niente. I controller sono finti: navigator.getGamepads restituisce un oggetto che il test modifica, e il
# gioco li legge con pollPads.
import asyncio, os
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
URL = 'file://' + os.path.join(HERE, '..', 'dist', 'test.html')
ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
results = []
def check(name, cond, extra=''):
    results.append(bool(cond)); print(('OK   ' if cond else 'FAIL ') + name + (('  ' + str(extra)) if extra != '' else ''))

# un controller finto per volta: __setPad(id, mapping, quanti pulsanti, assi a riposo)
FAKE_PAD = """
window.__pad = null;
navigator.getGamepads = () => [window.__pad];
window.__setPad = (id, mapping, nb, axes) => {
  window.__pad = { id: id, index: 0, connected: true, mapping: mapping, timestamp: 0, axes: axes.slice(),
    buttons: Array.from({ length: nb }, () => ({ pressed: false, value: 0, touched: false })) };
  const e = new Event('gamepadconnected'); e.gamepad = window.__pad; window.dispatchEvent(e);
};
window.__btn = (i, on) => { window.__pad.buttons[i] = { pressed: on, value: on ? 1 : 0, touched: on }; };
// legge il controller come a ogni fotogramma e dice cosa ha visto il gioco
window.__read = () => { const I = game.input; I.pollPads(1 / 60);
  return { just: I.padJust.map((v, i) => v ? i : -1).filter(i => i >= 0), down: I.padDown.map((v, i) => v ? i : -1).filter(i => i >= 0),
    stick: I.stick.map(v => +v.toFixed(2)), rstick: I.rstick.map(v => +v.toFixed(2)), kind: I.padKind, raw: I.padRawKind, nav: null }; };
"""

# preme un pulsante "grezzo" (o sposta un asse) e restituisce cosa ha letto il gioco, poi rilascia
TAP = """([i, axis, val]) => { __read();
  if (i >= 0) __btn(i, true); if (axis >= 0) __pad.axes[axis] = val;
  const r = __read(); r.nav = game.input.navCommand(1 / 60);
  if (i >= 0) __btn(i, false); if (axis >= 0) __pad.axes[axis] = __rest[axis]; __read(); return r; }"""

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=ARGS)
        pg = await b.new_page(viewport={'width': 960, 'height': 540})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'Failed to load resource' not in m.text else None)
        await pg.add_init_script(FAKE_PAD)
        await pg.add_init_script('localStorage.setItem("campoAperto.settings.v1", JSON.stringify({quality: "bassa", dynamicRes: false, intro: false, padLayout: "xbox"}))')
        await pg.goto(URL, timeout=120000)
        await pg.wait_for_function('window.game && game.loaded', timeout=90000)
        await pg.evaluate('() => { game.loop = () => {}; }')
        check('le impostazioni vecchie (Xbox di serie, mai scelto) passano a "automatico"', await pg.evaluate('game.settings.padLayout') == 'auto')

        async def pad(id, mapping, nb, axes):
            await pg.evaluate('([id, m, nb, ax]) => { window.__rest = ax.slice(); __setPad(id, m, nb, ax); __read(); }', [id, mapping, nb, axes])
        async def tap(i=-1, axis=-1, val=0):
            return await pg.evaluate(TAP, [i, axis, val])

        # 1) PS5 con mappatura standard (come la dà di solito il browser)
        await pad('DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)', 'standard', 18, [0, 0, 0, 0])
        x = await tap(0)
        check('PS5 standard: ✕ è il pulsante 0 (conferma nei menu) e i nomi sono PlayStation', x['just'] == [0] and x['nav'] == 'accept' and x['kind'] == 'ps' and await pg.evaluate("game.padLayout()") == 'ps' and await pg.evaluate("padName(0, game.padLayout())") == '✕', x)

        # 2) PS5 "grezzo" su Windows e Mac: □ ✕ ○ △ L1 R1 L2 R2 Create Options L3 R3 PS touchpad;
        #    assi LX LY RX L2 R2 RY (grilletti a riposo a -1), croce sull'asse 9 (1,29 = ferma)
        rest = [0, 0, 0, -1, -1, 0, 0, 0, 0, 1.2857]
        await pad('054c-0ce6-DualSense Wireless Controller', '', 14, rest)
        ds4 = await pg.evaluate("[isSonyPad({ id: 'Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 09cc)' }), isSonyPad({ id: '54c-ce6-DualSense Wireless Controller' }), isSonyPad({ id: 'Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)' })]")
        check('riconosce PS4 e PS5 (anche scritti senza lo zero) ma non il controller Xbox "Wireless Controller"', ds4 == [True, True, False], ds4)
        idle = await pg.evaluate('__read()')
        check('PS5 grezzo (Windows/Mac): a riposo nessun pulsante e levette ferme (i grilletti a -1 non muovono niente)', idle['down'] == [] and idle['stick'] == [0, 0] and idle['rstick'] == [0, 0] and idle['raw'] == 'hid', idle)
        cross, circle, square, tri = await tap(1), await tap(2), await tap(0), await tap(3)
        check('PS5 grezzo: ✕ conferma, ○ torna indietro, □ e △ al posto giusto', cross['just'] == [0] and cross['nav'] == 'accept' and circle['just'] == [1] and circle['nav'] == 'back' and square['just'] == [2] and tri['just'] == [3], [cross, circle, square, tri])
        r2, opt = await tap(7), await tap(9)
        check('PS5 grezzo: R2 (scatto) e Options (pausa)', r2['just'] == [7] and opt['just'] == [9], [r2, opt])
        up, right, down, left = await tap(axis=9, val=-1), await tap(axis=9, val=-3/7), await tap(axis=9, val=1/7), await tap(axis=9, val=5/7)
        check('PS5 grezzo: la croce (asse 9) dà su, destra, giù, sinistra', up['just'] == [12] and up['nav'] == 'up' and right['just'] == [15] and down['just'] == [13] and left['just'] == [14], [up, right, down, left])
        rs = await tap(axis=5, val=0.9)
        ls = await tap(axis=0, val=-0.9)
        check('PS5 grezzo: levetta destra dagli assi 2 e 5, sinistra da 0 e 1', rs['rstick'][1] > 0.8 and rs['stick'] == [0, 0] and ls['stick'][0] < -0.8, [rs, ls])

        # 3) PS5 "grezzo" su Linux: ✕ ○ △ □ L1 R1 L2 R2 Create Options PS L3 R3; assi LX LY L2 RX RY R2, croce sugli assi 6 e 7
        await pad('Sony Interactive Entertainment DualSense Wireless Controller', '', 13, [0, 0, -1, 0, 0, -1, 0, 0])
        lx, lsq, ltri, ll3 = await tap(0), await tap(3), await tap(2), await tap(11)
        lright, lup = await tap(axis=6, val=1), await tap(axis=7, val=-1)
        lrs = await tap(axis=4, val=-0.9)
        check('PS5 grezzo (Linux): ✕ □ △ L3, croce e levetta destra al posto giusto', lx['just'] == [0] and lsq['just'] == [2] and ltri['just'] == [3] and ll3['just'] == [10] and lright['just'] == [15] and lup['just'] == [12] and lrs['rstick'][1] < -0.8 and lx['raw'] == 'linux', [lx, lsq, ltri, ll3, lright, lup, lrs])

        # 4) Xbox: come prima
        await pad('Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)', 'standard', 17, [0, 0, 0, 0])
        xa = await tap(0)
        check('Xbox: come prima (A conferma, nomi Xbox in automatico)', xa['just'] == [0] and xa['nav'] == 'accept' and xa['kind'] == 'xbox' and await pg.evaluate("padName(0, game.padLayout())") == 'A', xa)

        # 5) impostazioni: prova dei pulsanti col PS5 grezzo
        await pad('054c-0ce6-DualSense Wireless Controller', '', 14, rest)
        await pg.evaluate("() => game.openSettings('controlli', 'menu')")
        await tap(1)
        txt = await pg.evaluate("document.getElementById('st-padtest').textContent")
        check('impostazioni: "Prova i pulsanti" mostra ✕ e che il gioco ha rimesso in ordine il controller', '✕' in txt and 'PlayStation' in txt, txt)
        segs = await pg.evaluate("[...document.querySelectorAll('#st-padlayout button')].map(b => b.textContent)")
        check('impostazioni: nomi dei pulsanti Automatico / Xbox / PlayStation', segs == ['Automatico', 'Xbox', 'PlayStation'], segs)

        # 6) in partita: col PS5 grezzo R2 tiene lo scatto e la levetta sinistra muove
        await pg.evaluate("() => { game.quitToMenu(); game.setup.side = 0; game.startMatch(); for (let i = 0; i < 30; i++) game.updateOffline(1/60); }")
        mv = await pg.evaluate("""() => { __btn(7, true); __pad.axes[0] = 0.9; game.input.pollPads(1/60); const r = game.input.read();
            __btn(7, false); __pad.axes[0] = 0; game.input.pollPads(1/60); return { sprint: r.sprint, mx: r.mx, mz: r.mz }; }""")
        check('partita col PS5 grezzo: R2 scatta e la levetta sinistra muove il calciatore', mv['sprint'] and (abs(mv['mx']) > 0.5 or abs(mv['mz']) > 0.5), mv)

        check('nessun errore nella console', not errs, errs[:3])
        await b.close()
    print('\nRisultato: %d superati, %d falliti' % (results.count(True), results.count(False)))

asyncio.run(main())
