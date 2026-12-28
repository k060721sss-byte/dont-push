// 언어 선택 (한국어 / English). 5bunman.kr 아래 모든 게임이 같은 저장값을 읽는다.
//   저장 키: localStorage["5bunman.lang"] = "ko" | "en"
//   저장값이 없으면 브라우저 언어를 따른다 (한국어면 ko, 그 외 en). 주소 뒤에 ?lang=en 을 붙이면 그 언어로 열고 저장한다.
// (5분만 홈의 lang.js를 그대로 가져옴. 홈 파일에 의존하지 않고 같은 저장값만 읽는다. file:// 에서도 동작)
//   LANG        현재 언어 ("ko" | "en")
//   EN          영어 사전 { "한국어 원문": "English" }  (원문이 키라서 번역이 없으면 한국어가 그대로 나온다)
//   tr(ko)      사전에서 찾아 돌려줌
//   setLang(l)  언어 바꾸기 (저장 + "langchange" 이벤트)
(function () {
  var KEY = "5bunman.lang";
  var ok = function (v) { return v === "ko" || v === "en"; };
  function pick() {
    try {
      var q = new URLSearchParams(location.search).get("lang");
      if (ok(q)) { localStorage.setItem(KEY, q); return q; }
      var v = localStorage.getItem(KEY);
      if (ok(v)) return v;
    } catch (e) {}
    // 구글·네이버 같은 검색 로봇은 영어 브라우저로 들어온다. 검색 결과에 한국어 제목이 나오게 한국어로 보여준다
    if (/Googlebot|Google-InspectionTool|bingbot|Yeti|Daumoa/i.test(navigator.userAgent)) return "ko";
    return String(navigator.language || "ko").toLowerCase().indexOf("ko") === 0 ? "ko" : "en";
  }
  window.LANG = pick();
  window.EN = window.EN || {};
  document.documentElement.lang = window.LANG;
  window.tr = function (ko) {
    return window.LANG === "en" && Object.prototype.hasOwnProperty.call(window.EN, ko) ? window.EN[ko] : ko;
  };
  window.setLang = function (l) {
    if (!ok(l) || l === window.LANG) return;
    window.LANG = l;
    try { localStorage.setItem(KEY, l); } catch (e) {}
    document.documentElement.lang = l;
    document.dispatchEvent(new CustomEvent("langchange", { detail: l }));
  };
  // 다른 탭에서 바꿨을 때도 따라간다
  addEventListener("storage", function (e) {
    if (e.key === KEY && ok(e.newValue)) window.setLang(e.newValue);
  });
})();

// 숫자·이름이 끼는 문구: 원문에 {n} 자리표시자를 쓰고 값은 여기서 채운다 (한국어·영어 공통)
//   trf("진짜 버튼을 눌러라! ({n})", { n: left })
window.trf = function (ko, vars) {
  var s = window.tr(ko);
  for (var k in vars) s = s.split("{" + k + "}").join(vars[k]);
  return s;
};
// 정적 HTML 글자 번역: 원문을 기억해 두었다가 언어가 바뀌면 다시 채운다
(function () {
  var orig = new WeakMap();
  function walk(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    var n;
    while ((n = w.nextNode())) {
      var t = n.nodeValue.trim();
      if (!t) continue;
      var o = orig.get(n);
      if (o === undefined) { o = n.nodeValue; orig.set(n, o); }
      var key = o.trim();
      if (n.parentNode && n.parentNode.nodeName === "SCRIPT") continue;
      n.nodeValue = o.replace(key, function () { return window.tr(key); });
    }
    root.querySelectorAll("[aria-label],[placeholder],[title]").forEach(function (el) {
      ["aria-label", "placeholder", "title"].forEach(function (a) {
        if (!el.hasAttribute(a)) return;
        var k = "_o_" + a;
        if (el[k] === undefined) el[k] = el.getAttribute(a);
        el.setAttribute(a, window.tr(el[k]));
      });
    });
  }
  window.applyStaticLang = function () {
    var t = document.querySelector("title");
    if (t) { if (t._o === undefined) t._o = t.textContent; t.textContent = window.tr(t._o); }
    var m = document.querySelector('meta[name="description"]');
    if (m) { if (m._o === undefined) m._o = m.content; m.content = window.tr(m._o); }
    walk(document.body);
  };
})();
// 다른 탭에서 언어를 바꾸면 화면 전체를 새 언어로 다시 그린다 (연출 중간 상태를 안 꼬이게 새로고침)
document.addEventListener("langchange", function () { location.reload(); });
