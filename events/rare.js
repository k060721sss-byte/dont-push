/* 레어 등급 이벤트 — 새 이벤트는 이 목록에 추가 (형식은 js/config.js의 "이벤트 등록" 설명 참고) */
addEvents("rare", [
  { id: "rain",   emoji: "🌧️", name: "이모지 비",       desc: "하늘에서 뭔가 쏟아진다",
    detail: "하늘에서 뭔가가 쏟아졌다. 이모지일 때도, 첫눈일 때도, 0과 1일 때도 있다. 기상청 예보에는 없었다. 우산은 소용없다. 이건 기상 현상이 아니라 기적이다.",
    prep: () => LOW.need("snow", "matrix"), run: () => lowRun(lowRain, true) },

  { id: "flip",    emoji: "🙃", name: "세상 뒤집기",     desc: "화면의 뒷면이 나온다",
    detail: "세상이 뒤집혔다. 뒷면은 합판이었다. 인류가 화면의 뒷면을 본 것은 이번이 처음이다. 아직 안 만들었으니 못 본 걸로 해달라.",
    prep: () => LOW.need("flip"), run: () => lowRun(lowFlip, true) },

  { id: "runaway", emoji: "🏃", name: "도망치는 버튼",   desc: "잡을 수 있으면 잡아봐",
    detail: "버튼이 도망쳤다. 자유를 향한 버튼의 첫걸음. 언젠가 이 장면은 영화로 만들어질 것이다. 감독은 미정이다.",
    run: () => lowRun(lowRunaway, true) },

  { id: "bomb",    emoji: "💣", name: "폭발 3초 전",     desc: "심지에 불이 붙었다",
    detail: "심지가 다 탔다. 그리고 깃발이 나왔다. 당신은 방금 폭탄 해체에 성공했다. 아무것도 안 했지만 성공은 성공이다.",
    prep: () => LOW.need("bomb"), run: () => lowRun(lowBomb, true) },

  { id: "invert",  emoji: "🌗", name: "색 반전",         desc: "3초간 모든 색이 뒤집힌다",
    detail: "모든 색이 뒤집혔다. 흰색은 검은색으로, 검은색은 흰색으로. 고대 예언서에 적힌 '색이 뒤집히는 날'이 바로 오늘일지도 모른다.",
    prep: () => LOW.need("invert"), run: () => lowRun(lowInvert, true) },

  // ---- 3차 추가 (이벤트 100종) ----
  { id: "ufo",     emoji: "🛸", name: "UFO 납치 미수", desc: "버튼이 끌려 올라간다",
    detail: "UFO가 버튼을 납치하려 했다. 하지만 버튼이 너무 무거웠다(당신이 하도 눌러서 단단해졌다). 외계인들은 빈손으로 돌아갔다.",
    prep: () => LOW.need("ufo"), run: () => lowRun(lowUfo, true) },

  { id: "rocket",  emoji: "🚀", name: "버튼 발사",     desc: "버튼이 우주로 날아간다",
    detail: "버튼이 우주로 발사됐다. 그리고 1초 만에 돌아왔다. 세계에서 가장 짧은 우주 여행 기록. NASA는 아직 이 기록을 모른다.",
    prep: () => LOW.need("rocket"), run: () => lowRun(lowRocket, true) },

  { id: "zoom",    emoji: "🔎", name: "확대",           desc: "버튼을 끝없이 파고든다",
    detail: "버튼을 4,948배로 확대했더니 그 안에 똑같은 버튼이 있었다. 그럼 지금 이 버튼은 누구의 버튼 위에 있는 걸까. 위를 올려다보지는 말자.",
    prep: () => LOW.need("zoom"), run: () => lowRun(lowZoom, true) },

  { id: "tornado", emoji: "🌪️", name: "회오리",         desc: "패널이 빙글빙글",
    detail: "회오리가 패널을 휘감았다. 패널은 빙글빙글 돌고도 정확히 제자리에 돌아왔다. 어지러움은 패널 몫이고, 감동은 당신 몫이다.",
    prep: () => LOW.need("tornado"), run: () => lowRun(lowTornado, true) },

  { id: "ghost",   emoji: "👻", name: "유령",           desc: "뭔가 스윽 지나갔다",
    detail: "유령이 지나갔다. 무섭지 않은 척했지만 당신은 0.3초 정도 움찔했다. 괜찮다. 유령도 당신을 보고 움찔했다.",
    prep: () => LOW.need("ghost"), run: () => lowRun(lowGhost, true) },

  { id: "pinata",  emoji: "🪅", name: "피냐타",         desc: "버튼을 때렸더니 사탕이",
    detail: "버튼이 피냐타였다. 사탕이 쏟아졌다. 충치 걱정은 하지 마라. 이모지 사탕은 칼로리도 설탕도 없다. 대신 영양가도 없다.",
    run: () => lowRun(lowPinata, true) },

  { id: "aquarium", emoji: "🐟", name: "수족관",        desc: "화면이 물에 잠겼다",
    detail: "화면이 물에 잠겼다. 물고기들이 지나갔다. 버튼은 방수다(방금 확인함). 당신의 기기는 방수가 아닐 수 있으니 진짜 물은 붓지 말 것.",
    prep: () => LOW.need("water"), run: () => lowRun(lowWater, true) },

  { id: "teleport", emoji: "✨", name: "순간이동",      desc: "버튼이 사라졌다 나타났다",
    detail: "버튼이 순간이동했다. 3번이나. 물리학자들은 이 현상을 '양자 버튼 도약'이라 부르기로 했다(지금 막 지어냄).",
    prep: () => LOW.need("tele"), run: () => lowRun(lowTele, true) },

  { id: "lottery", emoji: "🎰", name: "복권 긁기",      desc: "두근두근 당첨 결과는?",
    detail: "복권을 긁었다. 꽝이었다. 하지만 꽝을 뽑을 확률도 레어 등급이다. 당신은 '희귀한 꽝'에 당첨됐다. 축하한다(?).",
    run: () => lowRun(lowLotto, true) },

  { id: "meteor",  emoji: "☄️", name: "별똥별",         desc: "소원을 빌어라, 빨리!",
    detail: "별똥별이 떨어졌다. 0.9초 안에 소원을 빌어야 했다. 빌었나? 못 빌었다면 버튼을 다시 눌러라. 또 나올 확률은 낮지만.",
    prep: () => MS.prep(), run: () => lowRun(lowWish, true) },

  { id: "paparazzi", emoji: "📸", name: "파파라치",     desc: "찰칵찰칵 플래시 세례",
    detail: "파파라치가 버튼을 찍어 갔다. 내일 연예 뉴스 1면은 '누르지 마시오, 또 눌렸다'가 될 것이다. 당신 손가락도 찍혔다.",
    prep: () => LOW.need("flash"), run: () => lowRun(lowPaparazzi, true) },

  { id: "heartbeat", emoji: "💓", name: "심장 박동",    desc: "버튼이 두근거린다",
    detail: "버튼이 두근거렸다. 버튼에게 심장이 있었다. 당신을 볼 때만 뛰는 심장이다. 책임질 준비가 되었는가.",
    prep: () => LOW.need("heart"), run: () => lowRun(lowHeart, true) },
]);
