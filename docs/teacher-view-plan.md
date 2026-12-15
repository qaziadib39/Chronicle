# Teacher view: plan only (Roadmap M3)

Not built in v0.8. This is the plan for a read-only page where a teacher sees each student's quests, rubric rows and essays, and only for students in their own classes.

## What the teacher sees

One page, `/teacher`, separate from the game bundle so students never download it.

- **Class list:** each student's display name, last played, quests done (main/side/secret), challenges passed, and best DBQ and LEQ scores.
- **One student:** their quests (from the save's `quests`), the progress report rows (from `records`: attempts, best, last attempt and best points per rubric row) and every essay they submitted, newest first, with the scorecard the game showed them.
- **One essay:** the full text from `submissions.answer`, the score the game gave (labelled "keyword check, not a grade"), and a box for the teacher's own score and comment.

Nothing on the page changes a student's save. The teacher's score and comment go in a new table.

## Data (Supabase)

New tables, all with row-level security on:

| Table | Columns | Who can read | Who can write |
|---|---|---|---|
| `classes` | id, name, teacher_id (auth user), join_code, created_at | the teacher who owns it | the owning teacher |
| `class_members` | class_id, student_id, joined_at | the class's teacher; the student (own rows) | the student, by join code (through a function) |
| `teacher_marks` | submission_id, teacher_id, score, comment, marked_at | the teacher who wrote it; the student it is about | the class's teacher |
| `teachers` | user_id, approved_at | the user themselves | nobody from the app (an admin adds rows in the dashboard) |

Policies (sketch):

```sql
-- A teacher can read the progress and submissions of students in their own classes.
create policy "teacher reads class progress" on public.progress for select using (
  exists (select 1 from public.class_members m join public.classes c on c.id = m.class_id
          where m.student_id = progress.user_id and c.teacher_id = auth.uid()));
create policy "teacher reads class submissions" on public.submissions for select using (
  exists (select 1 from public.class_members m join public.classes c on c.id = m.class_id
          where m.student_id = submissions.user_id and c.teacher_id = auth.uid()));
-- Only approved teachers can create classes.
create policy "approved teachers create classes" on public.classes for insert with check (
  teacher_id = auth.uid() and exists (select 1 from public.teachers t where t.user_id = auth.uid()));
```

Students join with a code through a `security definer` function `join_class(code text)` that inserts only `(class_id, auth.uid())`, so a student can never add someone else.

## Security rules

- Teacher status lives in the `teachers` table, set by an admin in the Supabase dashboard. It is never a flag in the client, never a password in the page, and never the service-role key (which stays out of all client code).
- The page uses the same public anon key as the game; row-level security does the filtering. A student who opens `/teacher` sees an empty page, because no policy lets them read anyone else's rows.
- Existing student policies on `progress` and `submissions` stay as they are.
- Developer sessions still never push to Supabase and never insert into `submissions`.

## Steps when it is built

1. Schema: the four tables, policies and `join_class`, appended to `supabase/schema.sql` (safe to run again).
2. Game: a "Join a class" box in the journal's Settings tab (calls `join_class`).
3. Page: `teacher.html` + `src/teacher/` as a second Vite entry, plain DOM, no Phaser.
4. Tests: policy tests with two teachers and two classes (each sees only their own), and a student who tries to read the class list.
5. Privacy note for schools: what is stored, who can see it, how to delete a class.

## Open questions for the user

- Should teachers be able to export a class to a spreadsheet?
- Should a teacher's score replace the game's score in the student's progress report, or sit beside it?
