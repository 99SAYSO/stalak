<!doctype html>
<html lang="en" data-resolution="portrait">
  <head>
    <meta charset="UTF-8" /><meta name="viewport" content="width=1080, height=1920" />
    <title>Stalak — In this town (30 s, 9:16)</title>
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
      /* the one who wins */
      #heroS { opacity: 0; }
      #glow { position: absolute; left: 90px; top: 380px; width: 900px; height: 1200px; border-radius: 50%; background: radial-gradient(ellipse, rgba(120,225,255,.85), rgba(120,225,255,.25) 45%, transparent 68%); filter: blur(30px); }
      #hero { position: absolute; left: 270px; top: 600px; height: 840px; }
      .tkc { position: absolute; width: 190px; height: 300px; border: 8px solid #0a0d14; border-radius: 26px; overflow: hidden; background: #0a2a63; box-shadow: 0 0 40px rgba(120,225,255,.8); }
      .tkc img { position: absolute; left: -40px; top: -10px; height: 420px; }
      /* props of the mascot's talk (upper half of the frame) */
      .prop { position: absolute; opacity: 0; }
      .bill { padding: 22px 40px 16px; border-radius: 30px; background: #f6faff; border: 9px solid #0a0d14; box-shadow: 0 12px 0 #0a0d14; font: 400 84px/1 "Lilita One", sans-serif; color: #0a0d14; white-space: nowrap; }
      .bill small { font-size: 54px; color: #1f6fd6; margin-left: 18px; }
      #v300 { left: 190px; top: 760px; padding: 26px 50px 18px; border-radius: 36px; background: #3c4250; border: 10px solid #0a0d14; box-shadow: 0 14px 0 #0a0d14; font: 400 120px/1 "Lilita One", sans-serif; color: #bfc5d1; white-space: nowrap; }
      #note { left: 330px; top: 330px; width: 420px; height: 420px; border-radius: 60px; background: #f6faff; border: 10px solid #0a0d14; box-shadow: 0 14px 0 #0a0d14; }
      #note svg { position: absolute; left: 90px; top: 80px; width: 240px; height: 240px; }
      #ok { position: absolute; right: -40px; bottom: -40px; width: 150px; height: 150px; border-radius: 50%; background: #2ecc71; border: 9px solid #0a0d14; font: 400 110px/150px "Lilita One"; color: #fff; text-align: center; }
      #bar { left: 110px; top: 420px; width: 860px; }
      #bar .t { font: 400 60px/1 "Lilita One", sans-serif; color: #fff; -webkit-text-stroke: 10px #0a0d14; paint-order: stroke fill; text-align: center; margin-bottom: 26px; }
      #bar .o { height: 90px; border-radius: 45px; background: #0a2a63; border: 9px solid #0a0d14; overflow: hidden; box-shadow: 0 12px 0 #0a0d14; }
      #bar .f { height: 100%; width: 100%; background: linear-gradient(90deg, #1f6fd6, #6fe0ff); transform-origin: 0 50%; }
      #sig { left: 250px; top: 690px; padding: 20px 40px 14px; border-radius: 30px; background: #ffd23f; border: 9px solid #0a0d14; box-shadow: 0 12px 0 #0a0d14; font: 400 72px/1 "Lilita One", sans-serif; color: #0a0d14; white-space: nowrap; }
      #still { left: 330px; top: 250px; width: 420px; height: 746px; border: 12px solid #0a0d14; border-radius: 50px; overflow: hidden; background: #0a2a63; box-shadow: 0 16px 0 #0a0d14; }
      #still img { position: absolute; left: 60px; top: 150px; height: 560px; }
      #thumb { left: 640px; top: 760px; width: 110px; height: 110px; border-radius: 50%; background: rgba(255,255,255,.92); border: 9px solid #0a0d14; box-sizing: border-box; }
      #one { left: 395px; top: 430px; width: 290px; height: 516px; border: 10px solid #0a0d14; border-radius: 34px; overflow: hidden; background: #0a0d14; box-shadow: 0 16px 0 #0a0d14; }
      #one img, .fc img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
      /* the app */
      #appS { opacity: 0; perspective: 1700px; }
      #ph-k { position: absolute; left: 240px; top: -60px; width: 600px; height: 1252px; transform: scale(.74); transform-style: preserve-3d; }
      #ph { left: 0; top: 0; }
      .scrimg { position: absolute; left: 0; top: 0; width: 560px; height: 1212px; opacity: 0; }
      #pv { position: absolute; left: 92px; top: 148px; width: 376px; height: 668px; border-radius: 34px; overflow: hidden; opacity: 0; }
      #pv video { position: absolute; left: 0; top: 0; width: 100%; height: 100%; object-fit: cover; transform: scale(1.26); transform-origin: 100% 100%; }
      .chip { position: absolute; opacity: 0; padding: 16px 30px 11px; border-radius: 26px; background: #ffd23f; border: 8px solid #0a0d14; box-shadow: 0 10px 0 #0a0d14; font: 400 58px/1 "Lilita One", sans-serif; color: #0a0d14; white-space: nowrap; }
      /* the whole hand */
      #fanS { opacity: 0; }
      .fc { position: absolute; left: 430px; top: 420px; width: 220px; height: 390px; border: 8px solid #0a0d14; border-radius: 28px; overflow: hidden; background: #0a0d14; box-shadow: 0 10px 24px rgba(0,0,0,.45); transform-origin: 50% 190%; opacity: 0; }
      #b30 { left: 60px; top: 200px; width: 230px; height: 230px; border-radius: 50%; background: #ffd23f; border: 10px solid #0a0d14; box-shadow: 0 12px 0 #0a0d14; font: 400 130px/230px "Lilita One"; color: #0a0d14; text-align: center; }
      #url { left: 600px; top: 215px; padding: 26px 40px 20px; border-radius: 40px; background: #f6faff; border: 10px solid #0a0d14; box-shadow: 0 12px 0 #0a0d14; font: 400 76px/1 "Lilita One", sans-serif; color: #1f6fd6; white-space: nowrap; }
      /* one word at a time */
      .wd { position: absolute; left: 0; width: 1080px; top: 1050px; text-align: center; opacity: 0; font: 400 128px/1 "Lilita One", sans-serif; color: #fff; -webkit-text-stroke: 18px #0a0d14; paint-order: stroke fill; text-shadow: 0 12px 0 #0a0d14; }
      .wd.y { color: #ffe23f; }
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
      <div class="L" id="props">
        <div class="prop bill" id="pmix" style="left:90px; top:300px">MIX<small>$$</small></div>
        <div class="prop bill" id="pmas" style="left:420px; top:460px">MASTER<small>$$</small></div>
        <div class="prop bill" id="pcov" style="left:150px; top:620px">COVER<small>$$</small></div>
        <div class="prop" id="v300">300 views</div>
        <div class="prop" id="note"><svg viewBox="0 0 64 64"><path d="M24 46a9 9 0 1 1-6-8.5V10l30-6v34a9 9 0 1 1-6-8.5V14l-18 3.6z" fill="#1f6fd6" stroke="#0a0d14" stroke-width="4" stroke-linejoin="round"/></svg><div id="ok">✓</div></div>
        <div class="prop" id="bar"><div class="t">WATCHED TO THE END</div><div class="o"><div class="f" id="barf"></div></div></div>
        <div class="prop" id="sig">STRONG SIGNAL</div>
        <div class="prop" id="still"><img src="assets/layers/r1.png" alt=""></div><div class="prop" id="thumb"></div>
        <div class="prop" id="one"><img src="assets/tiles/t4.jpg" alt=""></div>
      </div>
      <div class="L" id="appS"><div id="ph-k"><div class="phone" id="ph"><div class="body"></div><div class="bez"></div>
        <div class="scr"><img class="scrimg" id="s-song" src="assets/scr/song.jpg" alt=""><img class="scrimg" id="s-tempo" src="assets/scr/tempo.jpg" alt=""><img class="scrimg" id="s-takes" src="assets/scr/takes.jpg" alt=""><img class="scrimg" id="s-editor" src="assets/scr/editor_hd.jpg" alt="">
          <div id="pv"><video id="pvv" class="clip" src="assets/media/snip.mp4" data-start="20.9" data-duration="4.2" data-media-start="6.3" data-track-index="2" muted playsinline></video></div></div>
        <div class="isl"></div></div></div>
        <div class="chip" id="c1" style="left:40px; top:330px">LYRICS</div><div class="chip" id="c2" style="left:770px; top:480px">FILTERS</div><div class="chip" id="c3" style="left:60px; top:640px">PACE</div>
      </div>
      <div class="L" id="fanS">{{FAN}}<div class="prop" id="b30">30</div><div class="prop" id="url">stalak.app</div></div>
      <div class="snow" id="snowN">{{SNOWN}}</div>
      <div id="masc"><div id="masc-in">{{POSES}}</div></div>
      {{WORDS}}
      <div class="L" id="flash"></div>
    </div>
    <script>
      (function () {
        var tl = gsap.timeline({ paused: true }), S = function (s, v, t) { tl.set(s, v, t); }, OUT = "power3.out", SNAP = "expo.out";
        var show = function (s, t, from) { tl.fromTo(s, Object.assign({ opacity: 0, y: -60, scale: 0.7 }, from || {}), { opacity: 1, x: 0, y: 0, scale: 1, rotation: 0, duration: 0.25, ease: OUT }, t); };
        var hide = function (s, t) { tl.to(s, { opacity: 0, duration: 0.12 }, t); };
        var cut = function (t) { tl.fromTo("#flash", { opacity: 0.16 }, { opacity: 0, duration: 0.1, immediateRender: false }, t); };
        tl.fromTo("#snowF", { y: -150 }, { y: 150, duration: {{D}}, ease: "none" }, 0);
        tl.fromTo("#snowN", { y: -300, x: 0 }, { y: 300, x: -40, duration: {{D}}, ease: "none" }, 0);
        tl.to(".tag", { y: -12, duration: 0.6, ease: "sine.inOut", yoyo: true, repeat: 8, stagger: 0.15 }, 0);
        // shot 1 (0 - every): low push into the street
        tl.fromTo("#sky", { scale: 1 }, { scale: 1.05, duration: @every@, ease: "none" }, 0);
        tl.fromTo("#street", { scale: 1, x: 0, y: 0 }, { scale: 1.28, duration: @every@, ease: "none" }, 0);
        // shot 2 (every - except): behind the rappers, closer, drifting
        cut(@every@);
        tl.fromTo("#street", { scale: 2.0, x: 330, y: -150 }, { scale: 2.35, x: -260, y: -190, duration: @exc@ - @every@, ease: "none", immediateRender: false }, @every@);
        tl.fromTo("#sky", { scale: 1.12 }, { scale: 1.16, duration: 1.8, ease: "none", immediateRender: false }, @every@);
        // shot 3 (except me): the one in the ice-blue light
        cut(@exc@);
        S("#heroS", { opacity: 1 }, @exc@); S("#raps", { opacity: 0 }, @exc@);
        tl.fromTo("#street", { scale: 1.5, x: 0, y: 0 }, { scale: 1.7, duration: 1.2, ease: "none", immediateRender: false }, @exc@);
        tl.fromTo("#hero", { scale: 0.86, transformOrigin: "50% 100%" }, { scale: 1.06, duration: 1.1, ease: OUT }, @exc@);
        tl.fromTo("#glow", { scale: 0.85, opacity: 0.7 }, { scale: 1.12, opacity: 1, duration: 0.26, ease: "sine.inOut", yoyo: true, repeat: 3 }, @exc@);
        tl.fromTo("#tc1", { x: -260, rotation: -20 }, { x: 0, rotation: -8, duration: 0.4, ease: OUT }, @exc@);
        tl.fromTo("#tc2", { x: 260, rotation: 20 }, { x: 0, rotation: 8, duration: 0.4, ease: OUT }, @exc@ + 0.1);
        tl.fromTo("#tc3", { y: -400 }, { y: 0, duration: 0.4, ease: OUT }, @exc@ + 0.2);
        tl.to("#tc1, #tc2, #tc3", { scale: 1.08, duration: 0.3, ease: "sine.inOut", yoyo: true, repeat: 1 }, @exc@ + 0.6);
        // 4.0: the mascot takes over; the city stays behind, dimmed, the camera keeps moving and cuts
        cut(4.0); S("#heroS", { opacity: 0 }, 4.0); S("#raps", { opacity: 1 }, 4.0);
        tl.to("#dim", { backgroundColor: "rgba(3,12,45,.5)", duration: 0.2 }, 4.0);
        [[4.0, 1.25, 0, 0, 1.45, -80, 0], [5.72, 1.9, 300, -160, 2.1, 220, -160], [7.53, 1.3, -120, 0, 1.5, -40, 0], [9.5, 2.1, -300, -200, 2.3, -380, -200], [11.49, 1.2, 0, 0, 1.4, 60, 0],
         [13.2, 1.8, 260, -120, 2.0, 180, -120], [15.3, 1.4, -100, 0, 1.6, -180, 0], [17.07, 2.2, 0, -260, 2.5, 0, -300], [18.33, 1.3, 80, 0, 1.6, -60, 0], [21.05, 1.7, -200, -80, 1.9, -120, -80],
         [23.1, 1.3, 120, 0, 1.45, 60, 0], [25.0, 1.5, 0, -60, 1.9, 0, -100], [27.88, 1.3, -80, 0, 1.45, 0, 0], [28.98, 1.5, 0, 0, 1.75, 0, 0]].forEach(function (c, i, a) {
          var d = (a[i + 1] ? a[i + 1][0] : {{D}} - 0.1) - c[0];
          tl.fromTo("#street", { scale: c[1], x: c[2], y: c[3] }, { scale: c[4], x: c[5], y: c[6], duration: d, ease: "none", immediateRender: false }, c[0]);
          if (i) cut(c[0]);
        });
        // « You paid for the mix, the master, the cover… and your video caps at 300 views »
        show("#pmix", @mix@, { rotation: -14 }); show("#pmas", @master@, { rotation: 12 }); show("#pcov", @cover@, { rotation: -10 });
        show("#v300", @v300@, { y: 80, scale: 1.4 });
        tl.to("#pmix, #pmas, #pcov", { opacity: 0.35, duration: 0.2 }, @v300@);
        hide("#pmix, #pmas, #pcov, #v300", 11.4);
        // « It's not your song. TikTok says people watching to the end is a strong signal. »
        show("#note", @notsong@ - 0.3); hide("#note", @tiktok@ - 0.08);
        show("#bar", @tiktok@); tl.fromTo("#barf", { scaleX: 0.08 }, { scaleX: 1, duration: @end@ - @tiktok@ + 0.2, ease: "power1.inOut" }, @tiktok@ + 0.1);
        show("#sig", @signal@, { y: 60, scale: 1.4 }); hide("#bar, #sig", @one@ - 0.08);
        // « One take that doesn't move? They swipe. »
        show("#still", @one@);
        tl.fromTo("#thumb", { opacity: 0, y: 200 }, { opacity: 1, y: 0, duration: 0.2, ease: OUT }, @swipe@ - 0.25);
        tl.to("#still, #thumb", { y: -1300, opacity: 0, duration: 0.3, ease: "power3.in" }, @swipe@);
        // « You played one card. »
        tl.fromTo("#one", { opacity: 0, y: -700, rotation: -40, rotationX: 60, transformPerspective: 1200 }, { opacity: 1, y: 0, rotation: -5, rotationX: 0, duration: 0.4, ease: OUT }, @card@ - 0.45);
        tl.to("#one", { opacity: 0, y: 400, duration: 0.2, ease: "power2.in" }, 18.2);
        // the app
        S("#appS", { opacity: 1 }, 18.3); S("#s-song", { opacity: 1 }, 18.3);
        tl.fromTo("#ph-k", { y: -1100, rotationY: -40, rotationX: 20 }, { y: 0, rotationY: -12, rotationX: 6, duration: 0.45, ease: SNAP }, 18.3);
        tl.to("#ph-k", { rotationY: 12, rotationX: 2, duration: 6, ease: "sine.inOut" }, 18.8);
        tl.fromTo("#s-tempo", { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.2, ease: OUT }, @pick@);
        tl.fromTo("#s-takes", { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.2, ease: OUT }, @film@);
        tl.fromTo("#s-editor", { opacity: 0 }, { opacity: 1, duration: 0.15 }, @boom@ - 0.1);
        tl.fromTo("#pv", { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.2, ease: OUT }, @boom@);
        tl.fromTo("#flash", { opacity: 0.6 }, { opacity: 0, duration: 0.2, immediateRender: false }, @boom@);
        show("#c1", @lyrics@, { x: -200, y: 0 }); show("#c2", @filters@, { x: 200, y: 0 }); show("#c3", @pace@, { x: -200, y: 0 });
        tl.to("#appS", { opacity: 0, y: -300, duration: 0.2, ease: "power2.in" }, 24.85);
        // the whole hand: a fan of cards
        S("#fanS", { opacity: 1 }, 25.0);
        for (var i = 0; i < 9; i++) {
          tl.fromTo("#f" + i, { opacity: 0, rotation: 0, y: 500 }, { opacity: 1, rotation: 0, y: 0, duration: 0.3, ease: OUT }, @get@ - 0.5 + i * 0.02);
          tl.to("#f" + i, { rotation: (i - 4) * 11, duration: 0.5, ease: OUT }, @get@ + i * 0.02);
        }
        show("#b30", @n30@, { scale: 1.6, y: 0 }); show("#url", @month@, { y: -80 });
        tl.fromTo(".fc", { scale: 1.07 }, { scale: 1, duration: 0.3, ease: OUT, immediateRender: false }, @hand@);
        tl.to("#fanS", { opacity: 0, duration: 0.15 }, 28.9);
        // « That's how I made sure that… »: the mascot in the ice light, then the very first image again
        tl.fromTo("#glow", { scale: 0.9, opacity: 0.8 }, { scale: 1.15, opacity: 1, duration: 0.28, ease: "sine.inOut", yoyo: true, repeat: 3, immediateRender: false }, 28.98);
        S("#heroS", { opacity: 1 }, 28.98); S("#hero, .tkc", { opacity: 0 }, 28.98);
        var E = {{D}} - 0.1;
        S("#heroS", { opacity: 0 }, E); S("#dim", { backgroundColor: "rgba(3,12,45,0)" }, E); S("#street", { scale: 1, x: 0, y: 0 }, E); S("#sky", { scale: 1 }, E); S(".tag", { y: 0 }, E);
        {{WORDJS}}
        {{MASCJS}}
        window.__timelines = window.__timelines || {}; window.__timelines["main"] = tl;
      })();
    </script>
  </body>
</html>
