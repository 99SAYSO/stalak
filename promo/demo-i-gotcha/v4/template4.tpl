<!doctype html>
<html lang="en" data-resolution="portrait">
  <head>
    <meta charset="UTF-8" /><meta name="viewport" content="width=1080, height=1920" />
    <title>Stalak — demo v4 (30.6 s, 9:16)</title>
    <script src="assets/vendor/gsap.min.js"></script>
    <link rel="stylesheet" href="assets/kit.css" />
    <style>
      html, body { margin: 0; width: 1080px; height: 1920px; overflow: hidden; background: #071d45; }
      #root { position: relative; width: 1080px; height: 1920px; overflow: hidden; background: #071d45; font-family: "Rubik", sans-serif; }
      /* night sky + two snow layers for depth (far = small and soft, near = big and blurred, faster) */
      #sky { position: absolute; inset: 0; background: radial-gradient(ellipse 90% 55% at 50% 42%, #1a5fc4 0%, #0e3f8f 45%, #071d45 100%); }
      .snow { position: absolute; inset: -300px 0; } .snow i { position: absolute; border-radius: 50%; background: #fff; }
      #snowF i { filter: blur(1px); } #snowN i { filter: blur(5px); }
      /* ---- A: hook ---- */
      #hook { position: absolute; inset: 0; }
      #top { position: absolute; left: 0; top: 0; width: 1080px; height: 950px; overflow: hidden; background: #111318; perspective: 1400px; }
      #strip { position: absolute; left: -120px; top: 330px; width: 1700px; height: 560px; background: #0b0c0f; transform-style: preserve-3d; }
      #strip::before, #strip::after { content: ""; position: absolute; left: 0; right: 0; height: 28px; background: repeating-linear-gradient(90deg, transparent 0 22px, #d9d9d9 22px 46px, transparent 46px 70px); opacity: .75; }
      #strip::before { top: 10px; } #strip::after { bottom: 10px; }
      .fr { position: absolute; top: 52px; width: 380px; height: 456px; overflow: hidden; border-radius: 10px; background: #222; }
      .fr video { position: absolute; left: 0; top: -60px; width: 380px; height: 676px; object-fit: cover; filter: grayscale(1) contrast(.85) brightness(.75); }
      #top::after { content: ""; position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 60%, transparent 40%, rgba(0,0,0,.55)); }
      #bot { position: absolute; left: 0; top: 970px; width: 1080px; height: 950px; overflow: hidden; }
      #bot-k { position: absolute; inset: 0; transform-origin: 50% 40%; }
      #bot video { position: absolute; left: 0; top: -330px; width: 1080px; height: 1920px; object-fit: cover; filter: saturate(1.2); transform: scale(1.22); transform-origin: 100% 62%; }
      #sep { position: absolute; left: 0; top: 944px; width: 1080px; height: 32px; background: #f6faff; border-top: 8px solid #0a0d14; border-bottom: 8px solid #0a0d14; box-sizing: border-box; }
      /* ---- B / C: the app in 3D ---- */
      #scB { position: absolute; inset: 0; opacity: 0; perspective: 1700px; perspective-origin: 50% 40%; }
      #cam { position: absolute; inset: 0; transform-style: preserve-3d; }
      #ph-k { position: absolute; left: 240px; top: 420px; width: 600px; height: 1252px; transform-style: preserve-3d; }
      #ph { left: 0; top: 0; }
      #shadow { position: absolute; left: 260px; top: 1600px; width: 560px; height: 90px; border-radius: 50%; background: radial-gradient(ellipse, rgba(0,0,0,.45), transparent 70%); filter: blur(10px); }
      .scrimg { position: absolute; left: 0; top: 0; width: 560px; height: 1212px; opacity: 0; }
      #press { position: absolute; left: 30px; top: 1024px; width: 500px; height: 80px; border-radius: 22px; background: rgba(10,13,20,.35); opacity: 0; }
      #ring { position: absolute; left: 358px; top: 958px; width: 200px; height: 200px; border-radius: 50%; border: 10px solid #ffd23f; opacity: 0; box-sizing: border-box; }
      #finger { position: absolute; left: 0; top: 0; width: 96px; height: 96px; border-radius: 50%; background: rgba(255,255,255,.92); border: 8px solid #0a0d14; box-shadow: 0 10px 24px rgba(0,0,0,.35); opacity: 0; box-sizing: border-box; }
      #file { position: absolute; left: 610px; top: 330px; width: 380px; height: 140px; display: flex; align-items: center; gap: 22px; padding: 0 26px; box-sizing: border-box;
        background: #f6faff; border: 8px solid #0a0d14; border-radius: 30px; box-shadow: 0 30px 50px rgba(0,0,0,.35); opacity: 0; }
      #file .nt { width: 84px; height: 84px; flex: none; }
      #file .nm { font: 800 40px/1.05 "Rubik", sans-serif; color: #0a0d14; }
      #file .nm small { display: block; font-weight: 600; font-size: 26px; color: #1f6fd6; margin-top: 6px; }
      .tk { position: absolute; width: 210px; height: 374px; border: 9px solid #0a0d14; border-radius: 30px; overflow: hidden; background: #0a0d14; box-shadow: 0 30px 50px rgba(0,0,0,.4); opacity: 0; box-sizing: border-box; }
      .tk video { position: absolute; left: 0; top: 0; width: 100%; height: 100%; object-fit: cover; }
      .tk b { position: absolute; left: 50%; top: 12px; transform: translateX(-50%); padding: 7px 14px 5px; border-radius: 14px; background: #f6faff; border: 5px solid #0a0d14; font: 400 26px/1 "Lilita One", sans-serif; color: #0a0d14; white-space: nowrap; }
      /* ---- D: before / after ---- */
      #scD { position: absolute; inset: 0; opacity: 0; background: #0a0d14; perspective: 1600px; }
      .col { position: absolute; top: 0; width: 540px; height: 1920px; overflow: hidden; }
      #colL { left: 0; } #colR { left: 540px; }
      .col video { position: absolute; left: -270px; top: 0; width: 1080px; height: 1920px; object-fit: cover; }
      #colL video { filter: grayscale(.35) brightness(.85); }
      #colR video { transform: scale(1.18); transform-origin: 75% 100%; }
      #divider { position: absolute; left: 532px; top: 0; width: 16px; height: 1920px; background: #f6faff; border-left: 5px solid #0a0d14; border-right: 5px solid #0a0d14; box-sizing: border-box; }
      .lab { position: absolute; top: 210px; padding: 18px 30px 14px; border-radius: 26px; border: 7px solid #0a0d14; font: 400 54px/1 "Lilita One", sans-serif; white-space: nowrap; box-shadow: 0 10px 0 #0a0d14; opacity: 0; }
      #labL { left: 60px; background: #d8dde6; color: #3a3f4a; } #labR { left: 600px; background: #1f6fd6; color: #fff; }
      /* ---- E: full screen ---- */
      #proof { position: absolute; inset: 0; opacity: 0; overflow: hidden; background: #0a0d14; }
      #proof-k { position: absolute; inset: 0; transform-origin: 50% 45%; }
      #proof video { position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; object-fit: cover; transform: scale(1.26); transform-origin: 100% 100%; }
      .kar { position: absolute; left: 60px; width: 960px; top: 1120px; text-align: center; opacity: 0; font: 400 100px/1.05 "Lilita One", sans-serif; color: #fff;
        -webkit-text-stroke: 14px #0a0d14; paint-order: stroke fill; text-shadow: 0 9px 0 #0a0d14; }
      .kar .w, .cap .w { display: inline-block; margin: 0 0.11em; }
      /* ---- F: the 30 edits ---- */
      #scF { position: absolute; inset: 0; opacity: 0; perspective: 1500px; perspective-origin: 50% 30%; }
      #grid-k { position: absolute; left: 55px; top: 430px; width: 970px; height: 1426px; transform-style: preserve-3d; transform-origin: 50% 0%; }
      #grid { position: absolute; inset: 0; transform-style: preserve-3d; }
      .tile { position: absolute; width: 150px; height: 266px; border: 6px solid #0a0d14; border-radius: 20px; overflow: hidden; background: #0a0d14; box-shadow: 0 14px 22px rgba(0,0,0,.35); box-sizing: border-box; opacity: 0; }
      .tile img { position: absolute; left: 0; top: 0; width: 100%; height: 100%; object-fit: cover; }
      .tile b { position: absolute; left: 8px; top: 8px; padding: 3px 8px 2px; border-radius: 9px; background: #f6faff; border: 3px solid #0a0d14; font: 400 20px/1 "Lilita One", sans-serif; color: #0a0d14; }
      #mini { position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; overflow: hidden; transform-origin: 0 0; opacity: 0; border: 0 solid #0a0d14; box-sizing: border-box; }
      #mini video { position: absolute; left: 0; top: 0; width: 100%; height: 100%; object-fit: cover; transform: scale(1.26); transform-origin: 100% 100%; }
      /* ---- G: outro ---- */
      #scG { position: absolute; inset: 0; opacity: 0; perspective: 1400px; }
      #logo { position: absolute; left: 390px; top: 300px; width: 300px; height: 300px; filter: drop-shadow(0 18px 30px rgba(0,0,0,.45)); }
      #url { position: absolute; left: 115px; top: 680px; width: 820px; height: 250px; display: flex; align-items: center; justify-content: center; background: #f6faff; border: 12px solid #0a0d14; border-radius: 60px; box-shadow: 0 18px 0 #0a0d14; box-sizing: border-box; }
      #url span { font: 400 140px/1 "Lilita One", sans-serif; color: #1f6fd6; }
      #sub { position: absolute; left: 90px; width: 840px; top: 985px; text-align: center; opacity: 0; font: 900 43px/1.15 "Rubik", sans-serif; color: #fff; text-shadow: 0 5px 0 #0a0d14, 0 0 20px rgba(0,0,0,.4); }
      /* ---- captions ---- */
      .cap { position: absolute; left: 30px; width: 1020px; text-align: center; opacity: 0; font: 400 124px/1 "Lilita One", sans-serif; color: #fff;
        -webkit-text-stroke: 15px #0a0d14; paint-order: stroke fill; text-shadow: 0 12px 0 #0a0d14; }
      .cap.ice { color: #ffd23f; }
      .cap.hook.a { top: 110px; } .cap.hook.b { top: 250px; font-size: 140px; }
      .cap.step.a { top: 150px; font-size: 108px; } .cap.step.b { top: 275px; font-size: 108px; }
      #flash { position: absolute; inset: 0; background: #fff; opacity: 0; }
      /* ---- mascot (600 x 600 base) ---- */
      #masc { position: absolute; left: 0; top: 0; width: 600px; height: 600px; transform-origin: 0 0; }
      #mbeat, #masc-in { position: absolute; inset: 0; transform-origin: 50% 100%; }
      .pose { position: absolute; inset: 0; opacity: 0; } .pose img { position: absolute; inset: 0; width: 100%; height: 100%; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{{D}}" data-width="1080" data-height="1920">
      <div id="sky"><div class="snow" id="snowF">{{SNOWF}}</div></div>
      <div id="hook">
        <div id="top"><div id="strip">
          <div class="fr" style="left:30px"><video id="hf1" class="clip" src="assets/media/take1.mp4" data-start="0" data-duration="3.2" data-media-start="21" data-track-index="1" muted playsinline></video></div>
          <div class="fr" style="left:440px"><video id="hf2" class="clip" src="assets/media/take2.mp4" data-start="0" data-duration="3.2" data-media-start="14" data-track-index="2" muted playsinline></video></div>
          <div class="fr" style="left:850px"><video id="hf3" class="clip" src="assets/media/take3.mp4" data-start="0" data-duration="3.2" data-media-start="9" data-track-index="3" muted playsinline></video></div>
          <div class="fr" style="left:1260px"><video id="hf4" class="clip" src="assets/media/take2.mp4" data-start="0" data-duration="3.2" data-media-start="4" data-track-index="4" muted playsinline></video></div>
        </div></div>
        <div id="bot"><div id="bot-k"><video id="hb" class="clip" src="assets/media/snip.mp4" data-start="0" data-duration="3.2" data-media-start="23.434" data-track-index="5" muted playsinline></video></div></div>
        <div id="sep"></div>
      </div>
      <div id="scB"><div id="cam">
        <div id="shadow"></div>
        <div id="ph-k"><div class="phone" id="ph">
          <div class="body"></div><div class="bez"></div>
          <div class="scr">
            <img class="scrimg" id="s-song" src="assets/scr/song.jpg" alt=""><img class="scrimg" id="s-tempo" src="assets/scr/tempo.jpg" alt="">
            <img class="scrimg" id="s-takes" src="assets/scr/takes.jpg" alt=""><img class="scrimg" id="s-editor" src="assets/scr/editor_hd.jpg" alt="">
            <div id="press"></div><div id="ring"></div>
          </div>
          <div class="isl"></div><div class="glare"><div class="band"><i></i></div></div>
          <div id="finger"></div>
        </div></div>
        <div id="file"><svg class="nt" viewBox="0 0 64 64"><path d="M24 46a9 9 0 1 1-6-8.5V10l30-6v34a9 9 0 1 1-6-8.5V14l-18 3.6z" fill="#1f6fd6" stroke="#0a0d14" stroke-width="4" stroke-linejoin="round"/></svg><div class="nm">my_song<small>WAV · MP3</small></div></div>
        <div class="tk" id="tk1" style="left:40px; top:1180px"><video id="bt1" class="clip" src="assets/media/take1.mp4" data-start="5.1" data-duration="1.6" data-media-start="7" data-track-index="6" muted playsinline></video><b>TAKE 1</b></div>
        <div class="tk" id="tk2" style="left:435px; top:1240px"><video id="bt2" class="clip" src="assets/media/take2.mp4" data-start="5.1" data-duration="1.6" data-media-start="7" data-track-index="7" muted playsinline></video><b>TAKE 2</b></div>
        <div class="tk" id="tk3" style="left:830px; top:1180px"><video id="bt3" class="clip" src="assets/media/take3.mp4" data-start="5.1" data-duration="1.6" data-media-start="7" data-track-index="8" muted playsinline></video><b>TAKE 3</b></div>
      </div></div>
      <div id="scD">
        <div class="col" id="colL"><video id="dL" class="clip" src="assets/media/take1.mp4" data-start="9.311" data-duration="6.204" data-media-start="15.089" data-track-index="9" muted playsinline></video></div>
        <div class="col" id="colR"><video id="dR" class="clip" src="assets/media/snip.mp4" data-start="9.311" data-duration="6.204" data-media-start="15.163" data-track-index="10" muted playsinline></video></div>
        <div id="divider"></div>
        <div class="lab" id="labL">Raw take</div><div class="lab" id="labR">Stalak edit</div>
      </div>
      <div id="proof"><div id="proof-k"><video id="pv" class="clip" src="assets/media/snip.mp4" data-start="15.515" data-duration="7.24" data-media-start="5.344" data-track-index="11" muted playsinline></video></div></div>
      <div id="scF">
        <div id="grid-k"><div id="grid">{{TILES}}</div></div>
        <div id="mini"><video id="mv" class="clip" src="assets/media/snip.mp4" data-start="22.753" data-duration="0.7" data-media-start="12.6" data-track-index="12" muted playsinline></video></div>
      </div>
      <div id="scG"><img id="logo" src="assets/brand/logo.png" alt="Stalak"><div id="url"><span>stalak.app</span></div><div id="sub">Free in your browser &bull; No download</div></div>
      {{CAPS}}
      <div id="masc"><div id="mbeat"><div id="masc-in">{{POSES}}</div></div></div>
      <div class="snow" id="snowN" style="pointer-events:none">{{SNOWN}}</div>
      <div id="flash"></div>
    </div>
    <script>
      (function () {
        var tl = gsap.timeline({ paused: true }), S = function (s, v, t) { tl.set(s, v, t); };
        var OUT = "power3.out", IO = "power3.inOut", SNAP = "expo.out";
        // two snow layers at different speeds (parallax = depth); the near one is hidden on the full-screen footage
        tl.fromTo("#snowF", { y: -150 }, { y: 150, duration: {{D}}, ease: "none" }, 0);
        tl.fromTo("#snowN", { y: -300, x: 0 }, { y: 300, x: -40, duration: {{D}}, ease: "none" }, 0);
        S("#snowN", { opacity: 0 }, 0); S("#snowN", { opacity: 0.55 }, 3.107); S("#snowN", { opacity: 0 }, 9.311); S("#snowN", { opacity: 0.55 }, 22.753);
        // ---------- A 0 - 3.1: split screen
        tl.fromTo("#strip", { x: 0, rotationX: 22, rotationZ: -6, z: -120 }, { x: -380, rotationX: 14, rotationZ: -3, z: 0, duration: 3.2, ease: "none" }, 0);
        tl.fromTo("#bot-k", { scale: 1.12 }, { scale: 1.0, duration: 3.1, ease: "none" }, 0);
        tl.to("#top", { y: -960, duration: 0.28, ease: "power3.in" }, 2.83);
        tl.to("#bot", { y: 960, duration: 0.28, ease: "power3.in" }, 2.83);
        tl.to("#sep", { scaleX: 0, duration: 0.24, ease: "power3.in" }, 2.83);
        S("#hook", { opacity: 0 }, 3.107);
        // ---------- B 3.1 - 7.24: the app, real 3D (the camera turns around the phone)
        S("#scB", { opacity: 1 }, 3.0);
        tl.fromTo("#cam", { rotationX: 28, rotationY: -30, z: -900 }, { rotationX: 8, rotationY: -12, z: 0, duration: 0.7, ease: SNAP }, 3.0);
        tl.to("#cam", { rotationX: 4, rotationY: 14, duration: 3.4, ease: "sine.inOut" }, 3.7);
        S("#s-song", { opacity: 1 }, 3.0);
        tl.fromTo("#ph .glare .band", { x: 0 }, { x: 1300, duration: 0.8, ease: IO, immediateRender: false }, 3.4);
        // the song file comes from deep in space and drops into the phone
        tl.fromTo("#file", { opacity: 0, x: 300, y: -300, z: 600, rotationY: -50, rotationX: 30 }, { opacity: 1, x: 0, y: 0, z: 140, rotationY: -12, rotationX: 6, duration: 0.55, ease: OUT }, 3.69);
        tl.to("#file", { x: -330, y: 420, z: 0, scale: 0.3, opacity: 0, duration: 0.4, ease: "power3.in" }, 4.40);
        tl.fromTo("#s-tempo", { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.3, ease: OUT }, 4.75);
        // the three takes fly in at three depths, the mascot pushes them into the phone
        [["#tk1", 5.1, -10, 260], ["#tk2", 5.2, 0, 380], ["#tk3", 5.3, 10, 260]].forEach(function (a) {
          tl.fromTo(a[0], { opacity: 0, y: 360, z: -400, rotationX: 50, rotation: a[2] * 2 }, { opacity: 1, y: 0, z: a[3], rotationX: 10, rotation: a[2], duration: 0.5, ease: OUT }, a[1]);
        });
        [["#tk1", 6.2, 330, -640], ["#tk2", 6.27, -60, -700], ["#tk3", 6.34, -450, -640]].forEach(function (a) {
          tl.to(a[0], { x: a[2], y: a[3], z: 0, scale: 0.25, rotation: 0, rotationX: 0, opacity: 0, duration: 0.42, ease: "power3.in" }, a[1]);
        });
        tl.fromTo("#s-takes", { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.28, ease: OUT }, 6.45);
        tl.fromTo("#s-editor", { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.28, ease: OUT }, 7.0);
        // ---------- C 7.24 - 9.31: a clear focus on the Export tap
        tl.to("#cam", { rotationX: 0, rotationY: 0, duration: 0.6, ease: IO }, 7.243);
        tl.to("#ph-k", { scale: 2.05, y: -560, duration: 0.7, ease: IO }, 7.243);
        tl.to("#shadow, #tk1, #tk2, #tk3", { opacity: 0, duration: 0.3 }, 7.243);
        tl.fromTo("#finger", { opacity: 0, x: 470, y: 1300, scale: 1.3 }, { opacity: 1, x: 430, y: 1030, scale: 1, duration: 0.55, ease: OUT }, 7.6);
        tl.to("#finger", { scale: 0.8, duration: 0.1, ease: "power2.in" }, 8.277);
        S("#press", { opacity: 1 }, 8.37);
        tl.fromTo("#ring", { opacity: 1, scale: 0.3 }, { opacity: 0, scale: 1.7, duration: 0.6, ease: SNAP, immediateRender: false }, 8.37);
        tl.to("#finger", { scale: 1, duration: 0.2, ease: OUT }, 8.45);
        tl.to("#ph-k", { scale: 2.4, duration: 0.6, ease: "power2.in" }, 8.7);
        S("#scB", { opacity: 0 }, 9.311);
        tl.fromTo("#flash", { opacity: 1 }, { opacity: 0, duration: 0.45, ease: "power2.out", immediateRender: false }, 9.311);
        // ---------- D 9.31 - 15.5: raw take vs Stalak edit, side by side, in a slight 3D V
        S("#scD", { opacity: 1 }, 9.311);
        tl.fromTo("#colL", { rotationY: 0, x: -540 }, { rotationY: 6, x: 0, duration: 0.5, ease: SNAP, transformOrigin: "100% 50%", transformPerspective: 1600 }, 9.311);
        tl.fromTo("#colR", { rotationY: 0, x: 540 }, { rotationY: -6, x: 0, duration: 0.5, ease: SNAP, transformOrigin: "0% 50%", transformPerspective: 1600 }, 9.311);
        tl.fromTo("#labL", { opacity: 0, y: -40 }, { opacity: 1, y: 0, duration: 0.3, ease: OUT }, 9.828);
        tl.fromTo("#labR", { opacity: 0, y: -40 }, { opacity: 1, y: 0, duration: 0.3, ease: OUT }, 10.345);
        // ---------- E 15.5 - 22.75: the snippet, full screen, karaoke
        S("#scD", { opacity: 0 }, 15.515); S("#proof", { opacity: 1 }, 15.515);
        tl.fromTo("#proof-k", { scale: 1.5, x: 270 }, { scale: 1, x: 0, duration: 0.5, ease: SNAP }, 15.515);
        tl.fromTo("#flash", { opacity: 0.5 }, { opacity: 0, duration: 0.25, immediateRender: false }, 15.515);
        // ---------- F 22.75 - 26.9: fast 3D zoom out, the 30 edits
        S("#proof", { opacity: 0 }, 22.753); S("#scF", { opacity: 1 }, 22.753); S("#mini", { opacity: 1 }, 22.753);
        tl.fromTo("#mini", { x: 0, y: 0, scale: 1, borderWidth: 0, borderRadius: 0 }, { x: 345, y: 900, scale: 0.112, borderWidth: 40, borderRadius: 140, duration: 0.5, ease: IO }, 22.753);
        S("#mini", { opacity: 0 }, 23.35); S("#t14", { opacity: 1 }, 23.2);
        tl.fromTo("#grid-k", { rotationX: 40, rotationZ: -8, z: -500, y: 80, scale: 0.8 }, { rotationX: 16, rotationZ: -3, z: 0, y: 0, scale: 0.8, duration: 1.4, ease: OUT }, 22.753);
        tl.to("#grid-k", { rotationX: 8, rotationZ: 2, scale: 0.74, duration: 2.5, ease: "sine.inOut" }, 24.15);
        {{TILEJS}}
        tl.to("#grid-k", { z: -2000, rotationX: 50, opacity: 0, duration: 0.35, ease: "power3.in" }, 26.55);
        // ---------- G 26.9 - 30.6: logo, stalak.app
        S("#scG", { opacity: 1 }, 26.889);
        tl.fromTo("#logo", { opacity: 0, z: -600, rotationY: -70, y: 40 }, { opacity: 1, z: 0, rotationY: 0, y: 0, duration: 0.6, ease: SNAP, transformPerspective: 1400 }, 26.889);
        tl.fromTo("#url", { opacity: 0, rotationX: -80, y: -60, transformPerspective: 1400 }, { opacity: 1, rotationX: 0, y: 0, duration: 0.55, ease: SNAP }, 27.406);
        tl.fromTo("#sub", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.4, ease: OUT }, 27.923);
        tl.to("#logo", { rotationY: 12, duration: 1.3, ease: "sine.inOut", yoyo: true, repeat: 1, transformPerspective: 1400 }, 27.6);
        {{BEATJS}}
        {{CAPJS}}
        {{MASCJS}}
        window.__timelines = window.__timelines || {}; window.__timelines["main"] = tl;
      })();
    </script>
  </body>
</html>
