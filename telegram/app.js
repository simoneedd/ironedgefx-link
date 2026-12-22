// IronEdgeFX link-in-bio -> Telegram. Nessuna dipendenza esterna.
(function () {
  // Destinazione: canale Telegram pubblico. Per un nuovo link cambia solo questa riga.
  var LINK = "https://t.me/+RZCNKRlDir1iYTA0";

  // t.me/+HASH -> join?invite=HASH ; t.me/nome -> resolve?domain=nome
  function tgPath(url) {
    var p = url.replace(/^https?:\/\/(t\.me|telegram\.me)\//, "").split(/[/?#]/)[0];
    return p.charAt(0) === "+" ? "join?invite=" + p.slice(1) : "resolve?domain=" + p;
  }
  console.assert(tgPath("https://t.me/+AbC12") === "join?invite=AbC12");
  console.assert(tgPath("https://t.me/ironedge") === "resolve?domain=ironedge");

  var ua = navigator.userAgent;
  var ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var android = /Android/.test(ua);
  var tiktok = /musical_ly|TikTok|Bytedance|trill_/i.test(ua);
  var meta = /Instagram|FBAN|FBAV|FB_IAB|FBIOS|Threads/.test(ua); // Instagram, Facebook, Threads
  var inApp = tiktok || meta || /Snapchat|LinkedInApp|Line\//.test(ua);
  var forceGuide = /[?&]guida=1(&|$)/.test(location.search);

  var root = document.documentElement;
  root.classList.add(android && !tiktok ? "dots-v" : "dots-h"); // Android Instagram/Facebook usano ⋮, gli altri ⋯
  function showGuide() { root.classList.add("guide"); }

  // Esposti per i test e per il pulsante
  window.IE = { LINK: LINK, tgPath: tgPath };

  if (forceGuide || tiktok) {
    showGuide(); // TikTok blocca l'apertura diretta delle app: guida subito
  } else if (inApp && ios) {
    location.href = "tg://" + tgPath(LINK);
    setTimeout(function () { if (!document.hidden) showGuide(); }, 1500);
  } else if (inApp && android) {
    location.href = "intent://" + tgPath(LINK) + "#Intent;scheme=tg;package=org.telegram.messenger;end";
    setTimeout(function () { if (!document.hidden) showGuide(); }, 1500);
  } else {
    // Browser esterno: t.me apre l'app. Un solo redirect verso un altro dominio: nessun loop possibile.
    location.replace(LINK);
    setTimeout(showGuide, 2500); // se la navigazione non parte, resta la pagina con il pulsante
  }
  // Tornando indietro dalla cache del browser non ripetere il redirect: mostra la pagina
  addEventListener("pageshow", function (e) { if (e.persisted) showGuide(); });

  document.addEventListener("DOMContentLoaded", function () {
    document.getElementById("go").href = LINK;
  });
})();
