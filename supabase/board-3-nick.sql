-- 누르지 마시오 랭킹판 3단계: 닉네임 금칙어
-- board.sql, board-2-restore.sql 다음에 SQL Editor에 통째로 붙여넣고 Run. 여러 번 실행해도 안전(목록은 매번 새로 채움).
-- 목록은 js/board.js의 NICK_PART / NICK_EXACT / NICK_OK와 같아야 함. 한쪽을 고치면 다른 쪽도 고칠 것.

create table if not exists public.dontpush_banned (
  word text primary key,
  kind text not null check (kind in ('part', 'exact', 'ok'))   -- part: 들어 있으면 차단 / exact: 똑같으면 차단 / ok: 지우고 검사(정상 단어)
);
alter table public.dontpush_banned enable row level security;
revoke all on public.dontpush_banned from anon, authenticated;

delete from public.dontpush_banned;
insert into public.dontpush_banned (word, kind) values
  ('시발', 'part'),
  ('씨발', 'part'),
  ('씨바', 'part'),
  ('시바', 'part'),
  ('싸발', 'part'),
  ('씹', 'part'),
  ('씨팔', 'part'),
  ('시팔', 'part'),
  ('개새', 'part'),
  ('개색', 'part'),
  ('개세', 'part'),
  ('새끼', 'part'),
  ('색기', 'part'),
  ('새기', 'part'),
  ('병신', 'part'),
  ('븅신', 'part'),
  ('빙신', 'part'),
  ('좆', 'part'),
  ('존나', 'part'),
  ('졸라', 'part'),
  ('지랄', 'part'),
  ('염병', 'part'),
  ('엠병', 'part'),
  ('니미', 'part'),
  ('느금', 'part'),
  ('느개비', 'part'),
  ('니애미', 'part'),
  ('니엄', 'part'),
  ('애미', 'part'),
  ('애비', 'part'),
  ('엄창', 'part'),
  ('꺼져', 'part'),
  ('닥쳐', 'part'),
  ('미친년', 'part'),
  ('미친놈', 'part'),
  ('또라이', 'part'),
  ('썅', 'part'),
  ('쌍년', 'part'),
  ('쌍놈', 'part'),
  ('걸레', 'part'),
  ('창녀', 'part'),
  ('창놈', 'part'),
  ('후레자식', 'part'),
  ('등신', 'part'),
  ('머저리', 'part'),
  ('ㅅㅂ', 'part'),
  ('ㅆㅂ', 'part'),
  ('ㅄ', 'part'),
  ('ㅂㅅ', 'part'),
  ('ㅈㄹ', 'part'),
  ('ㅈㄴ', 'part'),
  ('ㄱㅅㄲ', 'part'),
  ('ㅅㄲ', 'part'),
  ('ㅆㄹㄱ', 'part'),
  ('ㄴㄱㅁ', 'part'),
  ('ㅁㅊ', 'part'),
  ('섹스', 'part'),
  ('쎅스', 'part'),
  ('섹쓰', 'part'),
  ('섹시', 'part'),
  ('쎅시', 'part'),
  ('자지', 'part'),
  ('보지', 'part'),
  ('잦이', 'part'),
  ('딸딸', 'part'),
  ('딸치', 'part'),
  ('자위', 'part'),
  ('야동', 'part'),
  ('오랄', 'part'),
  ('펠라', 'part'),
  ('사까시', 'part'),
  ('섹파', 'part'),
  ('조건만남', 'part'),
  ('원나잇', 'part'),
  ('노콘', 'part'),
  ('질싸', 'part'),
  ('얼싸', 'part'),
  ('입싸', 'part'),
  ('강간', 'part'),
  ('윤간', 'part'),
  ('몰카', 'part'),
  ('성노예', 'part'),
  ('애널', 'part'),
  ('풀발', 'part'),
  ('꼴리', 'part'),
  ('꼴림', 'part'),
  ('젖꼭', 'part'),
  ('유두', 'part'),
  ('음경', 'part'),
  ('음란', 'part'),
  ('변태', 'part'),
  ('69', 'part'),
  ('김치녀', 'part'),
  ('된장녀', 'part'),
  ('맘충', 'part'),
  ('틀딱', 'part'),
  ('급식충', 'part'),
  ('짱깨', 'part'),
  ('쪽바리', 'part'),
  ('깜둥', 'part'),
  ('흑형', 'part'),
  ('똥남아', 'part'),
  ('애자', 'part'),
  ('정신병자', 'part'),
  ('일베', 'part'),
  ('메갈', 'part'),
  ('운지', 'part'),
  ('홍어', 'part'),
  ('전라디언', 'part'),
  ('개쌍도', 'part'),
  ('화냥', 'part'),
  ('페미년', 'part'),
  ('fuck', 'part'),
  ('fuk', 'part'),
  ('fck', 'part'),
  ('shit', 'part'),
  ('bitch', 'part'),
  ('btch', 'part'),
  ('cunt', 'part'),
  ('dick', 'part'),
  ('pussy', 'part'),
  ('porn', 'part'),
  ('sex', 'part'),
  ('slut', 'part'),
  ('whore', 'part'),
  ('nigg', 'part'),
  ('fag', 'part'),
  ('penis', 'part'),
  ('vagina', 'part'),
  ('boob', 'part'),
  ('tits', 'part'),
  ('horny', 'part'),
  ('milf', 'part'),
  ('hentai', 'part'),
  ('xxx', 'part'),
  ('asshole', 'part'),
  ('bastard', 'part'),
  ('retard', 'part'),
  ('nazi', 'part'),
  ('hitler', 'part'),
  ('twat', 'part'),
  ('wank', 'part'),
  ('jizz', 'part'),
  ('dildo', 'part'),
  ('boner', 'part'),
  ('nude', 'part'),
  ('naked', 'part'),
  ('moderator', 'part'),
  ('official', 'part'),
  ('운영자', 'part'),
  ('관리자', 'part'),
  ('개발자', 'part'),
  ('admin', 'part'),
  ('공식', 'part'),
  ('오분만', 'part'),
  ('5분만', 'part'),
  ('미친', 'exact'),
  ('개', 'exact'),
  ('똥', 'exact'),
  ('고자', 'exact'),
  ('성기', 'exact'),
  ('한남', 'exact'),
  ('cock', 'exact'),
  ('rape', 'exact'),
  ('anal', 'exact'),
  ('cum', 'exact'),
  ('ass', 'exact'),
  ('kys', 'exact'),
  ('시발점', 'ok'),
  ('시발역', 'ok');

