begin;

drop policy if exists "anyone can review" on public.reviews;
create policy "anyone can review" on public.reviews
  for insert to anon, authenticated
  with check (
    status = 'pending'
    and char_length(name) >= 2
    and rating between 1 and 5
    and char_length(text) <= 1000
  );

commit;
