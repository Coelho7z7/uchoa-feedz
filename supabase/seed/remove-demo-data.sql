-- Deletes every demo person created by demo-data.sql. Their profiles, posts, comments, reactions, votes,
-- feedback, notifications and mood answers go with them, because those tables cascade on delete.
delete from auth.users
where email like '%@demo.uchoa.local';
