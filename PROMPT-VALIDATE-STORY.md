📥 INPUT PATHS
- APPROVED_STORIES_DIR: @doc/stories
- ARCHITECTURE_DOC:      @docs/architecture.md
- SCHEMA_INDEX_DOC:      @docs/architecture/schema-index.md
- MEMORY_FILE:           @docs/memory/memory-20251010-200002Z.md
- STORY_FILE:            @doc/stories/1.04-brief-details-page.md
- MIGRATION_DIR:         @supabase/migrations
- FAKE_DATA_DIR:         @src/data

🎯 REQUIRED BEHAVIOR
1) Read all previous stories that are approved, ARCHITECTURE_DOC, and especially SCHEMA_INDEX_DOC. Load MEMORY_FILE.
2) Validate STORY_FILE strictly against SCHEMA_INDEX_DOC. Tasks must adhere to existing tables/columns/types/constraints. Fix the STORY_FILE directly where tasks are not DB-compatible.
3) If a DB change is unavoidable:
   - Immediately add a task to story: create a new SQL migration file in MIGRATION_DIR following the repo’s naming/rules in that directory.
   - Immediately add a task to story: update SCHEMA_INDEX_DOC to reflect the new schema after the migration.
4) If fetching data from Supabase fails at any step, story should have tasks:
   - Create appropriate fake data files in FAKE_DATA_DIR.
   - Load data from FAKE_DATA_DIR instead.
   - If data set is empty, add a clear “FAKE DATA” notice section indicating the UI is showing mock data.

🔒 NOTES
- Keep tasks aligned with SCHEMA_INDEX_DOC at all times.
- Minimize changes; prefer reuse of existing schema where possible.
- No extra output needed; perform the file edits/creations as specified above.
