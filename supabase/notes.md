# Supabase setup already completed in the user's project

The existing project URL is `https://guczpbdfyemoibogjymc.supabase.co`.

The user has already run SQL creating:
- profiles (role values admin/customer)
- projects
- posts
- enquiries
- questions
- `is_admin()` helper and new-user profile trigger
- RLS policies for public published content, visitor submissions and admin management
- indexes and updated_at triggers

The user also ran API grants and set their existing Auth user's `profiles.role` to `admin`.

The user also created the public `site-media` bucket with policies allowing public reads and admin-only insert/update/delete.

Do not run a second copy of the schema over the existing project. This note is a record of setup state, not an executable migration.
