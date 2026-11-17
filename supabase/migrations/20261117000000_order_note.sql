-- 便當訂單備註（例如：飯少、不要辣、加蛋）
alter table orders add column if not exists note text not null default '';
