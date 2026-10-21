-- SCHEMA REFERENCE ONLY: review dependencies/collisions; do not apply as a migration set.

CREATE TABLE public.quiz_exams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category text NOT NULL UNIQUE,
  title text NOT NULL,
  subtitle text,
  total_questions int NOT NULL DEFAULT 20,
  pass_count int NOT NULL DEFAULT 16,
  time_seconds int NOT NULL DEFAULT 1800,
  bilingual boolean NOT NULL DEFAULT false,
  back_href text,
  back_label text,
  is_active boolean NOT NULL DEFAULT true,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.quiz_exams TO anon;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.quiz_exams TO authenticated;

GRANT ALL ON public.quiz_exams TO service_role;

ALTER TABLE public.quiz_exams ENABLE ROW LEVEL SECURITY;

CREATE POLICY "quiz_exams public read active"
  ON public.quiz_exams FOR SELECT
  USING (is_active = true);

CREATE TRIGGER trg_quiz_exams_updated_at
  BEFORE UPDATE ON public.quiz_exams
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
