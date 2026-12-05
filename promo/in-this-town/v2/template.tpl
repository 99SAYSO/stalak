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
      #fanS { opacity: 0; perspective: 1500px; } #fan { position: absolute; left: 0; top: 0; width: 1080px; height: 900px; transform-style: preserve-3d; }
      .fc { position: absolute; left: 440px; top: 330px; width: 200px; height: 356px; border: 8px solid #0a0d14; border-radius: 26px; overflow: hidden; background: #0a0d14; transform-origin: 50% 190%; opacity: 0; }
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
      <div class="L" id="p3">{{P3}}</div>
      <div class="L" id="appS"><div id="ph-k"><div class="phone" id="ph"><div class="body"></div><div class="bez"></div>
        <div class="scr"><img class="scrimg" id="s-song" src="assets/scr/song.jpg" alt=""><img class="scrimg" id="s-tempo" src="assets/scr/tempo.jpg" alt=""><img class="scrimg" id="s-takes" src="assets/scr/takes.jpg" alt=""></div>
        <div class="isl"></div></div></div>
      </div>
      <div class="L" id="cmp">
        <div class="lab" id="labL">RAW TAKE</div><div class="lab" id="labR">STALAK EDIT</div>
        <div class="card" id="cardL"><video id="dL" class="clip" src="assets/media/take1.mp4" data-start="@boom@" data-duration="{{CD}}" data-media-start="15.089" data-track-index="9" muted playsinline></video></div>
        <div class="card" id="cardR"><video id="dR" class="clip" src="assets/media/snip.mp4" data-start="@boom@" data-duration="{{CD}}" data-media-start="15.163" data-track-index="10" muted playsinline></video></div>
        <div class="sub" id="subL">1 angle, no cuts</div><div class="sub" id="subR">Cut on every beat</div>
      </div>
      <div class="L" id="fanS"><div id="fan">{{FAN}}</div><div id="b30">30</div></div>
      <div class="snow" id="snowN">{{SNOWN}}</div>
      <div id="masc"><div id="mglow"></div><div id="masc-in">{{POSES}}</div></div>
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
        // ---- 0 - 4 s: the town (unchanged)
        tl.fromTo("#sky", { scale: 1 }, { scale: 1.05, duration: @every@, ease: "none" }, 0);
        tl.fromTo("#street", { scale: 1, x: 0, y: 0 }, { scale: 1.28, duration: @every@, ease: "none" }, 0);
        cut(@every@);
        tl.fromTo("#street", { scale: 2.0, x: 330, y: -150 }, { scale: 2.35, x: -260, y: -190, duration: @exc@ - @every@, ease: "none", immediateRender: false }, @every@);
        tl.fromTo("#sky", { scale: 1.12 }, { scale: 1.16, duration: 1.8, ease: "none", immediateRender: false }, @every@);
        cut(@exc@);
        S("#heroS", { opacity: 1 }, @exc@); S("#raps", { opacity: 0 }, @exc@);
        tl.fromTo("#street", { scale: 1.5, x: 0, y: 0 }, { scale: 1.7, duration: 1.2, ease: "none", immediateRender: false }, @exc@);
        tl.fromTo("#hero", { scale: 0.86, transformOrigin: "50% 100%" }, { scale: 1.06, duration: 1.1, ease: OUT }, @exc@);
        tl.fromTo("#glow", { scale: 0.85, opacity: 0.7 }, { scale: 1.12, opacity: 1, duration: 0.26, ease: IO, yoyo: true, repeat: 3 }, @exc@);
        tl.fromTo("#tc1", { x: -260, rotation: -20 }, { x: 0, rotation: -8, duration: 0.4, ease: OUT }, @exc@);
        tl.fromTo("#tc2", { x: 260, rotation: 20 }, { x: 0, rotation: 8, duration: 0.4, ease: OUT }, @exc@ + 0.1);
        tl.fromTo("#tc3", { y: -400 }, { y: 0, duration: 0.4, ease: OUT }, @exc@ + 0.2);
        tl.to("#tc1, #tc2, #tc3", { scale: 1.08, duration: 0.3, ease: IO, yoyo: true, repeat: 1 }, @exc@ + 0.6);
        // ---- 4.0: the mascot takes over; the city stays behind, dimmed, the camera keeps moving and cuts
        tl.fromTo("#flash", { opacity: 0.85 }, { opacity: 0, duration: 0.22, immediateRender: false }, 4.0); tl.fromTo("#sky", { scale: 1.45 }, { scale: 1.16, duration: 0.5, ease: OUT, immediateRender: false }, 4.0); S("#heroS", { opacity: 0 }, 4.0); S("#raps", { opacity: 1 }, 4.0);
        tl.to("#dim", { backgroundColor: "rgba(3,12,45,.4)", duration: 0.2 }, 4.0);
        var CAM = [[1.25, 0, 0, 1.45, -80, 0], [1.9, 300, -160, 2.1, 220, -160], [1.3, -120, 0, 1.5, -40, 0], [2.1, -300, -200, 2.3, -380, -200], [1.2, 0, 0, 1.4, 60, 0], [1.8, 260, -120, 2.0, 180, -120], [1.4, -100, 0, 1.6, -180, 0]];
        var CT = [{{CUTS}}];
        // a different angle on each shot: low angle, dutch tilt, from the side; the 3D objects are seen from another point too
        var ANG = [[0, 0, 0], [-5, 0, 0], [0, -16, 0], [4, 0, 20], [0, 12, 0], [-4, 0, -20], [6, -10, 0], [0, 0, 14]];
        var PO = ["540px 500px", "140px 300px", "940px 320px", "540px 980px", "260px 820px", "820px 760px"];
        S("#street", { transformPerspective: 1500 }, 0);
        S("#amb", { opacity: 1 }, 4.0); S("#mglow", { opacity: 1 }, 4.0); S("#amb, #mglow", { opacity: 0 }, {{D}} - 0.1);
        tl.fromTo("#am1", { x: 0, y: 0 }, { x: 420, y: 500, duration: 5.5, ease: IO, yoyo: true, repeat: 6 }, 4.0);
        tl.fromTo("#am2", { x: 0, y: 0 }, { x: -520, y: -420, duration: 4.3, ease: IO, yoyo: true, repeat: 8 }, 4.0);
        tl.fromTo("#am3", { x: 0, scale: 1 }, { x: -380, scale: 1.3, duration: 3.6, ease: IO, yoyo: true, repeat: 10 }, 4.0);
        tl.fromTo("#shafts", { rotation: -7 }, { rotation: 7, duration: 6, ease: IO, yoyo: true, repeat: 6 }, 4.0);
        tl.fromTo("#mglow", { scale: 0.92 }, { scale: 1.1, duration: 0.2586, ease: IO, yoyo: true, repeat: Math.floor(({{D}} - 4.2) / 0.2586) }, 4.02);
        CT.forEach(function (t, i) {
          var c = CAM[i % CAM.length], d = (CT[i + 1] || {{D}} - 0.1) - t;
          tl.fromTo("#street", { scale: c[0], x: c[1], y: c[2] }, { scale: c[3], x: c[4], y: c[5], duration: d, ease: "none", immediateRender: false }, t);
          var a = ANG[i % ANG.length], k = (a[0] || a[1] || a[2]) ? 1.22 : 1;
          S("#street", { rotation: a[0], rotationX: a[1], rotationY: a[2] }, t); S("#sky", { rotation: a[0] * 0.6 }, t); S("#p3", { perspectiveOrigin: PO[i % PO.length] }, t);
          if (k > 1) tl.fromTo("#street", { scale: c[0] * k }, { scale: c[3] * k, duration: d, ease: "none", immediateRender: false }, t);
          if (i) cut(t);
        });
        // ---- « If your song drops Friday, don't post anything before you watch this. »
        inn("#cal", @if@, { y: -700, rotationY: 200, rotationX: 0 }, { rotationY: -22 }, 0.5);
        tl.to("#cal", { rotationX: -90, duration: 0.45, ease: "back.out(1.4)" }, @friday@ - 0.12);
        tl.to("#cal", { x: -235, scale: 0.72, rotationY: 24, duration: 0.3, ease: OUT }, @dont@ - 0.2);
        inn("#slab", @dont@ - 0.2, { x: 700, rotationY: -80 }, { rotationY: -24 }, 0.4);
        inn("#xs", @dont@ + 0.02, { scale: 1.9, z: 150, rotationZ: -40 }, { rotationZ: -10 }, 0.22, "power3.in");
        tl.to("#slab", { rotationY: -10, duration: 1.1, ease: IO }, @dont@ + 0.3);
        out("#slab", @watch@ - 0.32, { x: -470 }); out("#xs", @watch@ - 0.32, { x: -470 });
        flip("#cal", "#play", @watch@ - 0.05, { rotationY: 20 });
        tl.to("#play", { rotationY: -20, duration: 0.5, ease: IO }, @watch@ + 0.5);
        tl.to("#play", { y: 190, scaleX: 0.02, scaleY: 0.5, duration: 0.16, ease: "power2.in" }, @mix@ - 0.2); S("#play", { opacity: 0 }, @mix@ - 0.04);
        // ---- « You paid for the mix, the master, the cover… and your video caps at 300 views. »
        S("#tow", { opacity: 1 }, @paid@); sway("#tow", @mix@ - 0.04, 3.6, -22, 26);
        tl.fromTo("#tow", { rotationX: -12 }, { rotationX: -6, duration: 3, ease: IO }, @paid@);
        S("#b1", { opacity: 1 }, @mix@ - 0.04); tl.fromTo("#b1", { scaleX: 0.02, scaleY: 0.6 }, { scaleX: 1, scaleY: 1, duration: 0.34, ease: "back.out(2)" }, @mix@ - 0.04);
        // each new block grows out of the one below
        [["#b2", @master@], ["#b3", @cover@]].forEach(function (b) {
          S(b[0], { opacity: 1 }, b[1] - 0.2);
          tl.fromTo(b[0], { y: 162, scaleY: 0.3 }, { y: 0, scaleY: 1, duration: 0.3, ease: "back.out(1.8)" }, b[1] - 0.2);
          tl.fromTo("#tow", { scaleY: 0.9 }, { scaleY: 1, duration: 0.22, ease: OUT, immediateRender: false }, b[1]);
        });
        tl.to("#tow", { x: -262, scale: 0.52, duration: 0.3, ease: OUT }, @and@ - 0.05);
        inn("#odo", @video@ - 0.1, { x: 700, rotationY: -70 }, { rotationY: -16 }, 0.4);
        tl.to("#od1", { y: -840, duration: 0.55, ease: "power3.out" }, @caps@);
        tl.to("#od2", { y: -980, duration: 0.75, ease: "power3.out" }, @caps@);
        tl.to("#od3", { y: -1120, duration: 0.95, ease: "power3.out" }, @caps@);
        tl.fromTo("#odo", { scale: 1.12 }, { scale: 1, duration: 0.25, ease: OUT, immediateRender: false }, @views@);
        tl.to("#odo", { rotationY: 12, duration: 1.2, ease: IO }, @v300@);
        out("#tow", @its@ - 0.34, { scale: 0.01, x: 205 });
        // ---- « It's not your song. »
        flip("#odo", "#note", @its@, { rotationY: -18 }, { x: -205 });
        inn("#okb", @song2@, { scale: 1.8, z: 100 }, {}, 0.2, "power3.in");
        tl.to("#note", { rotationY: 18, duration: 0.8, ease: IO }, @song2@);
        out("#okb", @tiktok@ - 0.3, { x: -150, y: -150 });
        // ---- « TikTok says people watching to the end is a strong signal. »
        flip("#note", "#railg", @tiktok@, { rotationX: 16 });
        sway("#railg", @tiktok@, 2.7, -20, 18);
        tl.fromTo("#fillw", { scaleX: 0.05 }, { scaleX: 1, duration: @end@ - @tiktok@ + 0.25, ease: "power1.inOut" }, @tiktok@ + 0.15);
        tl.fromTo("#fillw", { scaleY: 1.25 }, { scaleY: 1, duration: 0.25, ease: OUT, immediateRender: false }, @end@ + 0.4);
        inn("#sig", @strong@, { rotationX: 100, y: 60 }, { rotationX: 8 }, 0.35, "back.out(1.6)");
        out("#sig", @one@ - 0.3, { y: -220 });
        // ---- « One take that doesn't move? They swipe. »
        flip("#railg", "#still", @one@, { rotationY: 16 });
        tl.to("#still", { rotationY: -14, duration: 1.2, ease: IO }, @one@ + 0.35);
        inn("#thumb", @swipe@ - 0.3, { y: 320 }, {}, 0.22, OUT);
        tl.to("#still, #thumb", { y: -1250, rotationX: 55, duration: 0.32, ease: "power3.in" }, @swipe@); S("#still, #thumb", { opacity: 0 }, @swipe@ + 0.32);
        // ---- « You played one card. »
        inn("#onec", @you4@ + 0.1, { y: -750, rotationY: 540, rotationX: 50 }, { rotationY: -14, rotationZ: -4 }, 0.7, OUT);
        tl.to("#onec", { rotationY: 14, duration: 0.8, ease: IO }, @card@);
        tl.to("#onec", { scaleX: 0.02, scaleY: 0.85, duration: 0.16, ease: "power2.in" }, @drop@ - 0.21); S("#onec", { opacity: 0 }, @drop@ - 0.05);
        // ---- « Drop your song on Stalak, pick the drop, film two takes… »
        S("#appS", { opacity: 1 }, @drop@ - 0.05); S("#s-song", { opacity: 1 }, 0);
        tl.fromTo("#ph-k", { y: 0, scaleX: 0.01, scaleY: 0.42, rotationY: 0, rotationX: 0 }, { scaleX: 0.5, scaleY: 0.5, rotationY: -16, rotationX: 6, duration: 0.36, ease: "back.out(2)" }, @drop@ - 0.05);
        tl.to("#ph-k", { rotationY: 16, rotationX: 2, duration: 2.6, ease: IO }, @drop@ + 0.4);
        tl.fromTo("#s-tempo", { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.2, ease: OUT }, @pick@);
        tl.fromTo("#s-takes", { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.2, ease: OUT }, @film@);
        tl.to("#ph-k", { scale: 0.05, y: 200, duration: 0.16, ease: "power2.in" }, @boom@ - 0.16); S("#appS", { opacity: 0 }, @boom@);
        // ---- « Boom. A snippet that moves on every beat. »: the comparison, raw take / Stalak edit, both whole
        tl.fromTo("#flash", { opacity: 0.55 }, { opacity: 0, duration: 0.2, immediateRender: false }, @boom@);
        S("#cmp", { opacity: 1 }, @boom@); tl.to("#dim", { backgroundColor: "rgba(3,12,45,.8)", duration: 0.3 }, @boom@);
        tl.fromTo("#cardL", { opacity: 0, x: -300, rotationY: 35, transformPerspective: 1600 }, { opacity: 1, x: 0, rotationY: 8, duration: 0.5, ease: SNAP }, @boom@);
        tl.fromTo("#cardR", { opacity: 0, x: 300, rotationY: -35, transformPerspective: 1600 }, { opacity: 1, x: 0, rotationY: -8, duration: 0.5, ease: SNAP }, @boom@);
        tl.fromTo("#labL, #subL", { opacity: 0, y: -30 }, { opacity: 1, y: 0, duration: 0.3, ease: OUT }, @boom@ + 0.35);
        tl.fromTo("#labR, #subR", { opacity: 0, y: -30 }, { opacity: 1, y: 0, duration: 0.3, ease: OUT }, @boom@ + 0.6);
        tl.to("#cardL", { rotationY: 3, duration: 4, ease: IO }, @boom@ + 0.5);
        tl.to("#cardR", { rotationY: -3, duration: 4, ease: IO }, @boom@ + 0.5);
        [{{BEATS}}].forEach(function (t) { tl.fromTo("#cardR", { scale: 1.035 }, { scale: 1, duration: 0.22, ease: OUT, immediateRender: false }, t); });
        var CE = {{CE}};
        tl.to("#cardL", { x: -620, rotationY: 40, duration: 0.25, ease: "power2.in" }, CE - 0.25);
        tl.to("#cardR", { x: 620, rotationY: -40, duration: 0.25, ease: "power2.in" }, CE - 0.25);
        tl.to(".lab, .sub", { opacity: 0, duration: 0.15 }, CE - 0.25); S("#cmp", { opacity: 0 }, CE);
        tl.to("#dim", { backgroundColor: "rgba(3,12,45,.4)", duration: 0.3 }, CE - 0.1);
        // ---- « Lyrics, filters, pace, done in minutes. »
        [["#t1", @lyrics@], ["#t2", @filters@], ["#t3", @pace@]].forEach(function (b, i) {
          inn(b[0], b[1] - 0.08, { y: -600, rotationX: 200, rotationY: 30 }, { rotationY: (i - 1) * -14, rotationX: -8 }, 0.4);
          tl.to(b[0], { rotationX: -98, duration: 0.4, ease: "back.out(1.5)" }, @done@ + i * 0.09);
        });
        tl.to("#t1", { x: 285, duration: 0.14, ease: "power2.in" }, @too@ - 0.3); tl.to("#t3", { x: -285, duration: 0.14, ease: "power2.in" }, @too@ - 0.3); S("#t1, #t3", { opacity: 0 }, @too@ - 0.16);
        // ---- « Too lazy to post every day? Get 30 unique videos for the month. »
        flip("#t2", "#grid", @too@, { rotationX: 22 });
        sway("#grid", @too@, 3.3, -16, 14);
        tl.to(".g", { rotationY: 180, duration: 0.5, ease: "back.out(1.3)", stagger: { each: 0.03, grid: [5, 6], from: "start", axis: null } }, @get@);
        tl.fromTo("#b30", { opacity: 0, scale: 1.8 }, { opacity: 1, scale: 1, duration: 0.25, ease: OUT }, @n30@);
        // ---- « Now you got a whole hand. »
        tl.to("#grid", { scaleX: 0.02, scaleY: 0.8, duration: 0.16, ease: "power2.in" }, @now@ - 0.21); S("#grid", { opacity: 0 }, @now@ - 0.05);
        tl.fromTo("#fan", { scaleX: 0.02 }, { scaleX: 1, duration: 0.36, ease: "back.out(2)" }, @now@ - 0.05);
        tl.to("#b30", { opacity: 0, duration: 0.12 }, @now@ - 0.15);
        S("#fanS", { opacity: 1 }, @now@ - 0.05);
        tl.fromTo("#fan", { rotationX: 40 }, { rotationX: 14, duration: 0.6, ease: OUT }, @now@ - 0.05);
        tl.fromTo("#fan", { rotationY: -14 }, { rotationY: 12, duration: 1.4, ease: IO }, @now@ - 0.05);
        for (var i = 0; i < 9; i++) {
          S("#f" + i, { opacity: 1 }, @now@ - 0.05);
          tl.to("#f" + i, { rotation: (i - 4) * 11, duration: 0.5, ease: OUT }, @now@ + 0.2 + i * 0.02);
        }
        tl.fromTo(".fc", { scale: 1.07 }, { scale: 1, duration: 0.3, ease: OUT, immediateRender: false }, @hand@);
        tl.to("#fan", { scaleX: 0.02, duration: 0.16, ease: "power2.in" }, @stalak2@ - 0.26); S("#fanS", { opacity: 0 }, @stalak2@ - 0.1);
        // ---- « Stalak dot app »: the logo and the address
        S("#logo", { opacity: 1 }, @stalak2@ - 0.1); tl.fromTo("#logo", { scaleX: 0.02, scaleY: 0.8, rotationY: 360 }, { scaleX: 1, scaleY: 1, rotationY: -16, duration: 0.6, ease: OUT }, @stalak2@ - 0.1);
        inn("#plate", @app@ - 0.12, { rotationX: 110, y: 80 }, { rotationX: 6 }, 0.4, "back.out(1.5)");
        tl.to("#logo", { rotationY: 16, duration: 1.4, ease: IO }, @stalak2@ + 0.7);
        tl.fromTo("#plate", { rotationY: -10 }, { rotationY: 10, duration: 2.2, ease: IO, immediateRender: false }, @app@ + 0.3);
        tl.fromTo("#logo", { scale: 1.08 }, { scale: 1, duration: 0.25, ease: OUT, immediateRender: false }, @thats@);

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
        var E = {{D}} - 0.1;
        S("#logo, #plate", { opacity: 0 }, E);
        S("#dim", { backgroundColor: "rgba(3,12,45,0)" }, E); S("#street", { scale: 1, x: 0, y: 0, rotation: 0, rotationX: 0, rotationY: 0 }, E); S("#sky", { rotation: 0 }, E); S("#sky", { scale: 1 }, E); S(".tag", { y: 0 }, E);
        {{WORDJS}}
        {{MASCJS}}
        window.__timelines = window.__timelines || {}; window.__timelines["main"] = tl;
      })();
    </script>
  </body>
</html>
