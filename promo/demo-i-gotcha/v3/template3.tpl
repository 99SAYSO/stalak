<!doctype html>
<html lang="en" data-resolution="portrait">
  <head>
    <meta charset="UTF-8" /><meta name="viewport" content="width=1080, height=1920" />
    <title>Stalak — demo v3 (28 s, 9:16)</title>
    <script src="assets/vendor/gsap.min.js"></script>
    <link rel="stylesheet" href="assets/kit.css" />
    <style>
      html, body { margin: 0; width: 1080px; height: 1920px; overflow: hidden; background: #0e3f8f; }
      #root { position: relative; width: 1080px; height: 1920px; overflow: hidden; background: #0e3f8f; font-family: "Rubik", sans-serif; }
      #sky { position: absolute; inset: 0; background: linear-gradient(180deg, #0a2a63 0%, #0e3f8f 30%, #1a5fc4 62%, #3f8ee6 86%, #8fcaff 100%); }
      #snow { position: absolute; inset: 0; } #snow i { position: absolute; border-radius: 50%; background: #fff; }
      /* ---- A: hook, split screen ---- */
      #hook { position: absolute; inset: 0; }
      #top { position: absolute; left: 0; top: 0; width: 1080px; height: 950px; overflow: hidden; background: #15171c; perspective: 1400px; }
      #strip { position: absolute; left: -120px; top: 330px; width: 1700px; height: 560px; background: #0b0c0f; transform-style: preserve-3d; }
      #strip::before, #strip::after { content: ""; position: absolute; left: 0; right: 0; height: 28px;
        background: repeating-linear-gradient(90deg, transparent 0 22px, #d9d9d9 22px 46px, transparent 46px 70px); opacity: .75; }
      #strip::before { top: 10px; } #strip::after { bottom: 10px; }
      .fr { position: absolute; top: 52px; width: 380px; height: 456px; overflow: hidden; border-radius: 10px; background: #222; }
      .fr video { position: absolute; left: 0; top: -60px; width: 380px; height: 676px; object-fit: cover; filter: grayscale(1) contrast(.85) brightness(.75); }
      #top::after { content: ""; position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 60%, transparent 40%, rgba(0,0,0,.55)); }
      #bot { position: absolute; left: 0; top: 970px; width: 1080px; height: 950px; overflow: hidden; }
      #bot-k { position: absolute; inset: 0; transform-origin: 50% 40%; }
      #bot video { position: absolute; left: 0; top: -330px; width: 1080px; height: 1920px; object-fit: cover; filter: saturate(1.25) contrast(1.05); transform: scale(1.3); transform-origin: 100% 60%; }
      #sep { position: absolute; left: 0; top: 944px; width: 1080px; height: 32px; background: #f6faff; border-top: 8px solid #0a0d14; border-bottom: 8px solid #0a0d14; box-sizing: border-box; }
      /* ---- B: the app ---- */
      #scB { position: absolute; inset: 0; opacity: 0; perspective: 1800px; }
      #ph-k { position: absolute; left: 240px; top: 360px; width: 600px; height: 1252px; transform-style: preserve-3d; }
      #ph { left: 0; top: 0; transform-origin: 50% 50%; }
      .scrimg { position: absolute; left: 0; top: 0; width: 560px; height: 1212px; opacity: 0; }
      #ring { position: absolute; width: 200px; height: 200px; border-radius: 50%; border: 12px solid #ffd23f; opacity: 0; }
      #file { position: absolute; left: 640px; top: 300px; width: 380px; height: 140px; display: flex; align-items: center; gap: 22px; padding: 0 26px; box-sizing: border-box;
        background: #f6faff; border: 8px solid #0a0d14; border-radius: 30px; box-shadow: 0 12px 0 #0a0d14; opacity: 0; }
      #file .nt { width: 84px; height: 84px; flex: none; }
      #file .nm { font: 800 40px/1.05 "Rubik", sans-serif; color: #0a0d14; }
      #file .nm small { display: block; font-weight: 600; font-size: 26px; color: #1f6fd6; margin-top: 6px; }
      .tk { position: absolute; width: 200px; height: 356px; border: 9px solid #0a0d14; border-radius: 30px; overflow: hidden; background: #0a0d14; box-shadow: 0 10px 0 #0a0d14; opacity: 0; box-sizing: border-box; }
      .tk video { position: absolute; left: 0; top: 0; width: 100%; height: 100%; object-fit: cover; }
      .tk b { position: absolute; left: 50%; top: 12px; transform: translateX(-50%); padding: 7px 14px 5px; border-radius: 14px; background: #f6faff; border: 5px solid #0a0d14; font: 400 26px/1 "Lilita One", sans-serif; color: #0a0d14; white-space: nowrap; }
      /* ---- C: the proof, full screen ---- */
      #proof { position: absolute; inset: 0; opacity: 0; overflow: hidden; background: #0a0d14; }
      #proof-k { position: absolute; inset: 0; transform-origin: 50% 45%; }
      #proof video { position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; object-fit: cover; transform: scale(1.24); transform-origin: 100% 100%; }
      .kar { position: absolute; left: 40px; width: 1000px; top: 1130px; text-align: center; opacity: 0; font: 400 104px/1 "Lilita One", sans-serif; color: #fff;
        -webkit-text-stroke: 14px #0a0d14; paint-order: stroke fill; text-shadow: 0 10px 0 #0a0d14; }
      .kar .w { display: inline-block; }
      /* ---- D: the 30 edits ---- */
      #scD { position: absolute; inset: 0; opacity: 0; perspective: 1600px; }
      #grid-k { position: absolute; left: 70px; top: 420px; width: 970px; height: 1426px; transform-style: preserve-3d; transform-origin: 50% 0%; }
      #grid { position: absolute; inset: 0; transform-style: preserve-3d; }
      .tile { position: absolute; width: 150px; height: 266px; border: 6px solid #0a0d14; border-radius: 20px; overflow: hidden; background: #0a0d14; box-shadow: 0 8px 0 #0a0d14; box-sizing: border-box; opacity: 0; }
      .tile img { position: absolute; left: 0; top: 0; width: 100%; height: 100%; object-fit: cover; }
      .tile b { position: absolute; left: 8px; top: 8px; padding: 3px 8px 2px; border-radius: 9px; background: #f6faff; border: 3px solid #0a0d14; font: 400 20px/1 "Lilita One", sans-serif; color: #0a0d14; }
      #mini { position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; overflow: hidden; border-radius: 0; transform-origin: 0 0; opacity: 0; border: 0 solid #0a0d14; box-sizing: border-box; }
      #mini video { position: absolute; left: 0; top: 0; width: 100%; height: 100%; object-fit: cover; transform: scale(1.24); transform-origin: 100% 100%; }
      /* ---- E: call to action ---- */
      #scE { position: absolute; inset: 0; opacity: 0; perspective: 1400px; }
      #url-k { position: absolute; left: 100px; top: 380px; width: 830px; height: 280px; }
      #url { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; background: #f6faff; border: 12px solid #0a0d14; border-radius: 64px; box-shadow: 0 20px 0 #0a0d14; }
      #url span { font: 400 142px/1 "Lilita One", sans-serif; color: #1f6fd6; }
      #sub { position: absolute; left: 80px; width: 860px; top: 720px; text-align: center; opacity: 0; font: 800 44px/1.1 "Rubik", sans-serif; color: #fff; text-shadow: 0 5px 0 #0a0d14, 0 0 24px rgba(0,0,0,.35); }
      /* ---- captions ---- */
      .cap { position: absolute; left: 30px; width: 1020px; text-align: center; opacity: 0; font: 400 132px/1 "Lilita One", sans-serif; color: #fff; perspective: 800px;
        -webkit-text-stroke: 16px #0a0d14; paint-order: stroke fill; text-shadow: 0 14px 0 #0a0d14; }
      .cap .w { display: inline-block; }
      .cap.ice { color: #ffd23f; }
      .cap.hook.a { top: 120px; } .cap.hook.b { top: 260px; font-size: 150px; }
      .cap.step.a { top: 120px; font-size: 112px; } .cap.step.b { top: 245px; font-size: 112px; }
      #flash { position: absolute; inset: 0; background: #fff; opacity: 0; }
      /* ---- mascot (600 x 600 base, moved and scaled from its top-left corner) ---- */
      #masc { position: absolute; left: 0; top: 0; width: 600px; height: 600px; transform-origin: 0 0; }
      #mbeat, #masc-in { position: absolute; inset: 0; transform-origin: 50% 100%; }
      .pose { position: absolute; inset: 0; opacity: 0; } .pose img { position: absolute; inset: 0; width: 100%; height: 100%; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{{D}}" data-width="1080" data-height="1920">
      <div id="sky"><div id="snow">{{SNOW}}</div></div>
      <div id="hook">
        <div id="top"><div id="strip">
          <div class="fr" style="left:30px"><video id="hf1" class="clip" src="assets/media/take1.mp4" data-start="0" data-duration="3.1" data-media-start="21" data-track-index="1" muted playsinline></video></div>
          <div class="fr" style="left:440px"><video id="hf2" class="clip" src="assets/media/take2.mp4" data-start="0" data-duration="3.1" data-media-start="14" data-track-index="2" muted playsinline></video></div>
          <div class="fr" style="left:850px"><video id="hf3" class="clip" src="assets/media/take3.mp4" data-start="0" data-duration="3.1" data-media-start="9" data-track-index="3" muted playsinline></video></div>
          <div class="fr" style="left:1260px"><video id="hf4" class="clip" src="assets/media/take2.mp4" data-start="0" data-duration="3.1" data-media-start="4" data-track-index="4" muted playsinline></video></div>
        </div></div>
        <div id="bot"><div id="bot-k"><video id="hb" class="clip" src="assets/media/export.mp4" data-start="0" data-duration="3.1" data-media-start="15.74" data-track-index="5" muted playsinline></video></div></div>
        <div id="sep"></div>
      </div>
      <div id="scB">
        <div id="ph-k"><div class="phone" id="ph">
          <div class="body"></div><div class="bez"></div>
          <div class="scr">
            <img class="scrimg" id="s-song" src="assets/scr/song.jpg" alt=""><img class="scrimg" id="s-tempo" src="assets/scr/tempo.jpg" alt="">
            <img class="scrimg" id="s-takes" src="assets/scr/takes.jpg" alt=""><img class="scrimg" id="s-editor" src="assets/scr/editor.jpg" alt="">
          </div>
          <div class="isl"></div><div class="glare"><div class="band"><i></i></div></div><div id="ring"></div>
        </div></div>
        <div id="file"><svg class="nt" viewBox="0 0 64 64"><path d="M24 46a9 9 0 1 1-6-8.5V10l30-6v34a9 9 0 1 1-6-8.5V14l-18 3.6z" fill="#1f6fd6" stroke="#0a0d14" stroke-width="4" stroke-linejoin="round"/></svg><div class="nm">my_song<small>WAV · MP3</small></div></div>
        <div class="tk" id="tk1" style="left:40px; top:1120px"><video id="bt1" class="clip" src="assets/media/take1.mp4" data-start="6.2" data-duration="1.4" data-media-start="7" data-track-index="6" muted playsinline></video><b>TAKE 1</b></div>
        <div class="tk" id="tk2" style="left:250px; top:1150px"><video id="bt2" class="clip" src="assets/media/take2.mp4" data-start="6.2" data-duration="1.4" data-media-start="7" data-track-index="7" muted playsinline></video><b>TAKE 2</b></div>
        <div class="tk" id="tk3" style="left:460px; top:1180px"><video id="bt3" class="clip" src="assets/media/take3.mp4" data-start="6.2" data-duration="1.4" data-media-start="7" data-track-index="8" muted playsinline></video><b>TAKE 3</b></div>
      </div>
      <div id="proof"><div id="proof-k"><video id="pv" class="clip" src="assets/media/export.mp4" data-start="8.0" data-duration="10.0" data-media-start="3.05" data-track-index="9" muted playsinline></video></div></div>
      <div id="scD">
        <div id="grid-k"><div id="grid">{{TILES}}</div></div>
        <div id="mini"><video id="mv" class="clip" src="assets/media/export.mp4" data-start="18.0" data-duration="0.7" data-media-start="13.05" data-track-index="10" muted playsinline></video></div>
      </div>
      <div id="scE"><div id="url-k"><div id="url"><span>stalak.app</span></div></div><div id="sub">Free in your browser &bull; No download</div></div>
      {{CAPS}}
      <div id="masc"><div id="mbeat"><div id="masc-in">{{POSES}}</div></div></div>
      <div id="flash"></div>
    </div>
    <script>
      (function () {
        var tl = gsap.timeline({ paused: true }), S = function (s, v, t) { tl.set(s, v, t); };
        // snow drifts all the time
        tl.fromTo("#snow", { y: -260 }, { y: 260, duration: {{D}}, ease: "none" }, 0);
        // ---------- A 0 - 3: split screen; the film strip of raw takes slides in 3D, the edited clip pumps on the bars
        tl.fromTo("#strip", { x: 0, rotationX: 22, rotationZ: -6, z: -120 }, { x: -380, rotationX: 14, rotationZ: -3, z: 0, duration: 3.1, ease: "none" }, 0);
        tl.fromTo("#top", { y: -40 }, { y: 0, duration: 0.22, ease: "expo.out" }, 0);
        tl.fromTo("#bot", { y: 40 }, { y: 0, duration: 0.22, ease: "expo.out" }, 0);
        tl.fromTo("#bot-k", { scale: 1.2 }, { scale: 1.02, duration: 3.0, ease: "none", immediateRender: false }, 0.3);
        // out: the halves slam shut, the app comes in
        tl.to("#top", { y: -960, duration: 0.25, ease: "power3.in" }, 2.85);
        tl.to("#bot", { y: 960, duration: 0.25, ease: "power3.in" }, 2.85);
        tl.to("#sep", { scaleX: 0, duration: 0.2, ease: "power3.in" }, 2.85);
        S("#hook", { opacity: 0 }, 3.1);
        // ---------- B 3 - 8: the app in a 3D phone
        S("#scB", { opacity: 1 }, 3.0);
        tl.fromTo("#ph-k", { y: 900, rotationY: -55, rotationX: 30, z: -700, rotation: 12 }, { y: 0, rotationY: -14, rotationX: 8, z: 0, rotation: 0, duration: 0.6, ease: "back.out(1.4)" }, 3.0);
        tl.to("#ph-k", { rotationY: 14, rotationX: -4, duration: 2.3, ease: "sine.inOut" }, 3.6);
        S("#s-song", { opacity: 1 }, 3.0);
        tl.fromTo("#ph .glare .band", { x: 0 }, { x: 1300, duration: 0.6, ease: "power2.inOut", immediateRender: false }, 3.4);
        // dynamic zoom on the picker, then the song file is dragged in (3D card)
        tl.to("#ph-k", { scale: 1.12, y: -40, duration: 0.5, ease: "power3.out" }, 4.4);
        tl.fromTo("#file", { opacity: 0, x: 400, y: -200, rotationY: -60, rotation: 20, scale: 0.6 }, { opacity: 1, x: 0, y: 0, rotationY: 0, rotation: -6, scale: 1, duration: 0.4, ease: "back.out(1.8)" }, 5.1);
        tl.to("#file", { x: -380, y: 380, scale: 0.35, rotation: -20, opacity: 0, duration: 0.32, ease: "power3.in" }, 5.62);
        S("#ring", { left: 200, top: 520 }, 5.93);
        tl.fromTo("#ring", { opacity: 0.95, scale: 0.3 }, { opacity: 0, scale: 1.6, duration: 0.4, ease: "expo.out", immediateRender: false }, 5.93);
        tl.fromTo("#s-tempo", { opacity: 0, y: 80 }, { opacity: 1, y: 0, duration: 0.22, ease: "expo.out" }, 5.93);
        tl.to("#ph-k", { scale: 1, y: 0, rotationY: -10, duration: 0.4, ease: "back.out(1.6)" }, 6.0);
        // the three takes pop, the mascot pushes them into the phone
        [["#tk1", 6.2, -10], ["#tk2", 6.32, 4], ["#tk3", 6.44, 12]].forEach(function (a) {
          tl.fromTo(a[0], { opacity: 0, y: 300, scale: 0.3, rotation: a[2] * 3 }, { opacity: 1, y: 0, scale: 1, rotation: a[2], duration: 0.3, ease: "back.out(2.2)" }, a[1]);
        });
        [["#tk1", 6.966, 330, -700], ["#tk2", 7.03, 220, -760], ["#tk3", 7.09, 110, -820]].forEach(function (a) {
          tl.to(a[0], { x: a[2], y: a[3], scale: 0.25, rotation: 0, opacity: 0, duration: 0.3, ease: "power3.in" }, a[1]);
        });
        tl.fromTo("#s-takes", { opacity: 0, y: 80 }, { opacity: 1, y: 0, duration: 0.2, ease: "expo.out" }, 7.2);
        tl.fromTo("#s-editor", { opacity: 0, y: 80 }, { opacity: 1, y: 0, duration: 0.2, ease: "expo.out" }, 7.483);
        // zoom on « Export my video », tap, white flash on the drop
        tl.to("#ph-k", { scale: 1.55, rotationY: 0, rotationX: 0, transformOrigin: "50% 88%", duration: 0.25, ease: "power3.out" }, 7.5);
        S("#ring", { left: 200, top: 990 }, 7.75);
        tl.fromTo("#ring", { opacity: 0.95, scale: 0.3 }, { opacity: 0, scale: 1.6, duration: 0.3, ease: "expo.out", immediateRender: false }, 7.75);
        tl.fromTo("#ph-k", { y: 0 }, { y: 14, duration: 0.06, yoyo: true, repeat: 1, immediateRender: false }, 7.75);
        S("#scB", { opacity: 0 }, 8.0);
        tl.fromTo("#flash", { opacity: 1 }, { opacity: 0, duration: 0.4, ease: "power2.out", immediateRender: false }, 8.0);
        // ---------- C 8 - 18: the snippet, full screen
        S("#proof", { opacity: 1 }, 8.0);
        tl.fromTo("#proof-k", { scale: 1.25 }, { scale: 1, duration: 0.45, ease: "expo.out" }, 8.0);
        // ---------- D 18 - 24: zoom out, the 30 edits arrive in 3D around it
        S("#proof", { opacity: 0 }, 18.0); S("#scD", { opacity: 1 }, 18.0); S("#mini", { opacity: 1 }, 18.0);
        tl.fromTo("#mini", { x: 0, y: 0, scale: 1, borderWidth: 0, borderRadius: 0 }, { x: 345, y: 900, scale: 0.112, borderWidth: 40, borderRadius: 140, duration: 0.5, ease: "power3.inOut" }, 18.0);
        S("#mini", { opacity: 0 }, 18.62); S("#t14", { opacity: 1 }, 18.5);
        tl.fromTo("#grid-k", { rotationX: 32, rotationZ: -10, z: -300, y: 60, scale: 0.8 }, { rotationX: 14, rotationZ: -4, z: 0, y: 0, scale: 0.8, duration: 1.6, ease: "power2.out" }, 18.0);
        tl.to("#grid-k", { rotationX: 6, rotationZ: 3, duration: 3.8, ease: "sine.inOut" }, 19.6);
        {{TILEJS}}
        S("#t14", { opacity: 1 }, 18.62);
        tl.to("#grid-k", { scale: 0.74, duration: 3.8, ease: "none" }, 19.9);
        tl.to("#grid-k", { z: -2200, rotationX: 60, opacity: 0, duration: 0.35, ease: "power3.in" }, 23.7);
        // ---------- E 24 - 28: stalak.app
        S("#scE", { opacity: 1 }, 24.0);
        tl.fromTo("#url", { opacity: 0, rotationX: -100, scale: 0.4, y: -200 }, { opacity: 1, rotationX: 0, scale: 1, y: 0, duration: 0.55, ease: "back.out(2)" }, 24.03);
        tl.fromTo("#sub", { opacity: 0, y: 40, scale: 0.8 }, { opacity: 1, y: 0, scale: 1, duration: 0.3, ease: "back.out(2)" }, 24.552);
        tl.to("#url", { rotation: 2.5, duration: 0.517, ease: "sine.inOut", yoyo: true, repeat: 6 }, 24.6);
        tl.to("#root", { opacity: 1, duration: 0.01 }, 27.9);
        {{BEATJS}}
        {{CAPJS}}
        {{MASCJS}}
        window.__timelines = window.__timelines || {}; window.__timelines["main"] = tl;
      })();
    </script>
  </body>
</html>
