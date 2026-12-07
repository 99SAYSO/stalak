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
      #pv { position: absolute; left: 92px; top: 148px; width: 376px; height: 668px; border-radius: 34px; overflow: hidden; opacity: 0; }
      #pv video { position: absolute; left: 0; top: 0; width: 100%; height: 100%; object-fit: cover; transform: scale(1.26); transform-origin: 100% 100%; }
      #playhead { position: absolute; left: 34px; top: 846px; width: 8px; height: 110px; border-radius: 4px; background: #ff3b6b; box-shadow: 0 0 0 3px #0a0d14; opacity: 0; }
      #beatglow { position: absolute; left: 30px; top: 850px; width: 500px; height: 104px; border-radius: 18px; background: rgba(255,255,255,.55); opacity: 0; }
      #press { position: absolute; left: 30px; top: 1024px; width: 500px; height: 80px; border-radius: 22px; background: rgba(10,13,20,.35); opacity: 0; }
      #ring { position: absolute; left: 350px; top: 955px; width: 200px; height: 200px; border-radius: 50%; border: 10px solid #ffd23f; opacity: 0; box-sizing: border-box; }
      #finger { position: absolute; left: 0; top: 0; width: 70px; height: 70px; border-radius: 50%; background: rgba(255,255,255,.92); border: 8px solid #0a0d14; box-shadow: 0 10px 24px rgba(0,0,0,.35); opacity: 0; box-sizing: border-box; }
      #file { position: absolute; left: 610px; top: 330px; width: 380px; height: 140px; display: flex; align-items: center; gap: 22px; padding: 0 26px; box-sizing: border-box;
        background: #f6faff; border: 8px solid #0a0d14; border-radius: 30px; box-shadow: 0 30px 50px rgba(0,0,0,.35); opacity: 0; }
      #file .nt { width: 84px; height: 84px; flex: none; }
      #file .nm { font: 800 40px/1.05 "Rubik", sans-serif; color: #0a0d14; }
      #file .nm small { display: block; font-weight: 600; font-size: 26px; color: #1f6fd6; margin-top: 6px; }
      .tk { position: absolute; width: 210px; height: 374px; border: 9px solid #0a0d14; border-radius: 30px; overflow: hidden; background: #0a0d14; box-shadow: 0 30px 50px rgba(0,0,0,.4); opacity: 0; box-sizing: border-box; }
      .tk video { position: absolute; left: 0; top: 0; width: 100%; height: 100%; object-fit: cover; }
      .tk b { position: absolute; left: 50%; top: 12px; transform: translateX(-50%); padding: 7px 14px 5px; border-radius: 14px; background: #f6faff; border: 5px solid #0a0d14; font: 400 26px/1 "Lilita One", sans-serif; color: #0a0d14; white-space: nowrap; }
      /* ---- D: before / after, two whole 9:16 cards ---- */
      #scD { position: absolute; inset: 0; opacity: 0; perspective: 1600px; }
      .card { position: absolute; top: 470px; width: 470px; height: 836px; border: 10px solid #0a0d14; border-radius: 46px; overflow: hidden; background: #0a0d14; box-sizing: border-box; box-shadow: 0 34px 60px rgba(0,0,0,.45); }
      #cardL { left: 45px; } #cardR { left: 565px; }
      .card video { position: absolute; left: 0; top: 0; width: 100%; height: 100%; object-fit: cover; }
      #cardL video { filter: saturate(.75) brightness(.9); }
      #cardR video { transform: scale(1.26); transform-origin: 100% 100%; }
      .lab { position: absolute; top: 345px; width: 470px; text-align: center; font: 400 64px/1 "Lilita One", sans-serif; opacity: 0; -webkit-text-stroke: 12px #0a0d14; paint-order: stroke fill; text-shadow: 0 8px 0 #0a0d14; }
      #labL { left: 45px; color: #c9d1de; } #labR { left: 565px; color: #ffd23f; }
      .sub2 { position: absolute; top: 1345px; width: 470px; text-align: center; font: 800 36px/1.15 "Rubik", sans-serif; color: #fff; opacity: 0; text-shadow: 0 4px 0 #0a0d14; }
      #subL { left: 45px; color: #c9d1de; } #subR { left: 565px; }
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
      #logo { position: absolute; left: 390px; top: 250px; width: 300px; height: 300px; filter: drop-shadow(0 18px 30px rgba(0,0,0,.45)); }
      #url { position: absolute; left: 115px; top: 900px; width: 820px; height: 250px; display: flex; align-items: center; justify-content: center; background: #f6faff; border: 12px solid #0a0d14; border-radius: 60px; box-shadow: 0 18px 0 #0a0d14; box-sizing: border-box; }
      #url span { font: 400 140px/1 "Lilita One", sans-serif; color: #1f6fd6; }
      #sub { position: absolute; left: 90px; width: 840px; top: 1200px; text-align: center; opacity: 0; font: 900 43px/1.15 "Rubik", sans-serif; color: #fff; text-shadow: 0 5px 0 #0a0d14, 0 0 20px rgba(0,0,0,.4); }
      /* ---- captions ---- */
      .cap { position: absolute; left: 30px; width: 1020px; text-align: center; opacity: 0; font: 400 124px/1 "Lilita One", sans-serif; color: #fff;
        -webkit-text-stroke: 15px #0a0d14; paint-order: stroke fill; text-shadow: 0 12px 0 #0a0d14; }
      .cap.ice { color: #ffd23f; }
      .cap.top { top: 150px; font-size: 108px; } .cap.top2 { top: 272px; font-size: 108px; } .cap.top3 { top: 394px; font-size: 108px; }
      .cap.big { top: 230px; font-size: 160px; } .cap.mid { top: 640px; font-size: 80px; }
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
          <div class="fr" style="left:30px"><video id="hf1" class="clip" src="assets/media/take1.mp4" data-start="0" data-duration="4.3" data-media-start="21" data-track-index="1" muted playsinline></video></div>
          <div class="fr" style="left:440px"><video id="hf2" class="clip" src="assets/media/take2.mp4" data-start="0" data-duration="4.3" data-media-start="14" data-track-index="2" muted playsinline></video></div>
          <div class="fr" style="left:850px"><video id="hf3" class="clip" src="assets/media/take3.mp4" data-start="0" data-duration="4.3" data-media-start="9" data-track-index="3" muted playsinline></video></div>
          <div class="fr" style="left:1260px"><video id="hf4" class="clip" src="assets/media/take2.mp4" data-start="0" data-duration="4.3" data-media-start="4" data-track-index="4" muted playsinline></video></div>
        </div></div>
        <div id="bot"><div id="bot-k"><video id="hb" class="clip" src="assets/media/snip.mp4" data-start="0" data-duration="4.3" data-media-start="0.174" data-track-index="5" muted playsinline></video></div></div>
        <div id="sep"></div>
      </div>
      <div id="scB"><div id="cam">
        <div id="shadow"></div>
        <div id="ph-k"><div class="phone" id="ph">
          <div class="body"></div><div class="bez"></div>
          <div class="scr">
            <img class="scrimg" id="s-song" src="assets/scr/song.jpg" alt=""><img class="scrimg" id="s-tempo" src="assets/scr/tempo.jpg" alt="">
            <img class="scrimg" id="s-takes" src="assets/scr/takes.jpg" alt=""><img class="scrimg" id="s-editor" src="assets/scr/editor_hd.jpg" alt="">
            <div id="pv"><video id="pvv" class="clip" src="assets/media/snip.mp4" data-start="8.1" data-duration="2.8" data-media-start="6.3" data-track-index="11" muted playsinline></video></div><div id="beatglow"></div><div id="playhead"></div><div id="press"></div><div id="ring"></div>
          </div>
          <div class="isl"></div><div class="glare"><div class="band"><i></i></div></div>
          <div id="finger"></div>
        </div></div>
        <div id="file"><svg class="nt" viewBox="0 0 64 64"><path d="M24 46a9 9 0 1 1-6-8.5V10l30-6v34a9 9 0 1 1-6-8.5V14l-18 3.6z" fill="#1f6fd6" stroke="#0a0d14" stroke-width="4" stroke-linejoin="round"/></svg><div class="nm">my_song<small>WAV · MP3</small></div></div>
        <div class="tk" id="tk1" style="left:40px; top:1180px"><video id="bt1" class="clip" src="assets/media/take1.mp4" data-start="5.5" data-duration="1.6" data-media-start="7" data-track-index="6" muted playsinline></video><b>TAKE 1</b></div>
        <div class="tk" id="tk2" style="left:435px; top:1240px"><video id="bt2" class="clip" src="assets/media/take2.mp4" data-start="5.5" data-duration="1.6" data-media-start="7" data-track-index="7" muted playsinline></video><b>TAKE 2</b></div>
        <div class="tk" id="tk3" style="left:830px; top:1180px"><video id="bt3" class="clip" src="assets/media/take3.mp4" data-start="5.5" data-duration="1.6" data-media-start="7" data-track-index="8" muted playsinline></video><b>TAKE 3</b></div>
      </div></div>
      <div id="scD">
        <div class="lab" id="labL">RAW TAKE</div><div class="lab" id="labR">STALAK EDIT</div>
        <div class="card" id="cardL"><video id="dL" class="clip" src="assets/media/take1.mp4" data-start="10.862" data-duration="6.204" data-media-start="15.089" data-track-index="9" muted playsinline></video></div>
        <div class="card" id="cardR"><video id="dR" class="clip" src="assets/media/snip.mp4" data-start="10.862" data-duration="6.204" data-media-start="15.163" data-track-index="10" muted playsinline></video></div>
        <div class="sub2" id="subL">1 angle, no cuts</div><div class="sub2" id="subR">Cut on every beat</div>
      </div>
      <div id="scF">
        <div id="grid-k"><div id="grid">{{TILES}}</div></div>
        <div id="mini"><video id="mv" class="clip" src="assets/media/snip.mp4" data-start="17.066" data-duration="0.7" data-media-start="21.37" data-track-index="12" muted playsinline></video></div>
      </div>
      <div id="scG"><img id="logo" src="assets/brand/logo.png" alt="Stalak"><div id="url"><span>stalak.app</span></div><div id="sub">No download</div></div>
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
        S("#snowN", { opacity: 0 }, 0); S("#snowN", { opacity: 0.55 }, 4.14); S("#snowN", { opacity: 0 }, 10.862); S("#snowN", { opacity: 0.55 }, 17.066);
        // ---------- A 0 - 4.14: split screen
        tl.fromTo("#strip", { x: 0, rotationX: 22, rotationZ: -6, z: -120 }, { x: -480, rotationX: 14, rotationZ: -3, z: 0, duration: 4.3, ease: "none" }, 0);
        tl.fromTo("#bot-k", { scale: 1.12 }, { scale: 1.0, duration: 4.1, ease: "none" }, 0);
        tl.to("#top", { y: -960, duration: 0.28, ease: "power3.in" }, 3.86);
        tl.to("#bot", { y: 960, duration: 0.28, ease: "power3.in" }, 3.86);
        tl.to("#sep", { scaleX: 0, duration: 0.24, ease: "power3.in" }, 3.86);
        S("#hook", { opacity: 0 }, 4.14);
        // ---------- B 4.14 - 6.8: the app in 3D; « Drop your song » / « Film three takes »
        S("#scB", { opacity: 1 }, 4.0);
        tl.fromTo("#cam", { rotationX: 28, rotationY: -30, z: -900 }, { rotationX: 8, rotationY: -12, z: 0, duration: 0.6, ease: SNAP }, 4.0);
        tl.to("#cam", { rotationX: 4, rotationY: 12, duration: 2.4, ease: "sine.inOut" }, 4.6);
        S("#s-song", { opacity: 1 }, 4.0);
        tl.fromTo("#file", { opacity: 0, x: 300, y: -300, z: 600, rotationY: -50, rotationX: 30 }, { opacity: 1, x: 0, y: 0, z: 140, rotationY: -12, rotationX: 6, duration: 0.4, ease: OUT }, 4.2);
        tl.to("#file", { x: -330, y: 420, z: 0, scale: 0.3, opacity: 0, duration: 0.3, ease: "power3.in" }, 4.81);
        tl.fromTo("#s-tempo", { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.25, ease: OUT }, 5.1);
        [["#tk1", 5.5, -10, 260], ["#tk2", 5.65, 0, 380], ["#tk3", 5.8, 10, 260]].forEach(function (a) {
          tl.fromTo(a[0], { opacity: 0, y: 360, z: -400, rotationX: 50, rotation: a[2] * 2 }, { opacity: 1, y: 0, z: a[3], rotationX: 10, rotation: a[2], duration: 0.4, ease: OUT }, a[1]);
        });
        [["#tk1", 6.3, 330, -640], ["#tk2", 6.36, -60, -700], ["#tk3", 6.42, -450, -640]].forEach(function (a) {
          tl.to(a[0], { x: a[2], y: a[3], z: 0, scale: 0.25, rotation: 0, rotationX: 0, opacity: 0, duration: 0.35, ease: "power3.in" }, a[1]);
        });
        tl.fromTo("#s-takes", { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.25, ease: OUT }, 6.5);
        // ---------- C 6.8 - 10.86: « Tap export » (zoom on the button, the tap on the word), then « Stalak cuts them on the beat, lips in sync »
        tl.fromTo("#s-editor", { opacity: 0 }, { opacity: 1, duration: 0.2, ease: OUT }, 6.8);
        tl.to("#cam", { rotationX: 0, rotationY: 0, duration: 0.5, ease: IO }, 6.8);
        tl.to("#ph-k", { scale: 2.05, y: -560, duration: 0.5, ease: IO }, 6.8);
        tl.to("#shadow", { opacity: 0, duration: 0.3 }, 6.8);
        tl.fromTo("#finger", { opacity: 0, x: 470, y: 1300, scale: 1.3 }, { opacity: 1, x: 435, y: 1040, scale: 1, duration: 0.4, ease: OUT }, 7.0);
        tl.to("#finger", { scale: 0.8, duration: 0.08, ease: "power2.in" }, 7.37);
        S("#press", { opacity: 1 }, 7.45);
        tl.fromTo("#ring", { opacity: 1, scale: 0.3 }, { opacity: 0, scale: 1.3, duration: 0.55, ease: SNAP, immediateRender: false }, 7.45);
        tl.to("#finger", { scale: 1, opacity: 0, duration: 0.3, ease: OUT }, 7.6);
        S("#press", { opacity: 0 }, 7.9);
        // back to the whole editor: the edit plays in the preview, the playhead runs over the cuts, the cuts flash on the beat
        tl.to("#ph-k", { scale: 1.25, y: -60, duration: 0.55, ease: IO }, 7.9);
        tl.fromTo("#pv", { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.3, ease: OUT }, 8.1);
        tl.fromTo("#playhead", { opacity: 1, x: 0 }, { opacity: 1, x: 490, duration: 2.6, ease: "none" }, 8.2);
        tl.to("#ph-k", { rotationY: -10, rotationX: 6, duration: 2.4, ease: "sine.inOut" }, 8.3);
        tl.to("#ph-k", { scale: 1.6, y: 300, opacity: 0, duration: 0.3, ease: "power3.in" }, 10.6);
        S("#scB", { opacity: 0 }, 10.862);
        tl.fromTo("#flash", { opacity: 0.9 }, { opacity: 0, duration: 0.4, ease: "power2.out", immediateRender: false }, 10.862);
        // ---------- D 10.86 - 17.07: the two whole videos side by side (music alone)
        S("#scD", { opacity: 1 }, 10.862);
        tl.fromTo("#cardL", { opacity: 0, x: -300, rotationY: 35, transformPerspective: 1600 }, { opacity: 1, x: 0, rotationY: 8, duration: 0.55, ease: SNAP }, 10.862);
        tl.fromTo("#cardR", { opacity: 0, x: 300, rotationY: -35, transformPerspective: 1600 }, { opacity: 1, x: 0, rotationY: -8, duration: 0.55, ease: SNAP }, 10.862);
        tl.fromTo("#labL, #subL", { opacity: 0, y: -30 }, { opacity: 1, y: 0, duration: 0.3, ease: OUT }, 11.379);
        tl.fromTo("#labR, #subR", { opacity: 0, y: -30 }, { opacity: 1, y: 0, duration: 0.3, ease: OUT }, 11.896);
        tl.to("#cardL", { rotationY: 4, duration: 5, ease: "sine.inOut" }, 11.4);
        tl.to("#cardR", { rotationY: -4, duration: 5, ease: "sine.inOut" }, 11.4);
        // ---------- F 17.07 - 21.2: the 30 edits
        S("#scD", { opacity: 0 }, 17.066); S("#scF", { opacity: 1 }, 17.066); S("#mini", { opacity: 1 }, 17.066);
        tl.fromTo("#mini", { x: 565, y: 470, scale: 0.435, borderWidth: 23, borderRadius: 106 }, { x: 345, y: 900, scale: 0.112, borderWidth: 40, borderRadius: 140, duration: 0.5, ease: IO }, 17.066);
        S("#mini", { opacity: 0 }, 17.66); S("#t14", { opacity: 1 }, 17.5);
        tl.fromTo("#grid-k", { rotationX: 40, rotationZ: -8, z: -500, y: 80, scale: 0.8 }, { rotationX: 16, rotationZ: -3, z: 0, y: 0, scale: 0.8, duration: 1.2, ease: OUT }, 17.066);
        tl.to("#grid-k", { rotationX: 8, rotationZ: 2, scale: 0.74, duration: 2.6, ease: "sine.inOut" }, 18.3);
        {{TILEJS}}
        tl.to("#grid-k", { z: -2000, rotationX: 50, opacity: 0, duration: 0.3, ease: "power3.in" }, 20.9);
        // ---------- G 21.2 - 25.3: logo, « Free in your browser », stalak.app
        S("#scG", { opacity: 1 }, 21.2);
        tl.fromTo("#logo", { opacity: 0, z: -600, rotationY: -70, y: 40 }, { opacity: 1, z: 0, rotationY: 0, y: 0, duration: 0.55, ease: SNAP, transformPerspective: 1400 }, 21.2);
        tl.fromTo("#url", { opacity: 0, rotationX: -80, y: -60, transformPerspective: 1400 }, { opacity: 1, rotationX: 0, y: 0, duration: 0.4, ease: SNAP }, 22.6);
        tl.fromTo("#sub", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3, ease: OUT }, 23.6);
        tl.to("#logo", { rotationY: 12, duration: 1.2, ease: "sine.inOut", yoyo: true, repeat: 1, transformPerspective: 1400 }, 22.0);
        {{BEATJS}}
        {{CAPJS}}
        {{MASCJS}}
        window.__timelines = window.__timelines || {}; window.__timelines["main"] = tl;
      })();
    </script>
  </body>
</html>
