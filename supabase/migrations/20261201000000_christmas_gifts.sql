-- 聖誕禮物繳交：行政登記誰在哪天交了禮物；金額由程式依日期計算（12/11 前含 200 元，12/12 起 200+50 元）
create table public.gift_submissions (
  id           bigint generated always as identity primary key,
  year         integer not null,
  name         text not null,
  user_id      text references public.members(user_id),   -- 名字對得到 LINE 成員才有
  submitted_on date not null,
  created_at   timestamptz not null default now(),
  unique (year, name)
);

alter table public.gift_submissions enable row level security;
