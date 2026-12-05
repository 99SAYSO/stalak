<!doctype html>
<html lang="en" data-resolution="portrait">
  <head>
    <meta charset="UTF-8" /><meta name="viewport" content="width=1080, height=1920" />
    <title>Stalak — demo « I gotcha » (25.5 s, 9:16)</title>
    <script src="assets/vendor/gsap.min.js"></script>
    <link rel="stylesheet" href="assets/kit.css" />
    <style>
      html, body { margin: 0; width: 1080px; height: 1920px; overflow: hidden; background: #0a0d14; }
      #root { position: relative; width: 1080px; height: 1920px; overflow: hidden; background: #0a0d14; font-family: "Rubik", sans-serif; }
      .full { position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; object-fit: cover; }
      /* the Stalak sky (same gradient as the app) with snow */
      #sky { position: absolute; inset: 0; opacity: 0; background: linear-gradient(180deg, #0e3f8f 0%, #1a5fc4 38%, #3f8ee6 64%, #8fcaff 86%, #d6ecff 100%); }
      #snow { position: absolute; inset: 0; }
      #snow i { position: absolute; border-radius: 50%; background: #fff; }
      /* top shade so the words read on the footage */
      #shade { position: absolute; left: 0; top: 0; width: 1080px; height: 760px; background: linear-gradient(180deg, rgba(5, 10, 25, 0.62), rgba(5, 10, 25, 0)); }
      /* the hook video */
      #hook { position: absolute; inset: 0; }
      /* three takes as cards */
      .tk { position: absolute; top: 560px; width: 300px; height: 533px; border: 8px solid #0a0d14; border-radius: 34px; overflow: hidden; background: #0a0d14; box-shadow: 0 14px 0 #0a0d14; opacity: 0; }
      .tk video { position: absolute; left: 0; top: 0; width: 100%; height: 100%; object-fit: cover; }
      .tk b { position: absolute; left: 50%; top: 16px; transform: translateX(-50%); padding: 8px 18px 6px; border-radius: 18px; background: #f6faff; border: 5px solid #0a0d14;
        font: 400 34px/1 "Lilita One", sans-serif; color: #0a0d14; white-space: nowrap; }
      #tk1 { left: 50px; } #tk2 { left: 390px; } #tk3 { left: 730px; }
      /* the finished snippet */
      #snip { position: absolute; inset: 0; opacity: 0; transform-origin: 50% 45%; }
      #flash { position: absolute; inset: 0; background: #fff; opacity: 0; }
      /* the phone */
      #ph { left: 240px; top: 470px; opacity: 0; transform-origin: 50% 50%; }
      #ph .scr video { position: absolute; left: 0; top: 0; width: 560px; height: 1212px; object-fit: cover; }
      #ring { position: absolute; width: 220px; height: 220px; border-radius: 50%; border: 12px solid #ffd23f; opacity: 0; }
      /* end card */
      #end { position: absolute; inset: 0; opacity: 0; }
      #url { position: absolute; left: 70px; top: 560px; width: 850px; height: 300px; display: flex; align-items: center; justify-content: center;
        background: #f6faff; border: 10px solid #0a0d14; border-radius: 60px; box-shadow: 0 18px 0 #0a0d14; }
      #url span { font: 400 150px/1 "Lilita One", sans-serif; color: #1f6fd6; letter-spacing: 0.01em; -webkit-text-stroke: 0; }
      #url::before { content: ""; position: absolute; left: 30px; right: 30px; top: -34px; height: 70px; border-radius: 36px 36px 18px 18px;
        background: radial-gradient(circle at 10% 100%, #fff 32px, transparent 33px), radial-gradient(circle at 30% 100%, #fff 36px, transparent 37px), radial-gradient(circle at 52% 100%, #fff 30px, transparent 31px), radial-gradient(circle at 74% 100%, #fff 38px, transparent 39px), radial-gradient(circle at 92% 100%, #fff 30px, transparent 31px); }
      /* captions */
      .cap { position: absolute; left: 50px; width: 980px; top: 200px; text-align: center; opacity: 0; transform-origin: 50% 50%;
        font: 400 112px/1.0 "Lilita One", sans-serif; color: #ffffff; letter-spacing: 0.005em;
        -webkit-text-stroke: 14px #0a0d14; paint-order: stroke fill; text-shadow: 0 12px 0 #0a0d14; }
      .cap .w { display: inline-block; }
      .cap.big { top: 230px; font-size: 190px; }
      .cap.card { top: 160px; left: 40px; width: 1000px; padding: 40px 34px 46px; box-sizing: border-box; background: #f6faff; border: 10px solid #0a0d14; border-radius: 46px;
        box-shadow: 0 16px 0 #0a0d14; color: #0a0d14; -webkit-text-stroke: 0; text-shadow: none; font-size: 104px; }
      .cap.end { top: 230px; font-size: 112px; }
      /* mascot */
      #masc { position: absolute; left: 20px; top: 1120px; width: 560px; height: 560px; transform-origin: 0 0; }
      #masc-bob, #masc-in { position: absolute; inset: 0; transform-origin: 50% 100%; }
      .pose { position: absolute; inset: 0; opacity: 0; }
      .pose img { position: absolute; inset: 0; width: 100%; height: 100%; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{{D}}" data-width="1080" data-height="1920">
      <div id="sky"><div id="snow">{{SNOW}}</div></div>
      <div id="hook">
        <video id="v-hook" class="clip full" src="assets/media/take1.mp4" data-start="0" data-duration="5.1" data-media-start="1.191" data-track-index="1" muted playsinline></video>
        <video id="v-loop" class="clip full" src="assets/media/take1.mp4" data-start="25.0" data-duration="0.5" data-media-start="1.191" data-track-index="1" muted playsinline></video>
      </div>
      <div class="tk" id="tk1"><video id="v3" class="clip" src="assets/media/take1.mp4" data-start="4.95" data-duration="2.95" data-media-start="6.2" data-track-index="2" muted playsinline></video><b>TAKE 1</b></div>
      <div class="tk" id="tk2"><video id="v4" class="clip" src="assets/media/take2.mp4" data-start="4.95" data-duration="2.95" data-media-start="6.2" data-track-index="3" muted playsinline></video><b>TAKE 2</b></div>
      <div class="tk" id="tk3"><video id="v5" class="clip" src="assets/media/take3.mp4" data-start="4.95" data-duration="2.95" data-media-start="6.2" data-track-index="4" muted playsinline></video><b>TAKE 3</b></div>
      <div id="snip"><video id="v-snip" class="clip full" src="assets/media/export.mp4" data-start="7.85" data-duration="6.25" data-media-start="0" data-track-index="5" muted playsinline></video></div>
      <div class="phone" id="ph">
        <div class="body"></div><div class="bez"></div>
        <div class="scr">
          <video id="v7" class="clip" src="assets/media/app.mp4" data-start="13.9" data-duration="0.85" data-media-start="9.2" data-track-index="6" muted playsinline></video>
          <video id="v8" class="clip" src="assets/media/app.mp4" data-start="14.75" data-duration="0.7" data-media-start="12.3" data-track-index="7" muted playsinline></video>
          <video id="v9" class="clip" src="assets/media/app.mp4" data-start="15.45" data-duration="0.85" data-media-start="30.0" data-track-index="6" muted playsinline></video>
          <video id="v10" class="clip" src="assets/media/app.mp4" data-start="16.3" data-duration="1.5" data-media-start="41.0" data-track-index="7" muted playsinline></video>
          <video id="v11" class="clip" src="assets/media/app.mp4" data-start="17.8" data-duration="0.75" data-media-start="76.0" data-track-index="6" muted playsinline></video>
          <video id="v12" class="clip" src="assets/media/app.mp4" data-start="18.55" data-duration="1.75" data-media-start="78.4" data-track-index="7" muted playsinline></video>
        </div>
        <div class="isl"></div>
        <div class="glare"><div class="band"><i></i></div></div>
        <div id="ring"></div>
      </div>
      <div id="end"><div id="url"><span>stalak.app</span></div></div>
      <div id="shade"></div>
      <div id="flash"></div>
      {{CAPS}}
      <div id="masc"><div id="masc-bob"><div id="masc-in">{{POSES}}</div></div></div>
    </div>
    <script>
      (function () {
        var tl = gsap.timeline({ paused: true });
        var S = function (sel, v, t) { tl.set(sel, v, t); };
        // ---------- 0 - 4.95 : the raw take, the hook (the take keeps a slow push so it is never still)
        tl.fromTo("#hook", { scale: 1 }, { scale: 1.05, duration: 3.55, ease: "none" }, 0);
        // « I gotcha »: a punch on the footage
        tl.fromTo("#hook", { scale: 1.14 }, { scale: 1.06, duration: 0.3, ease: "power2.out", immediateRender: false }, 3.55);
        // ---------- 4.95 : the sky comes in, the three takes pop one by one, on the beat
        S("#sky", { opacity: 1 }, 4.95); S("#hook", { opacity: 0 }, 4.95); S("#shade", { opacity: 0 }, 4.95);
        tl.fromTo("#sky", { opacity: 0 }, { opacity: 1, duration: 0.2 }, 4.95);
        [["#tk1", 5.05, -8], ["#tk2", 5.57, 3], ["#tk3", 6.09, 8]].forEach(function (a) {
          tl.fromTo(a[0], { opacity: 0, y: 260, scale: 0.6, rotation: a[2] * 3 }, { opacity: 1, y: 0, scale: 1, rotation: a[2], duration: 0.45, ease: "back.out(1.7)" }, a[1]);
        });
        tl.to("#tk1, #tk2, #tk3", { y: -14, duration: 0.26, ease: "sine.inOut", yoyo: true, repeat: 3 }, 6.55);
        // ---------- 7.45 : they gather in the middle and become one
        tl.to("#tk1", { x: 340, rotation: 0, scale: 0.9, duration: 0.32, ease: "power3.in" }, 7.45);
        tl.to("#tk3", { x: -340, rotation: 0, scale: 0.9, duration: 0.32, ease: "power3.in" }, 7.45);
        tl.to("#tk2", { rotation: 0, scale: 1.25, duration: 0.32, ease: "power3.in" }, 7.45);
        S("#tk1, #tk2, #tk3", { opacity: 0 }, 7.85);
        tl.fromTo("#flash", { opacity: 1 }, { opacity: 0, duration: 0.35, ease: "power2.out", immediateRender: false }, 7.85);
        // ---------- 7.85 - 14.1 : the snippet Stalak made, full screen; a small shake on each of its cuts
        S("#snip", { opacity: 1 }, 7.85); S("#sky", { opacity: 0 }, 7.85);
        tl.fromTo("#snip", { scale: 1.25 }, { scale: 1, duration: 0.45, ease: "expo.out" }, 7.85);
        [9.82, 11.88, 12.92, 13.95].forEach(function (t) {
          tl.fromTo("#snip", { x: -18, y: 10, scale: 1.05 }, { x: 0, y: 0, scale: 1, duration: 0.22, ease: "power3.out", immediateRender: false }, t);
          tl.fromTo("#flash", { opacity: 0.28 }, { opacity: 0, duration: 0.12, immediateRender: false }, t);
        });
        // ---------- 13.9 : back to the sky, the phone flies in and shows how
        S("#sky", { opacity: 1 }, 13.9);
        tl.to("#snip", { opacity: 0, scale: 0.6, y: -200, duration: 0.2, ease: "power2.in" }, 13.9);
        tl.fromTo("#ph", { opacity: 0, y: 900, rotation: -12, scale: 0.8 }, { opacity: 1, y: 0, rotation: 0, scale: 1, duration: 0.5, ease: "back.out(1.4)" }, 13.9);
        tl.fromTo("#ph", { rotationY: -8, transformPerspective: 1600 }, { rotationY: 8, transformPerspective: 1600, duration: 6.3, ease: "sine.inOut" }, 13.9);
        // zoom on « Tempo detected: 116 BPM »
        tl.to("#ph", { scale: 1.45, transformOrigin: "50% 15%", duration: 0.3, ease: "power3.out" }, 14.78);
        tl.to("#ph", { scale: 1, duration: 0.3, ease: "power3.inOut" }, 15.35);
        // the takes, then the editor, a bump on each change of screen
        [15.45, 16.3, 17.8, 18.55].forEach(function (t) {
          tl.fromTo("#ph", { y: -26 }, { y: 0, duration: 0.3, ease: "back.out(2)", immediateRender: false }, t);
        });
        tl.fromTo("#ph .glare .band", { x: 0 }, { x: 1300, duration: 0.7, ease: "power2.inOut", immediateRender: false }, 16.35);
        // « Post »: zoom on « Post to TikTok » and a tap
        tl.to("#ph", { scale: 1.6, transformOrigin: "50% 69%", duration: 0.28, ease: "power3.out" }, 18.6);
        tl.set("#ring", { left: 190, top: 720 }, 18.6);
        tl.fromTo("#ring", { opacity: 0.95, scale: 0.3 }, { opacity: 0, scale: 1.6, duration: 0.45, ease: "expo.out", immediateRender: false }, 18.7);
        tl.to("#ph", { scale: 1, duration: 0.3, ease: "power3.inOut" }, 19.6);
        // ---------- 20.2 : end card, stalak.app
        tl.to("#ph", { opacity: 0, y: 700, rotation: 10, duration: 0.3, ease: "power2.in" }, 20.05);
        S("#end", { opacity: 1 }, 20.2);
        tl.fromTo("#url", { opacity: 0, scale: 0.4, rotation: -8 }, { opacity: 1, scale: 1, rotation: -2, duration: 0.5, ease: "back.out(2)" }, 20.4);
        tl.fromTo("#url span", { scale: 1.12 }, { scale: 1, duration: 0.25, ease: "power2.out", immediateRender: false }, 20.57);
        tl.to("#url", { rotation: 2, duration: 0.517, ease: "sine.inOut", yoyo: true, repeat: 7 }, 20.9);
        // ---------- 25.0 : back to the first image, the video loops
        S("#end, #sky", { opacity: 0 }, 25.0); S("#hook", { opacity: 1, scale: 1 }, 25.0); S("#shade", { opacity: 1 }, 25.0);
        tl.fromTo("#flash", { opacity: 0.6 }, { opacity: 0, duration: 0.2, immediateRender: false }, 25.0);
        // snow falls all the time
        tl.fromTo("#snow", { y: -120 }, { y: 120, duration: {{D}}, ease: "none" }, 0);
        // ---------- captions
        {{CAPJS}}
        // ---------- mascot
        {{MASCJS}}
        window.__timelines = window.__timelines || {};
        window.__timelines["main"] = tl;
      })();
    </script>
  </body>
</html>
