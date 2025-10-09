alter table if exists public.trend_insights
add column if not exists trend_date date default current_date,
add column if not exists category text,
add column if not exists summary text,
add column if not exists source_url text,
add column if not exists content_type text,
add column if not exists importance numeric;

create index if not exists idx_trend_insights_date on public.trend_insights (trend_date desc);
create index if not exists idx_trend_insights_category on public.trend_insights (category);
