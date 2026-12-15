-- 1% Better — Seed Data for Learning Categories, Vocabulary, Discoveries & Achievements

INSERT INTO public.learning_categories (slug, name, color) VALUES
  ('psychology', 'Psychology', '#F0EBFF'),
  ('science', 'Science', '#E6F3FF'),
  ('finance', 'Finance', '#FFF3CC'),
  ('technology', 'Technology', '#EAF7E3'),
  ('nature', 'Nature', '#FFECE2')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.vocabulary_words (pack_slug, word, phonetic, part_of_speech, meaning, example_sentence, synonyms, antonyms) VALUES
  ('pack-day-1', 'Resilient', '/rɪˈzɪl.jənt/', 'adjective', 'Able to recover quickly from difficulties, setbacks, or tough conditions.', 'Even after missing a week of practice, Maya stayed resilient and finished her project.', ARRAY['adaptable','tough','buoyant'], ARRAY['fragile','brittle']),
  ('pack-day-1', 'Ephemeral', '/ɪˈfem.ər.əl/', 'adjective', 'Lasting for only a very short time.', 'Morning dew on the grass is ephemeral, vanishing as soon as the sun rises.', ARRAY['fleeting','brief','transient'], ARRAY['permanent','enduring']),
  ('pack-day-1', 'Lucid', '/ˈluː.sɪd/', 'adjective', 'Expressed clearly and easy to understand; clear-headed.', 'The teacher gave a lucid explanation of how compound interest works.', ARRAY['clear','coherent','intelligible'], ARRAY['confusing','obscure']),
  ('pack-day-1', 'Catalyst', '/ˈkæt.əl.ɪst/', 'noun', 'A person or event that sparks rapid change or action.', 'Reading one chapter a night became the catalyst for her lifelong reading habit.', ARRAY['spark','trigger','impetus'], ARRAY['deterrent','obstacle']),
  ('pack-day-1', 'Serene', '/səˈriːn/', 'adjective', 'Calm, peaceful, and untroubled.', 'Taking five slow breaths before speaking kept him serene during the presentation.', ARRAY['calm','tranquil','composed'], ARRAY['agitated','chaotic']);

INSERT INTO public.achievements (slug, title, description, xp_bonus) VALUES
  ('ach-first-step', 'First 1%', 'Complete your very first learning activity', 25),
  ('ach-word-collector', 'Word Explorer', 'Master 5 vocabulary words in Word of the Day', 40),
  ('ach-streak-3', '3-Day Spark', 'Show up 3 days in a row with Buddy', 50),
  ('ach-memory-ace', 'Memory Ace', 'Finish a Memory Challenge game', 40),
  ('ach-zen-master', 'Calm Mind', 'Complete a Wellness breathing session', 35),
  ('ach-level-3', 'Rising Star', 'Reach Player Level 3', 75)
ON CONFLICT (slug) DO NOTHING;
