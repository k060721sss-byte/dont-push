-- 누르지 마시오 랭킹판 (Supabase → SQL Editor에 통째로 붙여넣고 Run)
-- 기록 링크 이어하기·도감 목록 저장은 board-2-restore.sql 을 이어서 실행.
-- 표는 아무도 직접 못 건드리고, 아래 두 함수(dontpush_submit, dontpush_top)로만 읽고 씀.
-- 다른 게임과 같은 Supabase 프로젝트를 같이 써도 되게 이름은 전부 dontpush_ 로 시작.

create table if not exists public.dontpush_board (
  id         uuid primary key,              -- 브라우저마다 만든 고유 번호
  secret     uuid not null,                 -- 그 브라우저만 아는 열쇠 (남이 내 기록을 못 덮게)
  nickname   text not null,
  presses    int  not null default 0,       -- 누른 횟수
  found      int  not null default 0,       -- 도감 채운 수
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists dontpush_board_nick_uniq on public.dontpush_board (lower(nickname));
create index if not exists dontpush_board_presses_idx on public.dontpush_board (presses desc, updated_at);
create index if not exists dontpush_board_found_idx on public.dontpush_board (found desc, presses desc);

alter table public.dontpush_board enable row level security;   -- 정책 없음 = 직접 접근 전부 막힘
revoke all on public.dontpush_board from anon, authenticated;

-- 기록 올리기 (처음이면 등록, 아니면 갱신)
create or replace function public.dontpush_submit(p_id uuid, p_secret uuid, p_nick text, p_presses int, p_found int)
returns json language plpgsql security definer set search_path = public as $$
declare
  r dontpush_board%rowtype;
  nick text := btrim(regexp_replace(coalesce(p_nick, ''), '\s+', ' ', 'g'));
  secs numeric;
begin
  if char_length(nick) < 1 or char_length(nick) > 12 then return json_build_object('ok', false, 'err', 'nick'); end if;
  if p_presses < 0 or p_found < 0 or p_found > 200 then return json_build_object('ok', false, 'err', 'bad'); end if;

  select * into r from dontpush_board where id = p_id for update;
  if not found then
    if p_presses > 50000 then return json_build_object('ok', false, 'err', 'bad'); end if;
    begin
      insert into dontpush_board (id, secret, nickname, presses, found) values (p_id, p_secret, nick, p_presses, p_found);
    exception when unique_violation then return json_build_object('ok', false, 'err', 'taken');
    end;
    return json_build_object('ok', true);
  end if;

  if r.secret <> p_secret then return json_build_object('ok', false, 'err', 'secret'); end if;
  -- 조작 방지(가벼운 수준): 지난 기록 뒤로 흐른 시간에 비해 너무 빨리 늘 수 없음 (초당 8번 + 여유 100)
  -- 줄어드는 건 허용 (기록 초기화)
  secs := extract(epoch from (now() - r.updated_at));
  if p_presses - r.presses > secs * 8 + 100 then
    return json_build_object('ok', false, 'err', 'fast', 'presses', r.presses);
  end if;
  begin
    update dontpush_board set nickname = nick, presses = p_presses, found = p_found, updated_at = now() where id = p_id;
  exception when unique_violation then return json_build_object('ok', false, 'err', 'taken');
  end;
  return json_build_object('ok', true);
end $$;

-- 순위 보기: by = 'presses'(누른 횟수 순) 또는 'found'(도감 순). 상위 50명 + 내 순위
create or replace function public.dontpush_top(p_by text default 'presses', p_id uuid default null)
returns json language sql stable security definer set search_path = public as $$
  with ranked as (
    select id, nickname, presses, found,
      rank() over (order by case when p_by = 'found' then found else presses end desc,
                            case when p_by = 'found' then presses else found end desc) as rk
    from dontpush_board
  )
  select json_build_object(
    'top',   coalesce((select json_agg(json_build_object('rank', rk, 'nick', nickname, 'presses', presses, 'found', found, 'me', id = p_id) order by rk, nickname)
                       from (select * from ranked order by rk, nickname limit 50) t), '[]'::json),
    'me',    (select json_build_object('rank', rk, 'nick', nickname, 'presses', presses, 'found', found) from ranked where id = p_id),
    'total', (select count(*) from dontpush_board)
  );
$$;

revoke all on function public.dontpush_submit(uuid, uuid, text, int, int) from public;
revoke all on function public.dontpush_top(text, uuid) from public;
grant execute on function public.dontpush_submit(uuid, uuid, text, int, int) to anon;
grant execute on function public.dontpush_top(text, uuid) to anon;
