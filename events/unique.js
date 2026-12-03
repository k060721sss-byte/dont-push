/* 유니크 등급 이벤트 — 새 이벤트는 이 목록에 추가 (형식은 js/config.js의 "이벤트 등록" 설명 참고) */
addEvents("unique", [
  { id: "clones",  emoji: "👯", name: "버튼 대량 복제",  desc: "어느 게 진짜일까",
    detail: "버튼이 복제됐다. 현대 과학이 아직 못 한 걸 이 버튼은 해냈다. 진짜를 찾았다면 당신은 탐정의 재능이 있다.",
    run: () => { stamp("유니크", "var(--unique)"); snd("stamp"); cloneButtons(8); } },

  { id: "gravity", emoji: "🪂", name: "중력 고장",       desc: "패널이 떨어진다",
    detail: "패널이 떨어졌다. 뉴턴은 사과를 보고 중력을 발견했다. 당신은 패널을 보고 아무것도 발견하지 못했다. 그래도 괜찮다.",
    run: () => {
      stamp("유니크", "var(--unique)"); snd("stamp");
      snd("whistle_fall", { vol: .7 }); snd("thud", { at: 650 });   // 휘이익— 쿵 (화면 밖 바닥에 떨어짐)
      panel.classList.add("drop");
      later(() => { panel.classList.remove("drop"); snd("grow", { rate: .9 }); }, 1600);
    } },

  { id: "confess", emoji: "💌", name: "버튼의 고백",     desc: "버튼이 속마음을 털어놓는다",
    detail: "버튼이 속마음을 털어놓았다. 이 고백을 들은 건 지구상에 당신뿐이다. 무거운 비밀을 짊어지게 된 걸 축하한다.",
    run: () => typeText(pick([
      "사실 나는 아무 기능도 없어.\n그냥 네가 눌러주는 게 좋았어.",
      "지금까지 누른 횟수: " + save.count + "\n…기억하고 있었어.",
      "이 버튼은 원래 회사 엘리베이터 버튼이었어.\n아무한테도 말하지 마.",
    ])) },

  // 레어처럼 룰렛이 돌다가 결과 대신 바로 점프스케어. disguise = 룰렛을 흉내 낼 등급
  { id: "peek",    emoji: "👁️", name: "문틈 사이",       desc: "레어인 줄 알았지?",
    detail: "레어인 줄 알았다. 평범한 레어인 줄 알았다. 하지만 그것은 처음부터 문틈에서 당신을 보고 있었다. 심장이 아직 붙어 있다면 축하한다. 당신은 유니크를 견뎌낸 몇 안 되는 생존자다.",
    disguise: { grade: "rare", wait: 1100 },  // wait: 룰렛 도는 시간(밀리초), 다른 유니크와 같게
    run: ({ isNew }) =>
      jumpscare(SCARE_IMG.src, 1800)
        .then(() => {
          stamp("유니크", "var(--unique)"); snd("stamp");
          const ev = EVENTS.find((e) => e.id === "peek");
          showResult(ev, isNew, false);
          sfx.grade("unique");
        }) },
]);

// 점프스케어 사진은 미리 불러둠 (튀어나올 때 바로 보이도록)
const SCARE_IMG = new Image();
SCARE_IMG.src = "assets/scare.png";
