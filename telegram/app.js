// IronEdgeFX link-in-bio -> Telegram. Nessuna dipendenza esterna.
// Regola: browser interno di un social = solo guida (nessun redirect).
//         browser esterno sicuro     = prova ad aprire l'app Telegram, poi fallback https.
//         contesto incerto           = solo guida (il pulsante funziona sempre).
(function () {
  // Destinazione: canale Telegram. Per cambiarla modifica solo questa riga (e l'href del pulsante in index.html).
  var LINK = "https://t.me/+RZCNKRlDir1iYTA0";

  // t.me/+HASH -> join?invite=HASH ; t.me/nome -> resolve?domain=nome
  function tgPath(url) {
    var p = url.replace(/^https?:\/\/(t\.me|telegram\.me)\//, "").split(/[/?#]/)[0];
    return p.charAt(0) === "+" ? "join?invite=" + p.slice(1) : "resolve?domain=" + p;
  }

  // Ritorna "inapp", "external" o "unknown" combinando più segnali, non una sola stringa.
  function detect(ua, referrer, touch) {
    var ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && touch > 1);
    var android = /Android/.test(ua);
    // 1. Firme note dei browser interni dei social
    if (/Instagram|FBAN|FBAV|FBIOS|FB_IAB|FB4A|Barcelona|Threads|musical_ly|TikTok|Bytedance|BytedanceWebview|trill_|ByteLocale|Snapchat|LinkedInApp|Twitter|Line\/|Pinterest|GSA\/|YouTube/i.test(ua)) return "inapp";
    // 2. Pagina aperta dal redirect interno di un social (es. l.instagram.com, lm.facebook.com)
    if (/^https?:\/\/([a-z0-9-]+\.)*(instagram|facebook|tiktok|threads)\.(com|net)\//i.test(referrer || "")) return "inapp";
    // 3. WebView generiche: Android segna "; wv)", su iOS le WebView non hanno il token "Safari/"
    if (android && /;\s*wv\)/.test(ua)) return "inapp";
    if (ios && !/Safari\//.test(ua)) return "inapp";
    // 4. Browser esterni riconosciuti con certezza
    if (ios && /Safari\//.test(ua)) return "external";          // Safari, Chrome iOS (CriOS), Firefox iOS (FxiOS)
    if (android && /Chrome\/|Firefox\/|SamsungBrowser\//.test(ua)) return "external";
    if (!ios && !android && !/Mobile/.test(ua)) return "external"; // computer
    return "unknown";
  }

  // Self-check minimi (si vedono in console se qualcosa si rompe)
  console.assert(tgPath("https://t.me/+AbC12") === "join?invite=AbC12");
  console.assert(tgPath("https://t.me/ironedge") === "resolve?domain=ironedge");
  console.assert(detect("Mozilla/5.0 (iPhone) AppleWebKit Mobile/15E148 Instagram 350.0", "", 5) === "inapp");
  console.assert(detect("Mozilla/5.0 (iPhone) AppleWebKit Version/18.0 Mobile/15E148 Safari/604.1", "", 5) === "external");
  console.assert(detect("Mozilla/5.0 (Linux; Android 14; wv) AppleWebKit Chrome/130 Mobile Safari/537.36", "", 5) === "inapp");

  var ua = navigator.userAgent;
  var ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var android = /Android/.test(ua);
  var tiktok = /musical_ly|TikTok|Bytedance|trill_/i.test(ua);
  var ctx = detect(ua, document.referrer, navigator.maxTouchPoints || 0);
  var forceGuide = /[?&]guida=1(&|$)/.test(location.search);

  var root = document.documentElement;
  root.classList.add(android && !tiktok ? "dots-v" : "dots-h"); // Android Instagram/Facebook usano ⋮, gli altri ⋯
  root.classList.add("ctx-" + ctx);

  // Tornando indietro (cache del browser) non ripetere il tentativo: evita loop
  var tried = false;
  try { tried = sessionStorage.getItem("ie_tg_tried") === "1"; } catch (e) {}

  if (ctx === "external" && !forceGuide && !tried) {
    try { sessionStorage.setItem("ie_tg_tried", "1"); } catch (e) {}
    if (android) {
      // Apre l'app; se Telegram non è installato Chrome va da solo al link https
      location.href = "intent://" + tgPath(LINK) + "#Intent;scheme=tg;package=org.telegram.messenger;S.browser_fallback_url=" + encodeURIComponent(LINK) + ";end";
    } else if (ios) {
      location.href = "tg://" + tgPath(LINK);
      // App non installata o apertura negata: la pagina è ancora visibile -> link https
      setTimeout(function () { if (!document.hidden) location.href = LINK; }, 1500);
    } else {
      location.href = LINK; // computer: la pagina t.me apre Telegram Desktop o il web
    }
  }
})();
