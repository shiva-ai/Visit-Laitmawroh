update public.treks
set
  distance = '4.2 km',
  duration = '4 hours',
  difficulty = 'Moderate to difficult',
  best_season = 'October – April',
  carry_list = array[
    'Grippy walking shoes',
    'Refillable water bottle',
    'Light rain jacket and quick-dry towel'
  ],
  safety_notes = 'Check current trail conditions and swimming safety with your guide before setting out.',
  checkpoints = '[]'::jsonb,
  is_placeholder = false,
  updated_at = now()
where slug = 'wei-kyllang';

update public.packages
set
  name = 'Day Trek',
  summary = 'Guided Trail and Snacks',
  description = '',
  price = 1200,
  is_featured = false,
  is_placeholder = false,
  updated_at = now()
where slug = 'day-trek';

update public.packages
set
  name = 'Guided Trek + overnight stay + night sky',
  summary = 'Overnight stay and night sky',
  description = '',
  price = 2000,
  is_featured = false,
  is_placeholder = false,
  updated_at = now()
where slug = 'trek-homestay-stargazing';

update public.packages
set
  summary = 'Trail & home-cooked lunch',
  description = '',
  is_placeholder = false,
  updated_at = now()
where slug = 'trek-village-meal';
