-- 누르지 마시오 랭킹판 2단계: '내 기록 링크'로 다른 기기·브라우저에서 이어하기 + 도감 목록 저장
-- board.sql 을 먼저 실행한 뒤, 이 파일을 SQL Editor에 통째로 붙여넣고 Run. 여러 번 실행해도 안전.

alter table public.dontpush_board add column if not exists found_ids text[] not null default '{}';  -- 발견한 도감 id 목록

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

-- 내 기록 링크로 불러오기: 번호 + 열쇠가 맞으면 기록을 돌려줌
create or replace function public.dontpush_load(p_id uuid, p_secret uuid)
returns json language sql stable security definer set search_path = public as $$
  select coalesce(
    (select json_build_object('ok', true, 'nick', nickname, 'presses', presses, 'ids', found_ids)
     from dontpush_board where id = p_id and secret = p_secret),
    json_build_object('ok', false, 'err', 'none'));
$$;

revoke all on function public.dontpush_save(uuid, uuid, text, int, text[]) from public;
revoke all on function public.dontpush_load(uuid, uuid) from public;
grant execute on function public.dontpush_save(uuid, uuid, text, int, text[]) to anon;
grant execute on function public.dontpush_load(uuid, uuid) to anon;
