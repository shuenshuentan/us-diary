-- Morning heads-up for countdowns: runs the notify function every day at 9:00 Hong Kong time (01:00 UTC).
create extension if not exists pg_cron;
create extension if not exists pg_net;
insert into public.app_secrets (key, value)
  values ('cron', replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', ''))
  on conflict (key) do nothing;
select cron.unschedule('us-daily') where exists (select 1 from cron.job where jobname = 'us-daily');
select cron.schedule('us-daily', '0 1 * * *', $$
  select net.http_post(
    url := 'https://zljzixcpmunngwkylgdf.supabase.co/functions/v1/notify',
    headers := jsonb_build_object('Content-Type', 'application/json',
                                  'x-cron', (select value from public.app_secrets where key = 'cron')),
    body := '{"kind":"daily"}'::jsonb
  );
$$);
select jobname, schedule from cron.job;
