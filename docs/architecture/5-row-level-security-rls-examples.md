# 5) Row Level Security (RLS) — Examples
Enable RLS on all app tables. Create roles via Postgres policies; use `auth.uid()` in policies.

**profiles:** users can `select/update` only their row; public can `select` limited fields.

**briefs:**
```sql
create policy briefs_public_read on briefs for select
using ( status in ('open','review','approved') );
create policy briefs_buyer_manage on briefs for all
using ( auth.uid() = created_by );
```

**brief_claims:** only creator can insert claim when: brief is open, rank ≥ gate, and no existing active claim.
```sql
create or replace function can_claim_brief(bid uuid) returns boolean as $$
  select exists(
    select 1 from briefs b
    join profiles p on p.id = auth.uid()
    where b.id = bid and b.status = 'open' and coalesce(p.rank_level,0) >= b.rank_gate
  ) and not exists(
    select 1 from brief_claims c where c.brief_id = bid and c.creator_id = auth.uid() and c.status <> 'released'
  );
$$ language sql stable;

create policy claim_insert on brief_claims for insert
with check ( can_claim_brief(brief_id) );
```

**submissions:** creator who has an active claim can insert/update until submitted; buyer can read for their brief; only buyer can set `approved`.

**payouts:** only created/updated by Edge Function with service role; users can `select` own payouts.

**storage:** use separate buckets (`ugc`, `templates`, `previews`); signed URLs; attach `license` metadata; validate paths in Edge Functions.

---
