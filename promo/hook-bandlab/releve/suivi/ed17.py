p='/home/user/stalak/promo/hook-bandlab/film.js'; s=open(p).read()
i=s.index("      lettres.forEach((q, i) => { q.visible = ap; const a = k(f, 473.6"); j=s.index("\n",i)
neuf="""      // les lettres tombent l'une après l'autre (images 478 à 481) : position du bas, taille, inclinaison relevées sur l'original
      lettres.forEach((q, i) => { q.visible = f >= 473.999; if (!q.visible) return; const T = f - 478 - i, sens = i % 2 ? 1 : -1, repos = 360 + q.px * HH.ech * .92 * 100 / 1.5 * HH.h;
        const [y, e, a] = cle(T, [-8, -7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3], [120, 150, 183, 207, 226, 264, 448, 785, 1074, 1066, 1059, HH.bas], [1.55, 1.5, 1.44, 1.38, 1.33, 1.27, 1.2, 1.12, 1.055, 1.03, 1.008, 1], [28, 27, 26, 24, 23, 21, 16, 8, 0, 0, 0, 0]);
        const dx = cle(T, [-7, -5, -4, -3, -2, -1, 0, 1], [[-44, -38, -32, -22, -17, -12, -3, 0], [-52, -41, -11, -11, -9, -6, -2, 0], [-28, -25, -15, 5, 8, 10, 3, 0], [40, 37, 32, 27, 22, 17, 4, 0]][i])[0], h = HH.h * e, zf = D * (1 - 1 / h), ep = 1.18 * HH.ech * .92;
        pose(q, ((repos + dx) * 1.5 - 540) / 100 / h, (960 - y * 1.5) / 100 / h, zf - ep, a * -.004, sens * a * -.006, sens * a * PI / 180, HH.ech * .92); });"""
s=s[:i]+neuf+s[j:]
a="cli = (fi >= 469 && fi < 474) ? (Math.floor((fi - 469) / 2) % 2) * .75 : 0;"; assert a in s
s=s.replace("const u = t - C.H, "+a,"const u = t - C.H;")
s=s.replace("await joue(telH[2], u, 0, cli);","await joue(telH[2], u, 0);")
s=s.replace("HH.ech = Math.min(1, 8.3 / tot); }","HH.ech = Math.min(1, 8.3 / tot); HH.h = D / (D - 2.3 - 1.18 * HH.ech * .92); HH.bas = 1057; }")
open(p,'w').write(s)
