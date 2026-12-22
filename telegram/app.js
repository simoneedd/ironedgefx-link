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

  // Android Instagram/Facebook usano ⋮, iPhone e TikTok ⋯
  document.documentElement.classList.add(android && !tiktok ? "dots-v" : "dots-h");

  // La guida è sempre visibile (come taap). In più, dove si può, si prova ad aprire Telegram da soli.
  if (forceGuide || tiktok) {
    // solo guida: TikTok blocca l'apertura diretta delle app
  } else if (inApp && ios) {
    location.href = "tg://" + tgPath(LINK);
  } else if (inApp && android) {
    location.href = "intent://" + tgPath(LINK) + "#Intent;scheme=tg;package=org.telegram.messenger;end";
  } else {
    // Browser esterno: t.me apre l'app. Un solo redirect verso un altro dominio: nessun loop possibile.
    location.replace(LINK);
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.getElementById("go").href = LINK;
  });
})();
