create policy "Admins can delete any comment"
  on public.comments for delete
  to authenticated
  using ((select public.is_admin()));
