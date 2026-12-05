<!doctype html>
<html lang="en" data-resolution="portrait">
  <head>
    <meta charset="UTF-8" /><meta name="viewport" content="width=1080, height=1920" />
    <title>Stalak — In this town v2 (9:16)</title>
    <script src="assets/vendor/gsap.min.js"></script>
    <link rel="stylesheet" href="assets/kit.css" />
    <style>
      html, body { margin: 0; width: 1080px; height: 1920px; overflow: hidden; background: #04123a; }
      #root { position: relative; width: 1080px; height: 1920px; overflow: hidden; background: #04123a; font-family: "Rubik", sans-serif; }
      .L { position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; }
      #sky { transform-origin: 50% 60%; } #sky img, #street > img.bg { position: absolute; inset: 0; width: 1080px; height: 1920px; }
      #street { transform-origin: 540px 1352px; }
      .rap { position: absolute; }
      .tag { position: absolute; padding: .25em .5em .15em; border-radius: .5em; background: rgba(60,66,80,.93); border: 4px solid #0a0d14; font-family: "Lilita One", sans-serif; color: #bfc5d1; white-space: nowrap; line-height: 1; }
      .snow { position: absolute; inset: -300px 0; pointer-events: none; } .snow i { position: absolute; border-radius: 50%; background: #fff; }
      #snowN i { filter: blur(5px); }
      #dim { background: rgba(3, 12, 45, .0); }
      #heroS { opacity: 0; }
      #glow { position: absolute; left: 90px; top: 380px; width: 900px; height: 1200px; border-radius: 50%; background: radial-gradient(ellipse, rgba(120,225,255,.85), rgba(120,225,255,.25) 45%, transparent 68%); filter: blur(30px); }
      #hero { position: absolute; left: 270px; top: 600px; height: 840px; }
      .tkc { position: absolute; width: 190px; height: 300px; border: 8px solid #0a0d14; border-radius: 26px; overflow: hidden; background: #0a2a63; box-shadow: 0 0 40px rgba(120,225,255,.8); }
      .tkc img { position: absolute; left: -40px; top: -10px; height: 420px; }

      /* ---------- background events (between the dimmed city and the 3D objects) ---------- */
      #fx > div { position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; opacity: 0; overflow: hidden; }
      #fxAlarm { background: radial-gradient(ellipse at 50% 45%, rgba(255,40,40,0) 30%, rgba(255,40,40,.75) 100%); }
      .bl { position: absolute; top: -160px; width: 150px; height: 76px; border-radius: 12px; background: #ffd23f; border: 6px solid #0a0d14; font: 400 54px/66px "Lilita One"; color: #0a0d14; text-align: center; box-sizing: border-box; }
      #fxWall { perspective: 1200px; background: rgba(4,8,20,.72); }
      #wall { position: absolute; left: -60px; top: -100px; width: 1200px; transform: rotateX(18deg) rotateY(-10deg); transform-origin: 50% 40%; display: grid; grid-template-columns: repeat(5, 1fr); gap: 22px; }
      .wt { height: 330px; border-radius: 26px; background: #171b26; border: 7px solid #0a0d14; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; padding-bottom: 26px; box-sizing: border-box; font: 400 34px/1 "Lilita One"; color: #8d95a6; }
      .wt i { width: 86px; height: 86px; border-radius: 50%; background: #2a3040; margin-bottom: 60px; }
      #fxTun { background: radial-gradient(circle at 50% 42%, rgba(63,184,255,.35), rgba(2,6,28,.86) 60%); }
      .tn { position: absolute; left: 470px; top: 690px; width: 140px; height: 248px; border-radius: 20px; border: 6px solid #0a0d14; overflow: hidden; background: #0a0d14; }
      .tn img { width: 100%; height: 100%; object-fit: cover; }
      #fxSpot { background: radial-gradient(circle at 50% 27%, rgba(255,240,180,.16) 0, rgba(255,240,180,.1) 300px, rgba(0,0,8,.88) 520px); }
      #cone { position: absolute; left: 240px; top: -200px; width: 600px; height: 1000px; background: linear-gradient(rgba(255,244,200,.34), rgba(255,244,200,0)); clip-path: polygon(42% 0, 58% 0, 100% 100%, 0 100%); transform-origin: 50% 0; }
      #fxGrid { background: linear-gradient(#1f6fd6 0%, #0e3f8f 55%, #0a2a63 100%); perspective: 700px; }
      #floor { position: absolute; left: -1100px; top: 900px; width: 3280px; height: 2400px; transform: rotateX(72deg); transform-origin: 50% 0; background-image: linear-gradient(rgba(214,236,255,.55) 6px, transparent 6px), linear-gradient(90deg, rgba(214,236,255,.55) 6px, transparent 6px); background-size: 200px 200px; }
      .ic { position: absolute; border-radius: 22%; background: linear-gradient(135deg, #ffffff, #bfe3ff); border: 6px solid #0a0d14; opacity: .9; }
      .nt { position: absolute; top: 1500px; font: 400 150px/1 "Lilita One"; color: #6fe0ff; -webkit-text-stroke: 9px #0a0d14; paint-order: stroke fill; }
      #fxSun { background: rgba(255,170,60,0); }
      #wheel { position: absolute; left: 540px; top: 1500px; width: 0; height: 0; }
      #sun, #moon { position: absolute; width: 260px; height: 260px; margin: -130px; border-radius: 50%; border: 9px solid #0a0d14; }
      #sun { top: -1150px; background: #ffd23f; box-shadow: 0 0 120px 40px rgba(255,210,63,.7); } #moon { top: 1150px; background: #e8f4ff; box-shadow: 0 0 100px 30px rgba(200,230,255,.6); }
      #tint { position: absolute; inset: 0; background: linear-gradient(rgba(255,190,90,.75), rgba(255,120,80,.35)); }
      #rays { position: absolute; left: -960px; top: -1100px; width: 3000px; height: 3000px; background: repeating-conic-gradient(from 0deg, rgba(111,224,255,.5) 0 9deg, rgba(111,224,255,0) 9deg 18deg); border-radius: 50%; }

      /* ---------- one shape above the mascot: a circle that keeps turning into the next thing, and never disappears ---------- */
      #moW { position: absolute; left: 540px; top: 500px; width: 0; height: 0; }
      #mo { position: absolute; left: 0; top: 0; width: 300px; height: 300px; border-radius: 150px; background: #1f6fd6; border: 10px solid #0a0d14; box-shadow: 0 14px 0 #0a0d14; box-sizing: border-box; overflow: hidden; opacity: 0; font-family: "Lilita One", sans-serif; color: #0a0d14; }
      .k { position: absolute; left: 50%; top: 50%; opacity: 0; white-space: nowrap; line-height: 1; text-align: center; }
      .k.fill > img { position: absolute; left: 0; top: 0; width: 100%; height: 100%; object-fit: cover; }
      #k_dot { width: 90px; height: 90px; border-radius: 50%; background: rgba(255,255,255,.35); margin: -60px 0 0 -60px; left: 38%; top: 38%; }
      #k_cal { width: 340px; height: 340px; } #k_cal .hd { position: absolute; left: 0; top: 0; right: 0; height: 92px; background: #1f6fd6; border-bottom: 8px solid #0a0d14; color: #fff; font-size: 48px; line-height: 92px; }
      #k_cal .dw { position: absolute; left: 0; right: 0; top: 100px; height: 230px; overflow: hidden; } #k_cal .dw b { display: block; font-weight: 400; font-size: 150px; height: 230px; line-height: 230px; }
      #k_post { width: 280px; height: 470px; }
      #k_x { font-size: 210px; color: #fff; } #k_ok { font-size: 190px; color: #fff; }
      #k_bills { width: 520px; top: 0; } #k_bills div { height: 150px; line-height: 150px; font-size: 78px; border-bottom: 8px solid #0a0d14; box-sizing: border-box; } #k_bills small { font-size: 52px; color: #1f6fd6; margin-left: 16px; }
      #k_odo { width: 500px; } #k_odo .wins { justify-content: center; }
      #okb2 { position: absolute; right: -6px; bottom: -6px; width: 110px; height: 110px; border-radius: 50%; background: #2ecc71; border: 8px solid #0a0d14; color: #fff; font-size: 80px; line-height: 110px; }
      #k_note { width: 250px; height: 250px; }
      #k_bar { width: 860px; height: 120px; } #barf2 { position: absolute; left: 0; top: 0; width: 100%; height: 100%; background: linear-gradient(90deg, #1f6fd6, #6fe0ff); transform-origin: 0 50%; }
      #k_bar span { position: absolute; left: 0; right: 0; top: 30px; font-size: 54px; color: #fff; -webkit-text-stroke: 9px #0a0d14; paint-order: stroke fill; }
      #k_sig { font-size: 70px; }
      #k_still img { object-fit: contain !important; padding: 60px 30px; box-sizing: border-box; }
      .vb { position: absolute; top: 0; width: 446px; height: 793px; overflow: hidden; }
      .pn { position: absolute; top: 800px; width: 446px; height: 210px; background: #0a0d14; } #pnL { left: 0; } #pnR { right: 0; } .vb video { position: absolute; left: 0; top: 0; width: 100%; height: 100%; object-fit: cover; }
      #vbL { left: 0; } #vbR { right: 0; } #vbL video { filter: saturate(.75) brightness(.9); } #vbR video { transform: scale(1.26); transform-origin: 100% 100%; }
      .vl { position: absolute; left: 0; right: 0; top: 22px; font-size: 54px; -webkit-text-stroke: 11px #0a0d14; paint-order: stroke fill; } .vs { position: absolute; left: 50%; bottom: 26px; transform: translateX(-50%); padding: 12px 22px 8px; border-radius: 22px; border: 6px solid #0a0d14; font-size: 32px; }
      #k_chips { width: 780px; display: flex; gap: 18px; justify-content: center; } .cp { width: 240px; height: 170px; border-radius: 30px; background: #d6ecff; border: 7px solid #0a0d14; box-sizing: border-box; opacity: 0; } .cp b { display: block; font-weight: 400; font-size: 76px; color: #1f6fd6; margin-top: 16px; } .cp span { font-size: 36px; }
      #k_grid { width: 672px; height: 558px; display: grid; grid-template-columns: repeat(6, 100px); gap: 14px; } .gc { position: relative; height: 100px; border-radius: 16px; background: #d6ecff; border: 5px solid #0a0d14; box-sizing: border-box; font-size: 50px; line-height: 92px; color: #0a2a63; overflow: hidden; } .gc img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; }
      #k_url { width: 700px; display: flex; align-items: center; justify-content: center; gap: 22px; font-size: 88px; color: #1f6fd6; } #k_url img { width: 130px; height: 130px; }
      .crv { position: absolute; overflow: visible; } .crv .hd { opacity: 0; }
      #space { background: #030a24; opacity: 0; overflow: hidden; }
      .cc { position: absolute; left: 24px; top: 8px; width: 398px; height: 118px; overflow: visible; } .cl { fill: none; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 100; stroke-dashoffset: 100; }
      .vc { position: absolute; left: 0; right: 0; bottom: 30px; font-size: 50px; text-align: center; }
      .wd.any { top: 1360px; font-size: 150px; display: flex; align-items: center; justify-content: center; gap: 6px; } .wd.any span { display: inline-block; }
      .neg { position: absolute; opacity: 0; font: 400 96px/1 "Lilita One", sans-serif; color: #ff3b3b; -webkit-text-stroke: 12px #0a0d14; paint-order: stroke fill; }
      .sp { position: absolute; left: -99px; top: 0; width: 1279px; height: 1920px; opacity: 0; }
      #cloud { position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; mix-blend-mode: screen; opacity: 0; }
      /* ---------- ambient light ---------- */
      #amb { opacity: 0; mix-blend-mode: screen; }
      #amb i { position: absolute; border-radius: 50%; filter: blur(70px); }
      #am1 { left: -420px; top: -100px; width: 1100px; height: 1100px; background: radial-gradient(circle, rgba(70,215,255,.75), rgba(70,215,255,0) 65%); }
      #am2 { left: 380px; top: 900px; width: 1200px; height: 1200px; background: radial-gradient(circle, rgba(255,70,200,.6), rgba(255,70,200,0) 65%); }
      #am3 { left: 500px; top: -300px; width: 900px; height: 900px; background: radial-gradient(circle, rgba(255,215,90,.5), rgba(255,215,90,0) 65%); }
      #shafts { position: absolute; left: -400px; top: -500px; width: 1900px; height: 2200px; background: repeating-linear-gradient(100deg, rgba(190,235,255,0) 0 110px, rgba(190,235,255,.22) 150px 190px, rgba(190,235,255,0) 240px 330px); -webkit-mask-image: linear-gradient(#000, transparent 75%); mask-image: linear-gradient(#000, transparent 75%); transform-origin: 50% 0; }
      #mglow { position: absolute; left: -200px; top: -180px; width: 1000px; height: 1000px; border-radius: 50%; background: radial-gradient(circle, rgba(150,235,255,.8), rgba(90,200,255,.3) 40%, rgba(90,200,255,0) 66%); opacity: 0; }
      /* ---------- 3D stage above the mascot ---------- */
      #p3 { perspective: 1500px; perspective-origin: 540px 500px; }
      .o3 { position: absolute; width: 0; height: 0; transform-style: preserve-3d; }
      .top3 { opacity: 0; }
      .f { position: absolute; left: 0; top: 0; box-sizing: border-box; border: 8px solid #0a0d14; backface-visibility: hidden; display: flex; flex-direction: column; align-items: center; justify-content: center; overflow: hidden; font-family: "Lilita One", sans-serif; color: #0a0d14; line-height: 1; white-space: nowrap; }
      .fr, .bk { background: var(--c, #f6faff); } .tp { background: var(--ct, #ffffff); } .rt, .lf { background: var(--cs, #b9cfe8); } .bt { background: #0a0d14; }
      .r24 .f { border-radius: 24px; } .r40 .f { border-radius: 40px; }
      .lay { position: absolute; box-sizing: border-box; border-radius: 50%; border: 8px solid #0a0d14; display: flex; align-items: center; justify-content: center; font-family: "Lilita One", sans-serif; }
      .cal .hd { position: absolute; left: 0; top: 0; right: 0; height: 84px; background: #1f6fd6; border-bottom: 8px solid #0a0d14; color: #fff; font-size: 46px; display: flex; align-items: center; justify-content: center; }
      .cal b { font-weight: 400; font-size: 150px; margin-top: 70px; }
      .scrn { position: absolute; inset: 0; background: linear-gradient(#0e3f8f, #0a2a63); }
      .btn { position: absolute; left: 30px; right: 30px; bottom: 44px; height: 84px; border-radius: 42px; background: #1f6fd6; border: 7px solid #0a0d14; color: #fff; font: 400 48px/74px "Lilita One"; text-align: center; }
      .ln { position: absolute; left: 30px; height: 26px; border-radius: 13px; background: rgba(255,255,255,.28); }
      .bill b { font-weight: 400; font-size: 78px; } .bill small { font-size: 52px; color: #1f6fd6; margin-left: 16px; } .bill .row { display: flex; align-items: baseline; }
      .odo .wins { display: flex; gap: 14px; margin-top: 4px; } .odo .win { width: 104px; height: 140px; border-radius: 18px; background: #14171f; border: 6px solid #0a0d14; overflow: hidden; position: relative; }
      .odo .strip { position: absolute; left: 0; top: 0; width: 100%; font-size: 124px; line-height: 140px; color: #d5dae4; text-align: center; white-space: normal; }
      .odo .strip i { display: block; font-style: normal; height: 140px; }
      .odo .vw { font-size: 44px; color: #bfc5d1; margin-top: 8px; letter-spacing: 2px; }
      .ttl { position: absolute; width: 900px; margin-left: -450px; text-align: center; font: 400 62px/1 "Lilita One", sans-serif; color: #fff; -webkit-text-stroke: 10px #0a0d14; paint-order: stroke fill; }
      .tile b { font-weight: 400; font-size: 96px; color: #1f6fd6; } .tile span { font-size: 40px; margin-top: 6px; }
      .tile .tp { font-size: 150px; color: #fff; }
      .g .f { border-width: 5px; border-radius: 16px; } .g .fr { font-size: 58px; color: #0a2a63; } .g .bk img, .cardimg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
      .plate { font-size: 92px; color: #1f6fd6; }
      /* comparison (as in the demo): two whole 9:16 videos side by side */
      #cmp { opacity: 0; perspective: 1700px; }
      .card { position: absolute; top: 245px; width: 440px; height: 782px; border: 10px solid #0a0d14; border-radius: 44px; overflow: hidden; background: #0a0d14; box-sizing: border-box; box-shadow: 0 30px 50px rgba(0,0,0,.5); }
      #cardL { left: 80px; } #cardR { left: 560px; }
      .card video { position: absolute; left: 0; top: 0; width: 100%; height: 100%; object-fit: cover; }
      #cardL video { filter: saturate(.75) brightness(.9); }
      #cardR video { transform: scale(1.26); transform-origin: 100% 100%; }
      .lab { position: absolute; top: 168px; width: 440px; text-align: center; font: 400 60px/1 "Lilita One", sans-serif; opacity: 0; -webkit-text-stroke: 12px #0a0d14; paint-order: stroke fill; text-shadow: 0 8px 0 #0a0d14; }
      #labL { left: 80px; color: #c9d1de; } #labR { left: 560px; color: #ffd23f; }
      .sub { position: absolute; top: 940px; padding: 12px 22px 8px; border-radius: 22px; border: 6px solid #0a0d14; font: 400 34px/1 "Lilita One", sans-serif; white-space: nowrap; opacity: 0; box-shadow: 0 8px 0 #0a0d14; }
      #subL { left: 150px; background: #3c4250; color: #c9d1de; } #subR { left: 640px; background: #ffd23f; color: #0a0d14; }
      /* the app */
      #appS { opacity: 0; perspective: 1700px; }
      #ph-k { position: absolute; left: 240px; top: -126px; width: 600px; height: 1252px; transform-style: preserve-3d; }
      #ph { left: 0; top: 0; }
      .scrimg { position: absolute; left: 0; top: 0; width: 560px; height: 1212px; opacity: 0; }
      #fanS { opacity: 0; transform: scale(1.12); transform-origin: 540px 480px; }
      .fc { position: absolute; left: 440px; top: 302px; width: 200px; height: 356px; border: 8px solid #0a0d14; border-radius: 26px; overflow: hidden; background: #0a0d14; transform-origin: 50% 190%; opacity: 0; }
      .fc img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
      #b30 { position: absolute; opacity: 0; left: 60px; top: 170px; width: 210px; height: 210px; border-radius: 50%; background: #ffd23f; border: 10px solid #0a0d14; box-shadow: 0 12px 0 #0a0d14; font: 400 120px/210px "Lilita One"; color: #0a0d14; text-align: center; }
      /* one word at a time */
      .wd { position: absolute; left: 0; width: 1080px; top: 1050px; text-align: center; opacity: 0; font: 400 128px/1 "Lilita One", sans-serif; color: #fff; -webkit-text-stroke: 18px #0a0d14; paint-order: stroke fill; text-shadow: 0 12px 0 #0a0d14; }
      .wd.m { top: 1392px; font-size: 114px; }
      .wd.y { color: #ffe23f; }
      .wd.big { font-size: 136px; top: 1380px; }
      .wd.hey { top: 400px; font-size: 330px; -webkit-text-stroke: 30px #0a0d14; text-shadow: 0 20px 0 #0a0d14; }
      #flash { background: #fff; opacity: 0; }
      #masc { position: absolute; left: 0; top: 0; width: 600px; height: 600px; transform-origin: 0 0; }
      #masc-in { position: absolute; inset: 0; transform-origin: 50% 100%; }
      .pose { position: absolute; inset: 0; opacity: 0; } .pose img { position: absolute; inset: 0; width: 100%; height: 100%; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{{D}}" data-width="1080" data-height="1920">
      <div class="L" id="sky"><img src="assets/layers/ciel.png" alt=""></div>
      <div class="snow" id="snowF">{{SNOWF}}</div>
      <div class="L" id="street"><img class="bg" src="assets/layers/rue.png" alt=""><div id="raps">{{RAP}}</div></div>
      <div class="L" id="dim"></div>
      <div class="L" id="heroS"><div id="glow"></div>
        <div class="tkc" id="tc1" style="left:30px; top:560px"><img src="assets/layers/heros.png" alt=""></div>
        <div class="tkc" id="tc2" style="left:860px; top:600px"><img src="assets/layers/heros.png" alt=""></div>
        <div class="tkc" id="tc3" style="left:445px; top:240px"><img src="assets/layers/heros.png" alt=""></div>
        <img id="hero" src="assets/layers/heros.png" alt="">
      </div>
      <div class="L" id="amb"><i id="am1"></i><i id="am2"></i><i id="am3"></i><div id="shafts"></div></div>
      <div class="L" id="fx">{{FX}}</div>
      <div class="L" id="p3"></div>
      <div class="L" id="fanS">{{FAN}}</div>
      <div id="moW"><div id="mo">{{MO}}</div></div>{{NEG}}
      <div class="snow" id="snowN">{{SNOWN}}</div>
      <div id="masc"><div id="mglow"></div><div id="masc-in">{{POSES}}</div></div>
      <div class="L" id="space">{{SPACE}}</div>
      {{WORDS}}
      <div class="L" id="flash"></div>
    </div>
    <script>
      (function () {
        var tl = gsap.timeline({ paused: true }), S = function (s, v, t) { tl.set(s, v, t); }, OUT = "power3.out", SNAP = "expo.out", IO = "sine.inOut";
        var cut = function (t) { tl.fromTo("#flash", { opacity: 0.16 }, { opacity: 0, duration: 0.1, immediateRender: false }, t); };
        // 3D objects: shown/hidden with opacity sets only (a fade would flatten the 3D), they enter and leave by moving
        var inn = function (s, t, from, to, d, e) { S(s, { opacity: 1 }, t); tl.fromTo(s, from, Object.assign({ x: 0, y: 0, z: 0, scale: 1, rotationX: 0, rotationY: 0, rotationZ: 0, duration: d || 0.45, ease: e || SNAP }, to || {}), t); };
        var out = function (s, t, v) { tl.to(s, Object.assign({ scale: 0.01, duration: 0.18, ease: "power2.in" }, v || {}), t); S(s, { opacity: 0 }, t + 0.18); };
        // one object that turns into the next: A is squeezed edge-on, B opens from the same edge, at the same place
        var flip = function (a, b, t, to, av) {
          tl.to(a, Object.assign({ x: 0, y: 0, scaleX: 0.02, scaleY: 0.82, duration: 0.16, ease: "power2.in" }, av || {}), t - 0.16); S(a, { opacity: 0 }, t);
          S(b, { opacity: 1 }, t);
          tl.fromTo(b, { scaleX: 0.02, scaleY: 0.82, x: 0, y: 0, z: 0, rotationX: 0, rotationY: 0, rotationZ: 0 }, Object.assign({ scaleX: 1, scaleY: 1, duration: 0.36, ease: "back.out(2)" }, to || {}), t);
        };
        var sway = function (s, t, d, a, b) { tl.fromTo(s, { rotationY: a }, { rotationY: b, duration: d, ease: IO, immediateRender: false }, t); };
        tl.fromTo("#snowF", { y: -150 }, { y: 150, duration: {{D}}, ease: "none" }, 0);
        tl.fromTo("#snowN", { y: -300, x: 0 }, { y: 300, x: -40, duration: {{D}}, ease: "none" }, 0);
        tl.to(".tag", { y: -12, duration: 0.6, ease: IO, yoyo: true, repeat: 8, stagger: 0.15 }, 0);
        // ---- the camera falls from space: the globe, the ice floe, then the town; it is in the street when « every rapper flops » ends
        var G1 = {{FE}} * 0.42, G2 = {{FE}} * 0.74, FE = {{FE}}, EXC = {{EXC}}, TH = {{TH}};
        // one continuous zoom: each image grows at a constant rate (exponential scale), and a ring of clouds rushes past at each change
        var NS = 4, SEG = FE * 0.8 / NS, ZK = 2.7, zz = { p: 0 }, sps = [0, 1, 2, 3].map(function (i) { return document.getElementById("sp" + i); });
        var zoomSet = function () {
          var p = zz.p;
          sps.forEach(function (el, i) { var q = p - i; gsap.set(el, { scale: Math.pow(ZK, Math.max(-0.2, Math.min(1.2, q))), opacity: i === 0 ? (q < 1.12 ? 1 : 0) : q < -0.12 ? 0 : q < 0.12 ? (q + 0.12) / 0.24 : q < 1.12 ? 1 : 0 }); });
          var f = p - Math.round(p), near = Math.round(p) >= 1 && Math.round(p) <= NS;
          gsap.set("#cloud", { opacity: near ? Math.max(0, 1 - Math.abs(f) / 0.3) : 0, scale: 1 + (f + 0.3) * 3.2 });
          gsap.set("#space", { opacity: p >= NS + 0.12 ? 0 : p > NS - 0.12 ? (NS + 0.12 - p) / 0.24 : 1 });
        };
        tl.fromTo(zz, { p: 0 }, { p: NS + 0.12, duration: SEG * (NS + 0.12), ease: "none", onUpdate: zoomSet }, 0);
        tl.fromTo("#sky", { scale: 1.0 }, { scale: 1.07, duration: FE - SEG * (NS - 0.12), ease: "none" }, SEG * (NS - 0.12));
        tl.fromTo("#street", { scale: 1.0, x: 0, y: 0 }, { scale: 1.3, duration: FE - SEG * (NS - 0.12), ease: "none" }, SEG * (NS - 0.12));
        // the rappers, closer: a red falling curve draws itself over each one
        cut(FE + 0.04);
        tl.fromTo("#street", { scale: 2.0, x: 330, y: -150 }, { scale: 2.3, x: -200, y: -185, duration: EXC - FE, ease: "none", immediateRender: false }, FE + 0.04);
        tl.fromTo("#sky", { scale: 1.12 }, { scale: 1.16, duration: 1.2, ease: "none", immediateRender: false }, FE + 0.04);
        gsap.utils.toArray(".crv").forEach(function (c, i) {
          var t0 = FE - 0.12 + i * 0.07;
          tl.to(c.querySelectorAll(".ln"), { attr: { "stroke-dashoffset": 0 }, duration: 0.34, ease: "power2.in" }, t0);
          tl.to(c.querySelectorAll(".hd"), { opacity: 1, duration: 0.05 }, t0 + 0.32);
          tl.fromTo(c, { scale: 1.2 }, { scale: 1, duration: 0.2, ease: OUT }, t0 + 0.36);
        });
        S(".crv", { opacity: 0 }, TH);
        // « except me! »: the one in the ice-blue light
        cut(EXC);
        S("#heroS", { opacity: 1 }, EXC); S("#raps", { opacity: 0 }, EXC);
        tl.fromTo("#street", { scale: 1.5, x: 0, y: 0 }, { scale: 1.7, duration: 1.2, ease: "none", immediateRender: false }, EXC);
        tl.fromTo("#hero", { scale: 0.8, transformOrigin: "50% 100%" }, { scale: 1.1, duration: 0.5, ease: "back.out(2)" }, EXC);
        tl.fromTo("#glow", { scale: 0.85, opacity: 0.7 }, { scale: 1.15, opacity: 1, duration: 0.2, ease: IO, yoyo: true, repeat: 3 }, EXC);
        tl.fromTo("#tc1", { x: -260, rotation: -20 }, { x: 0, rotation: -8, duration: 0.3, ease: OUT }, EXC);
        tl.fromTo("#tc2", { x: 260, rotation: 20 }, { x: 0, rotation: 8, duration: 0.3, ease: OUT }, EXC + 0.06);
        tl.fromTo("#tc3", { y: -400 }, { y: 0, duration: 0.3, ease: OUT }, EXC + 0.12);
        // ---- 4.0: the mascot takes over; the city stays behind, dimmed, the camera keeps moving and cuts
        tl.fromTo("#flash", { opacity: 0.85 }, { opacity: 0, duration: 0.22, immediateRender: false }, {{TH}}); tl.fromTo("#sky", { scale: 1.45 }, { scale: 1.16, duration: 0.5, ease: OUT, immediateRender: false }, {{TH}}); S("#heroS", { opacity: 0 }, {{TH}}); S("#raps", { opacity: 1 }, {{TH}});
        tl.to("#dim", { backgroundColor: "rgba(3,12,45,.4)", duration: 0.2 }, {{TH}});
        var CAM = [[1.25, 0, 0, 1.45, -80, 0], [1.9, 300, -160, 2.1, 220, -160], [1.3, -120, 0, 1.5, -40, 0], [2.1, -300, -200, 2.3, -380, -200], [1.2, 0, 0, 1.4, 60, 0], [1.8, 260, -120, 2.0, 180, -120], [1.4, -100, 0, 1.6, -180, 0]];
        var CT = [{{CUTS}}];
        // a different angle on each shot: low angle, dutch tilt, from the side; the 3D objects are seen from another point too
        var ANG = [[0, 0, 0], [-5, 0, 0], [0, -16, 0], [4, 0, 20], [0, 12, 0], [-4, 0, -20], [6, -10, 0], [0, 0, 14]];
        var PO = ["540px 500px", "140px 300px", "940px 320px", "540px 980px", "260px 820px", "820px 760px"];
        S("#street", { transformPerspective: 1500 }, 0);
        S("#amb", { opacity: 1 }, {{TH}}); S("#mglow", { opacity: 1 }, {{TH}}); S("#amb, #mglow", { opacity: 0 }, {{D}} - 0.1);
        tl.fromTo("#am1", { x: 0, y: 0 }, { x: 420, y: 500, duration: 5.5, ease: IO, yoyo: true, repeat: 6 }, {{TH}});
        tl.fromTo("#am2", { x: 0, y: 0 }, { x: -520, y: -420, duration: 4.3, ease: IO, yoyo: true, repeat: 8 }, {{TH}});
        tl.fromTo("#am3", { x: 0, scale: 1 }, { x: -380, scale: 1.3, duration: 3.6, ease: IO, yoyo: true, repeat: 10 }, {{TH}});
        tl.fromTo("#shafts", { rotation: -7 }, { rotation: 7, duration: 6, ease: IO, yoyo: true, repeat: 6 }, {{TH}});
        tl.fromTo("#mglow", { scale: 0.92 }, { scale: 1.1, duration: 0.2586, ease: IO, yoyo: true, repeat: Math.floor(({{D}} - 4.2) / 0.2586) }, {{TH}} + 0.02);
        CT.forEach(function (t, i) {
          var c = CAM[i % CAM.length], d = (CT[i + 1] || {{D}} - 0.1) - t;
          tl.fromTo("#street", { scale: c[0], x: c[1], y: c[2] }, { scale: c[3], x: c[4], y: c[5], duration: d, ease: "none", immediateRender: false }, t);
          var a = ANG[i % ANG.length], k = (a[0] || a[1] || a[2]) ? 1.22 : 1;
          S("#street", { rotation: a[0], rotationX: a[1], rotationY: a[2] }, t); S("#sky", { rotation: a[0] * 0.6 }, t); S("#p3", { perspectiveOrigin: PO[i % PO.length] }, t);
          if (k > 1) tl.fromTo("#street", { scale: c[0] * k }, { scale: c[3] * k, duration: d, ease: "none", immediateRender: false }, t);
          if (i) cut(t);
        });
        {{MOJS}}
        // ================= the background changes with what she says =================
        var FX = function (s, a, b, o) { tl.to(s, { opacity: o || 1, duration: 0.18 }, a); tl.to(s, { opacity: 0, duration: 0.18 }, b - 0.18); };
        var BG = "#street > img.bg, #sky img";
        [{{HUES}}].forEach(function (h) { S(BG, { filter: "hue-rotate(" + h[1] + "deg) saturate(" + h[2] + ")" }, h[0]); S("#street > img.bg", { scaleX: h[3] }, h[0]); });
        // « DO NOT post ANYTHING… »: red alarm
        tl.fromTo("#fxAlarm", { opacity: 0 }, { opacity: 0.9, duration: 0.16, ease: IO, yoyo: true, repeat: 2 * Math.round((@watch@ - @dont@) / 0.32) - 1 }, @dont@);
        // « You paid for the mix, the master, the cover »: the money flies away
        FX("#fxBills", @paid@, @video@);
        gsap.utils.toArray(".bl").forEach(function (b, i) {
          tl.fromTo(b, { y: 2200, rotation: (i % 2 ? 1 : -1) * 30 }, { y: -300, rotation: (i % 2 ? -1 : 1) * 200, duration: 1.1 + (i % 4) * 0.2, ease: "none", repeat: 2 }, @paid@ + (i % 7) * 0.13);
        });
        // « …and your video caps at 300 views »: a wall of dead screens
        FX("#fxWall", @video@, @its@);
        tl.fromTo("#wall", { y: 0 }, { y: -420, duration: @its@ - @video@, ease: "none" }, @video@);
        tl.fromTo(".wt", { opacity: 1 }, { opacity: 0.35, duration: 0.09, yoyo: true, repeat: 3, stagger: { each: 0.11, from: "random" } }, @video@ + 0.2);
        // « It's not your song »: notes rise in the street
        gsap.utils.toArray(".nt").forEach(function (n, i) {
          S(n, { opacity: 1 }, 0);
          tl.fromTo(n, { y: 500, rotation: -20 }, { y: -1900, rotation: 25, duration: 1.5, ease: "none", immediateRender: false }, @its@ + i * 0.12);
          tl.fromTo(n, { y: 500, rotation: 20 }, { y: -1900, rotation: -25, duration: 1.6, ease: "none", immediateRender: false }, @lyrics@ + i * 0.16);
        });
        FX("#fxNotes", @its@, @tiktok@); tl.to("#fxNotes", { opacity: 1, duration: 0.15 }, @lyrics@); tl.to("#fxNotes", { opacity: 0, duration: 0.15 }, @too@ - 0.15);
        // « TikTok says people watching to the end… »: flying through the feed
        FX("#fxTun", @tiktok@, @one@); FX("#fxTun", @now@, @stalak2@, 0.9);
        gsap.utils.toArray(".tn").forEach(function (c, i) {
          var a = i * 2.399, dx = Math.cos(a) * 780, dy = Math.sin(a) * 1250;
          [@tiktok@, @now@].forEach(function (t0, k) {
            tl.fromTo(c, { x: 0, y: 0, scale: 0.05, rotation: 0 }, { x: dx, y: dy, scale: 2.4, rotation: (i % 2 ? 30 : -30), duration: 0.95, ease: "power2.in", repeat: k ? 0 : 2, immediateRender: false }, t0 + (i % 9) * 0.105 + (k ? 0 : 0));
          });
        });
        // « One take that doesn't move? » everything freezes, grey; « They swipe. » the whole street is swiped away
        S(BG, { filter: "grayscale(1) brightness(.75)" }, @one@);
        tl.fromTo("#street", { y: 1500 }, { y: 0, duration: 0.4, ease: "power3.out", immediateRender: false }, @swipe@ + 0.02);
        // « You played one card. »: one spotlight
        FX("#fxSpot", @you4@, @drop@);
        tl.fromTo("#cone", { rotation: 22 }, { rotation: -6, duration: 0.6, ease: OUT }, @you4@); tl.to("#cone", { rotation: 5, duration: 0.9, ease: IO }, @you4@ + 0.6);
        // « Drop your song on Stalak… »: inside Stalak's world
        FX("#fxGrid", @drop@ - 0.05, @boom@ + 0.18);
        tl.fromTo("#floor", { backgroundPosition: "0px 0px" }, { backgroundPosition: "0px 800px", duration: @boom@ - @drop@ + 0.3, ease: "none" }, @drop@ - 0.05);
        gsap.utils.toArray(".ic").forEach(function (c, i) { tl.fromTo(c, { y: 0, rotation: 0 }, { y: -1500 - (i % 3) * 300, rotation: (i % 2 ? 160 : -160), duration: @boom@ - @drop@ + 0.3, ease: "none" }, @drop@ - 0.05); });
        // « Lyrics, filters, pace »: the colours of the street run through every filter
        tl.fromTo(BG, { filter: "hue-rotate(0deg) saturate(1.3)" }, { filter: "hue-rotate(360deg) saturate(1.3)", duration: @too@ - @lyrics@, ease: "none", immediateRender: false }, @lyrics@);
        // « Too lazy to post every day? … for the month »: days and nights fly by
        FX("#fxSun", @too@, @now@);
        tl.fromTo("#wheel", { rotation: -60 }, { rotation: 1020, duration: @now@ - @too@, ease: "none" }, @too@);
        tl.fromTo("#tint", { opacity: 0.9 }, { opacity: 0, duration: (@now@ - @too@) / 6, ease: IO, yoyo: true, repeat: 5 }, @too@);
        // « Stalak dot app »: rays behind the logo
        tl.to("#fxRays", { opacity: 0.55, duration: 0.25 }, @stalak2@); S("#fxRays", { opacity: 0 }, {{D}} - 0.1);
        tl.fromTo("#rays", { rotation: 0 }, { rotation: 70, duration: {{D}} - @stalak2@, ease: "none" }, @stalak2@);
        S(BG, { filter: "none" }, {{D}} - 0.1); S("#street > img.bg", { scaleX: 1 }, {{D}} - 0.1);
        // ---- the end: the camera flies back up to the globe, so the last image is the first one and the video loops
        var Z = {{D}} - 0.95;
        tl.fromTo(zz, { p: NS + 0.12 }, { p: 0, duration: 0.85, ease: "none", onUpdate: zoomSet, immediateRender: false }, Z);
        var E = {{D}} - 0.1;

        S("#dim", { backgroundColor: "rgba(3,12,45,0)" }, E); S("#street", { scale: 1, x: 0, y: 0, rotation: 0, rotationX: 0, rotationY: 0 }, E); S("#sky", { rotation: 0 }, E); S("#sky", { scale: 1 }, E); S(".tag", { y: 0 }, E);
        {{WORDJS}}
        {{MASCJS}}
        window.__timelines = window.__timelines || {}; window.__timelines["main"] = tl;
      })();
    </script>
  </body>
</html>
