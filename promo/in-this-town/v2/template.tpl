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
      <div id="masc"><div id="masc-in">{{POSES}}</div></div>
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
        tl.to("#dim", { backgroundColor: "rgba(3,12,45,.58)", duration: 0.2 }, 4.0);
        var CAM = [[1.25, 0, 0, 1.45, -80, 0], [1.9, 300, -160, 2.1, 220, -160], [1.3, -120, 0, 1.5, -40, 0], [2.1, -300, -200, 2.3, -380, -200], [1.2, 0, 0, 1.4, 60, 0], [1.8, 260, -120, 2.0, 180, -120], [1.4, -100, 0, 1.6, -180, 0]];
        var CT = [{{CUTS}}];
        CT.forEach(function (t, i) {
          var c = CAM[i % CAM.length], d = (CT[i + 1] || {{D}} - 0.1) - t;
          tl.fromTo("#street", { scale: c[0], x: c[1], y: c[2] }, { scale: c[3], x: c[4], y: c[5], duration: d, ease: "none", immediateRender: false }, t);
          if (i) cut(t);
        });
        // ---- « If your song drops Friday, don't post anything before you watch this. »
        inn("#cal", @if@, { y: -700, rotationY: 200, rotationX: 0 }, { rotationY: -22 }, 0.5);
        tl.to("#cal", { rotationX: -90, duration: 0.45, ease: "back.out(1.4)" }, @friday@ - 0.12);
        tl.to("#cal", { x: -235, scale: 0.72, rotationY: 24, duration: 0.3, ease: OUT }, @dont@ - 0.2);
        inn("#slab", @dont@ - 0.2, { x: 700, rotationY: -80 }, { rotationY: -24 }, 0.4);
        inn("#xs", @dont@ + 0.02, { scale: 1.9, z: 150, rotationZ: -40 }, { rotationZ: -10 }, 0.22, "power3.in");
        tl.to("#slab", { rotationY: -10, duration: 1.1, ease: IO }, @dont@ + 0.3);
        out("#cal", @watch@ - 0.2); out("#slab", @watch@ - 0.2); out("#xs", @watch@ - 0.2);
        inn("#play", @watch@ - 0.1, { scale: 0.2, rotationY: -400 }, { rotationY: 20 }, 0.6, OUT);
        tl.to("#play", { rotationY: -20, duration: 0.5, ease: IO }, @watch@ + 0.5);
        out("#play", @paid@ - 0.22);
        // ---- « You paid for the mix, the master, the cover… and your video caps at 300 views. »
        S("#tow", { opacity: 1 }, @paid@); sway("#tow", @paid@, 4.4, -28, 26);
        tl.fromTo("#tow", { rotationX: -12 }, { rotationX: -6, duration: 3, ease: IO }, @paid@);
        [["#b1", @mix@], ["#b2", @master@], ["#b3", @cover@]].forEach(function (b) {
          S(b[0], { opacity: 1 }, b[1] - 0.26);
          tl.fromTo(b[0], { y: -950, rotationZ: 14 }, { y: 0, rotationZ: 0, duration: 0.26, ease: "power2.in" }, b[1] - 0.26);
          tl.fromTo("#tow", { scaleY: 0.9 }, { scaleY: 1, duration: 0.22, ease: OUT, immediateRender: false }, b[1]);
        });
        tl.to("#tow", { x: -262, scale: 0.52, duration: 0.3, ease: OUT }, @and@ - 0.05);
        inn("#odo", @video@ - 0.1, { x: 700, rotationY: -70 }, { rotationY: -16 }, 0.4);
        tl.to("#od1", { y: -840, duration: 0.55, ease: "power3.out" }, @caps@);
        tl.to("#od2", { y: -980, duration: 0.75, ease: "power3.out" }, @caps@);
        tl.to("#od3", { y: -1120, duration: 0.95, ease: "power3.out" }, @caps@);
        tl.fromTo("#odo", { scale: 1.12 }, { scale: 1, duration: 0.25, ease: OUT, immediateRender: false }, @views@);
        tl.to("#odo", { rotationY: 12, duration: 1.2, ease: IO }, @v300@);
        out("#tow", @its@ - 0.2, { scale: 0.01 }); out("#odo", @its@ - 0.2);
        // ---- « It's not your song. »
        inn("#note", @its@, { y: -650, rotationY: -360 }, { rotationY: -18 }, 0.6, OUT);
        inn("#okb", @song2@, { scale: 1.8, z: 100 }, {}, 0.2, "power3.in");
        tl.to("#note", { rotationY: 18, duration: 0.8, ease: IO }, @song2@);
        out("#note", @tiktok@ - 0.2); out("#okb", @tiktok@ - 0.2);
        // ---- « TikTok says people watching to the end is a strong signal. »
        inn("#railg", @tiktok@, { y: -500, rotationX: 80 }, { rotationX: 16 }, 0.4);
        sway("#railg", @tiktok@, 2.7, -20, 18);
        tl.fromTo("#fillw", { scaleX: 0.05 }, { scaleX: 1, duration: @end@ - @tiktok@ + 0.25, ease: "power1.inOut" }, @tiktok@ + 0.15);
        tl.fromTo("#fillw", { scaleY: 1.25 }, { scaleY: 1, duration: 0.25, ease: OUT, immediateRender: false }, @end@ + 0.4);
        inn("#sig", @strong@, { rotationX: 100, y: 60 }, { rotationX: 8 }, 0.35, "back.out(1.6)");
        out("#railg", @one@ - 0.2); out("#sig", @one@ - 0.2);
        // ---- « One take that doesn't move? They swipe. »
        inn("#still", @one@, { y: 500, rotationY: 60 }, { rotationY: 16 }, 0.4);
        tl.to("#still", { rotationY: -14, duration: 1.2, ease: IO }, @one@ + 0.35);
        inn("#thumb", @swipe@ - 0.3, { y: 320 }, {}, 0.22, OUT);
        tl.to("#still, #thumb", { y: -1250, rotationX: 55, duration: 0.32, ease: "power3.in" }, @swipe@); S("#still, #thumb", { opacity: 0 }, @swipe@ + 0.32);
        // ---- « You played one card. »
        inn("#onec", @you4@ + 0.1, { y: -750, rotationY: 540, rotationX: 50 }, { rotationY: -14, rotationZ: -4 }, 0.7, OUT);
        tl.to("#onec", { rotationY: 14, duration: 0.8, ease: IO }, @card@);
        out("#onec", @drop@ - 0.22);
        // ---- « Drop your song on Stalak, pick the drop, film two takes… »
        S("#appS", { opacity: 1 }, @drop@ - 0.05); S("#s-song", { opacity: 1 }, 0);
        tl.fromTo("#ph-k", { y: -1100, scale: 0.5, rotationY: -50, rotationX: 20 }, { y: 0, scale: 0.5, rotationY: -16, rotationX: 6, duration: 0.45, ease: SNAP }, @drop@ - 0.05);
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
        tl.to("#dim", { backgroundColor: "rgba(3,12,45,.58)", duration: 0.3 }, CE - 0.1);
        // ---- « Lyrics, filters, pace, done in minutes. »
        [["#t1", @lyrics@], ["#t2", @filters@], ["#t3", @pace@]].forEach(function (b, i) {
          inn(b[0], b[1] - 0.08, { y: -600, rotationX: 200, rotationY: 30 }, { rotationY: (i - 1) * -14, rotationX: -8 }, 0.4);
          tl.to(b[0], { rotationX: -98, duration: 0.4, ease: "back.out(1.5)" }, @done@ + i * 0.09);
        });
        out("#t1, #t2, #t3", @too@ - 0.2);
        // ---- « Too lazy to post every day? Get 30 unique videos for the month. »
        inn("#grid", @too@, { rotationX: 70, y: -300, scale: 0.7 }, { rotationX: 22 }, 0.45);
        sway("#grid", @too@, 3.3, -16, 14);
        tl.fromTo(".g", { z: 500, scale: 0.01 }, { z: 0, scale: 1, duration: 0.3, ease: OUT, stagger: { each: 0.018, from: "start" } }, @too@);
        tl.to(".g", { rotationY: 180, duration: 0.5, ease: "back.out(1.3)", stagger: { each: 0.03, grid: [5, 6], from: "start", axis: null } }, @get@);
        tl.fromTo("#b30", { opacity: 0, scale: 1.8 }, { opacity: 1, scale: 1, duration: 0.25, ease: OUT }, @n30@);
        // ---- « Now you got a whole hand. »
        tl.to("#grid", { scale: 0.01, y: 100, duration: 0.2, ease: "power2.in" }, @now@ - 0.22); S("#grid", { opacity: 0 }, @now@ - 0.02);
        tl.to("#b30", { opacity: 0, duration: 0.12 }, @now@ - 0.15);
        S("#fanS", { opacity: 1 }, @now@ - 0.05);
        tl.fromTo("#fan", { rotationX: 40 }, { rotationX: 14, duration: 0.6, ease: OUT }, @now@ - 0.05);
        tl.fromTo("#fan", { rotationY: -14 }, { rotationY: 12, duration: 1.4, ease: IO }, @now@ - 0.05);
        for (var i = 0; i < 9; i++) {
          tl.fromTo("#f" + i, { opacity: 0, rotation: 0, y: 500 }, { opacity: 1, rotation: 0, y: 0, duration: 0.25, ease: OUT }, @now@ - 0.05 + i * 0.015);
          tl.to("#f" + i, { rotation: (i - 4) * 11, duration: 0.5, ease: OUT }, @now@ + 0.2 + i * 0.02);
        }
        tl.fromTo(".fc", { scale: 1.07 }, { scale: 1, duration: 0.3, ease: OUT, immediateRender: false }, @hand@);
        tl.to("#fanS", { opacity: 0, duration: 0.15 }, @stalak2@ - 0.2);
        // ---- « Stalak dot app »: the logo and the address
        inn("#logo", @stalak2@ - 0.1, { y: -700, rotationY: 720, scale: 0.6 }, { rotationY: -16 }, 0.7, OUT);
        inn("#plate", @app@ - 0.12, { rotationX: 110, y: 80 }, { rotationX: 6 }, 0.4, "back.out(1.5)");
        tl.to("#logo", { rotationY: 16, duration: 1.4, ease: IO }, @stalak2@ + 0.7);
        tl.fromTo("#plate", { rotationY: -10 }, { rotationY: 10, duration: 2.2, ease: IO, immediateRender: false }, @app@ + 0.3);
        tl.fromTo("#logo", { scale: 1.08 }, { scale: 1, duration: 0.25, ease: OUT, immediateRender: false }, @thats@);
        var E = {{D}} - 0.1;
        S("#logo, #plate", { opacity: 0 }, E);
        S("#dim", { backgroundColor: "rgba(3,12,45,0)" }, E); S("#street", { scale: 1, x: 0, y: 0 }, E); S("#sky", { scale: 1 }, E); S(".tag", { y: 0 }, E);
        {{WORDJS}}
        {{MASCJS}}
        window.__timelines = window.__timelines || {}; window.__timelines["main"] = tl;
      })();
    </script>
  </body>
</html>
