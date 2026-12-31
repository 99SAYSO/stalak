s=open('film.js').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a)); s=s.replace(a,b)
r("['TURN THEM', 'into SNIPPETS.']","['FILM YOURSELF', 'rapping THEM.']")
r("['The EDIT?']","['The SNIPPETS?']")
r("plan C : du son aux snippets","plan C : il se filme sur chaque son")
i=s.index("  const ecranC = u =>"); j=s.index("\n",i)
s=s[:i]+"""  const ecranC = async t => { const x = telC.x, im = await clip(Math.min(40, 40 + Math.round((t - 6) * 30))), on = Math.floor((t - C.C) * 5) % 2 === 0; x.fillStyle = '#000'; x.fillRect(0, 0, 620, 1280); x.drawImage(im, -50, 0, 720, 1280); for (const [a, b, c, d] of [[0, 260, '#000b', '#0000'], [900, 1280, '#0000', '#000d']]) { const g = x.createLinearGradient(0, a, 0, b); g.addColorStop(0, c); g.addColorStop(1, d); x.fillStyle = g; x.fillRect(0, a, 620, b - a); } barre(x);
    rr2(x, 110, 104, 400, 92, 46, COUL[0]); onde(x, 138, 150, 60, 50, 5, '#0b0c12', 0); ecrit(x, 'hook FINAL', 214, 166, 102, 46, '#0b0c12'); // le son sur lequel il rappe
    x.fillStyle = on ? '#ff2b35' : '#ff2b3566'; x.beginPath(); x.arc(250, 246, 15, 0, 7); x.fill(); ecrit(x, 'REC', 278, 263, 112, 46);
    onde(x, 60, 985, 500, 90, 32, '#fff', 1); x.strokeStyle = '#fff'; x.lineWidth = 12; x.beginPath(); x.arc(310, 1142, 74, 0, 7); x.stroke(); const q = 46 - 10 * k(t, 5.86, 6.0); rr2(x, 310 - q, 1142 - q, q * 2, q * 2, 26, '#ff2b35'); telC.t.needsUpdate = true; };"""+s[j:]
r("ecranC(k(t, 5.5, 5.95));","await ecranC(t);")
open('film.js','w').write(s)
