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
      #sky { position: absolute; inset: 0; background: linear-gradient(180deg, #0e3f8f 0%, #1a5fc4 38%, #3f8ee6 64%, #8fcaff 86%, #d6ecff 100%); }
      #snow { position: absolute; inset: 0; }
      #snow i { position: absolute; border-radius: 50%; background: #fff; }
      /* top shade so the words read on the footage */
      /* video cards: base 780 x 1386, shrunk by transforms */
      .tk { position: absolute; top: 600px; width: 780px; height: 1386px; border: 20px solid #0a0d14; border-radius: 80px; overflow: hidden; background: #0a0d14; box-shadow: 0 34px 0 #0a0d14; opacity: 0; transform-origin: 0 0; box-sizing: border-box; }
      .tk video { position: absolute; left: 0; top: 0; width: 100%; height: 100%; object-fit: cover; }
      .tk b { position: absolute; left: 50%; top: 40px; transform: translateX(-50%); padding: 20px 46px 16px; border-radius: 46px; background: #f6faff; border: 13px solid #0a0d14; font: 400 88px/1 "Lilita One", sans-serif; color: #0a0d14; white-space: nowrap; opacity: 0; }
      #tk1 { left: 50px; } #tk2 { left: 390px; } #tk3 { left: 730px; }
      #snip { position: absolute; left: 110px; top: 300px; width: 860px; height: 1529px; border: 20px solid #0a0d14; border-radius: 80px; overflow: hidden; background: #0a0d14; box-shadow: 0 30px 0 #0a0d14; opacity: 0; transform-origin: 50% 50%; box-sizing: border-box; }
      #snip video { position: absolute; left: 0; top: 0; width: 100%; height: 100%; object-fit: cover; transform: scale(1.27); transform-origin: 100% 100%; }
      #flash { position: absolute; inset: 0; background: #fff; opacity: 0; }
      /* the phone */
      #ph { left: 240px; top: 430px; opacity: 0; transform-origin: 50% 50%; }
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
      .cap.big { top: 240px; font-size: 168px; }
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
      <div class="tk" id="tk1"><video id="vt1" class="clip" src="assets/media/take1.mp4" data-start="0" data-duration="5.25" data-media-start="0" data-track-index="2" muted playsinline></video><video id="vt1b" class="clip" src="assets/media/take1.mp4" data-start="17.2" data-duration="0.4" data-media-start="0" data-track-index="2" muted playsinline></video><b>TAKE 1</b></div>
      <div class="tk" id="tk2"><video id="vt2" class="clip" src="assets/media/take2.mp4" data-start="3.1" data-duration="2.15" data-media-start="3.1" data-track-index="3" muted playsinline></video><b>TAKE 2</b></div>
      <div class="tk" id="tk3"><video id="vt3" class="clip" src="assets/media/take3.mp4" data-start="3.1" data-duration="2.15" data-media-start="3.1" data-track-index="4" muted playsinline></video><b>TAKE 3</b></div>
      <div id="snip"><video id="v-snip" class="clip" src="assets/media/export.mp4" data-start="5.2" data-duration="4.5" data-media-start="4.009" data-track-index="5" muted playsinline></video></div>
      <div class="phone" id="ph">
        <div class="body"></div><div class="bez"></div>
        <div class="scr">
          <video id="va1" class="clip" src="assets/media/app.mp4" data-start="9.4" data-duration="0.5" data-media-start="9.2" data-track-index="6" muted playsinline></video>
          <video id="va2" class="clip" src="assets/media/app.mp4" data-start="9.9" data-duration="0.36" data-media-start="12.3" data-track-index="7" muted playsinline></video>
          <video id="va3" class="clip" src="assets/media/app.mp4" data-start="10.26" data-duration="0.83" data-media-start="30.0" data-track-index="6" muted playsinline></video>
          <video id="va4" class="clip" src="assets/media/app.mp4" data-start="11.09" data-duration="1.31" data-media-start="41.0" data-track-index="7" muted playsinline></video>
          <video id="va5" class="clip" src="assets/media/app.mp4" data-start="12.4" data-duration="0.6" data-media-start="76.2" data-track-index="6" muted playsinline></video>
          <video id="va6" class="clip" src="assets/media/app.mp4" data-start="13.0" data-duration="1.3" data-media-start="78.4" data-track-index="7" muted playsinline></video>
        </div>
        <div class="isl"></div><div class="glare"><div class="band"><i></i></div></div><div id="ring"></div>
      </div>
      <div id="end"><div id="url"><span>stalak.app</span></div></div>
      <div id="flash"></div>
      {{CAPS}}
      <div id="masc"><div id="masc-bob"><div id="masc-in">{{POSES}}</div></div></div>
    </div>
    <script>
      (function () {
        var tl = gsap.timeline({ paused: true }), S = function (sel, v, t) { tl.set(sel, v, t); };
        var BIG = { x: 100, y: -270, scale: 1, rotation: -3, opacity: 1 }, K = 0.385;
        // 0 - 2.85 : the raw take in a big card that never stops moving (push, sway, punches on the words)
        S("#tk1", BIG, 0);
        tl.fromTo("#tk1", { scale: 1.12 }, { scale: 1, duration: 0.35, ease: "back.out(2)" }, 0);
        tl.to("#tk1", { rotation: 4, x: 60, duration: 0.7, ease: "sine.inOut" }, 0.35);
        tl.to("#tk1", { rotation: -4, x: 150, y: -300, duration: 0.7, ease: "sine.inOut" }, 1.05);
        tl.to("#tk1", { rotation: 2, x: 90, y: -250, duration: 0.6, ease: "sine.inOut" }, 1.75);
        [1.46, 2.05].forEach(function (t) { tl.fromTo("#tk1", { scale: 1.1 }, { scale: 1, duration: 0.22, ease: "power2.out", immediateRender: false }, t); });
        // 2.85 « I gotcha »: flash, the card shrinks into TAKE 1 while takes 2 and 3 pop
        tl.fromTo("#flash", { opacity: 0.7 }, { opacity: 0, duration: 0.18, immediateRender: false }, 2.85);
        tl.to("#tk1", { x: 0, y: 0, scale: K, rotation: -8, duration: 0.4, ease: "back.out(1.3)" }, 2.95);
        tl.to("#tk1 b", { opacity: 1, duration: 0.1 }, 3.2);
        [["#tk2", 3.3, 3], ["#tk3", 3.6, 8]].forEach(function (a) {
          S(a[0] + " b", { opacity: 1 }, 0);
          tl.fromTo(a[0], { opacity: 0, y: 500, scale: 0.15, rotation: a[2] * 4 }, { opacity: 1, y: 0, scale: K, rotation: a[2], duration: 0.34, ease: "back.out(2)" }, a[1]);
        });
        tl.to("#tk1, #tk2, #tk3", { y: -30, duration: 0.13, ease: "sine.inOut", yoyo: true, repeat: 5, stagger: 0.06 }, 4.0);
        // 4.9 : they crash together
        tl.to("#tk1", { x: 340, y: 0, rotation: 0, duration: 0.28, ease: "power3.in" }, 4.92);
        tl.to("#tk3", { x: -340, y: 0, rotation: 0, duration: 0.28, ease: "power3.in" }, 4.92);
        tl.to("#tk2", { y: 0, rotation: 0, scale: 0.5, x: -45, duration: 0.28, ease: "power3.in" }, 4.92);
        S("#tk1, #tk2, #tk3", { opacity: 0 }, 5.2);
        tl.fromTo("#flash", { opacity: 1 }, { opacity: 0, duration: 0.3, ease: "power2.out", immediateRender: false }, 5.2);
        // 5.2 - 9.5 : the snippet Stalak made, in a card that punches on every cut and sways
        S("#snip", { opacity: 1 }, 5.2);
        tl.fromTo("#snip", { scale: 0.4, rotation: -10 }, { scale: 1, rotation: 2, duration: 0.4, ease: "back.out(1.8)" }, 5.2);
        tl.to("#snip", { rotation: -3, duration: 0.95, ease: "sine.inOut", yoyo: true, repeat: 3 }, 5.6);
        [6.26, 7.29, 8.3, 9.36].forEach(function (t) {
          tl.fromTo("#snip", { scale: 1.12 }, { scale: 1, duration: 0.22, ease: "power3.out", immediateRender: false }, t);
          tl.fromTo("#flash", { opacity: 0.3 }, { opacity: 0, duration: 0.1, immediateRender: false }, t);
        });
        tl.to("#snip", { opacity: 0, scale: 0.3, x: -700, rotation: -30, duration: 0.25, ease: "power2.in" }, 9.45);
        // 9.4 : the phone flies in and shows how; it jumps side to side with the mascot
        tl.fromTo("#ph", { opacity: 0, x: 900, y: 200, rotation: 20, scale: 0.7 }, { opacity: 1, x: 110, y: 0, rotation: 3, scale: 1, duration: 0.4, ease: "back.out(1.5)" }, 9.4);
        tl.to("#ph", { scale: 1.5, transformOrigin: "50% 15%", duration: 0.22, ease: "power3.out" }, 9.9);
        tl.to("#ph", { scale: 1, x: -110, rotation: -3, duration: 0.3, ease: "back.out(1.6)" }, 10.26);
        tl.to("#ph", { x: 110, rotation: 3, duration: 0.3, ease: "back.out(1.6)" }, 11.09);
        tl.to("#ph", { scale: 1.12, transformOrigin: "50% 0%", duration: 0.5, ease: "power2.out" }, 11.5);
        tl.to("#ph", { scale: 1, x: -90, rotation: -3, duration: 0.3, ease: "back.out(1.6)" }, 12.4);
        tl.fromTo("#ph .glare .band", { x: 0 }, { x: 1300, duration: 0.5, ease: "power2.inOut", immediateRender: false }, 11.1);
        tl.to("#ph", { scale: 1.55, x: 0, rotation: 0, transformOrigin: "50% 69%", duration: 0.25, ease: "power3.out" }, 13.0);
        S("#ring", { left: 190, top: 720 }, 13.0);
        tl.fromTo("#ring", { opacity: 0.95, scale: 0.3 }, { opacity: 0, scale: 1.6, duration: 0.4, ease: "expo.out", immediateRender: false }, 13.2);
        tl.fromTo("#ph", { y: 0 }, { y: -24, duration: 0.1, yoyo: true, repeat: 1, immediateRender: false }, 13.5);
        tl.to("#ph", { opacity: 0, y: 900, rotation: 14, scale: 0.8, duration: 0.25, ease: "power2.in" }, 13.9);
        // 14.1 : stalak.app
        S("#end", { opacity: 1 }, 14.1);
        tl.fromTo("#url", { opacity: 0, scale: 0.3, rotation: -12 }, { opacity: 1, scale: 1, rotation: -2, duration: 0.4, ease: "back.out(2.2)" }, 14.15);
        tl.to("#url", { rotation: 3, scale: 1.05, duration: 0.26, ease: "sine.inOut", yoyo: true, repeat: 9 }, 14.6);
        // 17.2 : the first image again, the video loops
        S("#end", { opacity: 0 }, 17.2); S("#tk1 b", { opacity: 0 }, 17.2); S("#tk1", BIG, 17.2); S("#tk1", { scale: 1.0 }, 17.2);
        tl.fromTo("#flash", { opacity: 0.6 }, { opacity: 0, duration: 0.15, immediateRender: false }, 17.2);
        tl.fromTo("#snow", { y: -260 }, { y: 260, duration: {{D}}, ease: "none" }, 0);
        {{CAPJS}}
        {{MASCJS}}
        window.__timelines = window.__timelines || {}; window.__timelines["main"] = tl;
      })();
    </script>
  </body>
</html>
