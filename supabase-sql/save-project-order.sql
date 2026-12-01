-- Saves the order of your projects on your account, so the Mac, iPad,
-- iPhone and website all show them in the same order.
--
-- Safe to run more than once. It only adds one empty column. It does not
-- change who can read anything: the table stays closed, and only the
-- Nesos server can use it.

alter table public.user_settings
  add column if not exists project_order jsonb;

-- Check: this should come back with one row that says project_order.
select column_name, data_type
from information_schema.columns
where table_schema = 'public'
  and table_name = 'user_settings'
  and column_name = 'project_order';
