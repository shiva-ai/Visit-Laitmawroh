insert into public.products
  (name, slug, category, description, maker_story, price, in_stock, is_published, is_placeholder, sort_order)
values
  ('Potato Chips — Classic Salted', 'classic-salted-chips', 'Classic Salted',
   'PLACEHOLDER: Crisp hill potatoes with rock salt. Confirm recipe and details with the owner.',
   'PLACEHOLDER: Replace with the maker''s approved story before publishing.',
   60, true, true, true, 1),
  ('Potato Chips — Chat Masala', 'chat-masala-chips', 'Chat Masala',
   'PLACEHOLDER: A tangy, gently spiced take on hill potatoes. Confirm ingredients with the owner.',
   'PLACEHOLDER: Replace with the maker''s approved story before publishing.',
   65, true, true, true, 2),
  ('Khasi Orange Squash', 'khasi-orange-squash', 'Seasonal harvest',
   'PLACEHOLDER: Seasonal orange cordial. Confirm ingredients and bottle size with the owner.',
   'PLACEHOLDER: Replace with the maker''s approved story before publishing.',
   220, true, true, true, 3)
on conflict (slug) do update set
  category = excluded.category,
  description = excluded.description,
  maker_story = excluded.maker_story,
  price = excluded.price,
  is_placeholder = true,
  updated_at = now();

insert into public.treks
  (name, slug, distance, duration, description, difficulty, best_season, carry_list, safety_notes, checkpoints, is_published, is_placeholder)
values
  ('Wei Kyllang waterfall trail', 'wei-kyllang',
   '4.2 km',
   '4 hours',
   'Follow a village forest trail to Wei Kyllang waterfall and pool.',
   'Moderate to difficult',
   'October – April',
   array[
     'Grippy walking shoes',
     'Refillable water bottle',
     'Light rain jacket and quick-dry towel'
   ],
   'Check current trail conditions and swimming safety with your guide before setting out.',
   '[]'::jsonb,
   true, false)
on conflict (slug) do update set
  distance = excluded.distance,
  duration = excluded.duration,
  description = excluded.description,
  difficulty = excluded.difficulty,
  best_season = excluded.best_season,
  carry_list = excluded.carry_list,
  safety_notes = excluded.safety_notes,
  checkpoints = excluded.checkpoints,
  is_placeholder = false,
  updated_at = now();

insert into public.packages
  (name, slug, summary, description, price, is_featured, is_published, is_placeholder, sort_order)
values
  ('Day Trek', 'day-trek', 'Guided Trail and Snacks',
   '', 1200, false, true, false, 1),
  ('Guided Trek + overnight stay + night sky', 'trek-homestay-stargazing',
   'Overnight stay and night sky',
   '', 2000, false, true, false, 2),
  ('Trek + village meal', 'trek-village-meal', 'Trail & home-cooked lunch',
   '', 850, false, true, false, 3)
on conflict (slug) do update set
  name = excluded.name,
  summary = excluded.summary,
  description = excluded.description,
  price = excluded.price,
  is_featured = excluded.is_featured,
  is_placeholder = false,
  updated_at = now();

insert into public.experiences
  (name, slug, description, media_type, is_published, is_placeholder, sort_order)
values
  ('Stargazing', 'stargazing', 'PLACEHOLDER: Clear hill skies and a warm cup of tea.',
   null, true, true, 1),
  ('Village life', 'village-life', 'PLACEHOLDER: Add an owner-approved village experience description.',
   null, true, true, 2),
  ('Village food', 'village-food', 'PLACEHOLDER: Add an owner-approved local food experience description.',
   null, true, true, 3)
on conflict (slug) do update set
  description = excluded.description,
  is_placeholder = true,
  updated_at = now();

insert into public.site_settings
  (id, hero_headline, whatsapp_number, contact_phone, contact_email, contact_address)
values
  (1, 'Wei Kyllang by day. Stars by night.', '', '', '', 'PLACEHOLDER: Confirm village address')
on conflict (id) do nothing;
