-- Removing a person or a post cascades through these columns, and without an index each cascade reads
-- the whole table. Counting someone's recent comments or reactions uses them too.
create index comments_author_id_idx on public.comments (author_id);
create index post_reactions_user_id_idx on public.post_reactions (user_id);
create index poll_votes_user_id_idx on public.poll_votes (user_id);
create index poll_votes_option_id_idx on public.poll_votes (option_id);
create index announcement_reads_user_id_idx on public.announcement_reads (user_id);
create index feedback_replies_author_id_idx on public.feedback_replies (author_id);
create index notifications_actor_id_idx on public.notifications (actor_id);
create index notifications_feedback_id_idx on public.notifications (feedback_id);