-- 닉네임 검사: 소문자 → 기호·띄어쓰기 지우기 → (원래 / 숫자 뺀 것 / 숫자·기호를 영어로) 각각 + 같은 글자 반복 줄인 것
create or replace function public.dontpush_nick_bad(p_nick text)
returns boolean language plpgsql stable security definer set search_path = public as $$
declare
  low text := lower(normalize(coalesce(p_nick, ''), NFC));
  base text[];
  f text;
  ok text;
begin
  base := array[
    regexp_replace(low, '[^a-z0-9가-힣ㄱ-ㅎㅏ-ㅣ]', '', 'g'),
    regexp_replace(low, '[^a-z가-힣ㄱ-ㅎㅏ-ㅣ]', '', 'g'),
    regexp_replace(translate(low, '013457@$!|', 'oieastasii'), '[^a-z0-9가-힣ㄱ-ㅎㅏ-ㅣ]', '', 'g')];
  foreach f in array base loop
    for ok in select word from dontpush_banned where kind = 'ok' loop f := replace(f, ok, ''); end loop;
    if exists (select 1 from dontpush_banned b, unnest(array[f, regexp_replace(f, '(.)\1+', '\1', 'g')]) v(t)
               where (b.kind = 'part' and strpos(v.t, b.word) > 0) or (b.kind = 'exact' and v.t = b.word)) then
      return true;
    end if;
  end loop;
  return false;
end $$;
revoke all on function public.dontpush_nick_bad(text) from public;

-- 기록 올리기 (처음이면 등록). 누른 횟수는 최고 기록 유지, 도감은 합침
create or replace function public.dontpush_save(p_id uuid, p_secret uuid, p_nick text, p_presses int, p_ids text[])
returns json language plpgsql security definer set search_path = public as $$
declare
  r dontpush_board%rowtype;
  nick text := btrim(regexp_replace(coalesce(p_nick, ''), '\s+', ' ', 'g'));
  ids text[] := coalesce(p_ids, '{}');
  secs numeric;
begin
  if char_length(nick) < 1 or char_length(nick) > 12 then return json_build_object('ok', false, 'err', 'nick'); end if;
  if dontpush_nick_bad(nick) then return json_build_object('ok', false, 'err', 'banned'); end if;
  if p_presses < 0 or cardinality(ids) > 200 then return json_build_object('ok', false, 'err', 'bad'); end if;

  select * into r from dontpush_board where id = p_id for update;
  if not found then
    if p_presses > 50000 then return json_build_object('ok', false, 'err', 'bad'); end if;
    begin
      insert into dontpush_board (id, secret, nickname, presses, found, found_ids)
      values (p_id, p_secret, nick, p_presses, cardinality(ids), ids);
    exception when unique_violation then return json_build_object('ok', false, 'err', 'taken');
    end;
    return json_build_object('ok', true);
  end if;

  if r.secret <> p_secret then return json_build_object('ok', false, 'err', 'secret'); end if;
  -- 조작 방지(가벼운 수준): 지난 기록 뒤로 흐른 시간에 비해 너무 빨리 늘 수 없음 (초당 8번 + 여유 100)
  secs := extract(epoch from (now() - r.updated_at));
  if p_presses - r.presses > secs * 8 + 100 then
    return json_build_object('ok', false, 'err', 'fast', 'presses', r.presses);
  end if;
  ids := array(select distinct unnest(r.found_ids || ids));
  begin
    update dontpush_board set nickname = nick, presses = greatest(presses, p_presses), found_ids = ids,
      found = greatest(dontpush_board.found, cardinality(ids)), updated_at = now()
    where id = p_id;
  exception when unique_violation then return json_build_object('ok', false, 'err', 'taken');
  end;
  return json_build_object('ok', true);
end $$;

-- 옛 등록 함수(board.sql의 dontpush_submit)는 이제 안 씀. 금칙어 검사를 우회하지 못하게 막음
revoke execute on function public.dontpush_submit(uuid, uuid, text, int, int) from anon;

-- 이미 등록된 닉네임 중 걸리는 것 보기 (이 줄만 따로 실행해도 됨)
select nickname, presses from public.dontpush_board where public.dontpush_nick_bad(nickname) order by presses desc;
