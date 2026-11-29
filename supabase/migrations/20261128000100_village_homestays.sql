update public.experiences
set
  name = 'Village homestays',
  slug = 'village-homestays',
  description = 'Stay with local hosts and experience the warmth of village life.',
  updated_at = now()
where slug = 'village-food';
