-- SCHEMA REFERENCE ONLY: review dependencies/collisions; do not apply as a migration set.

CREATE TABLE public.question_bank_nodes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id uuid REFERENCES public.question_bank_nodes(id) ON DELETE CASCADE,
  node_type text NOT NULL CHECK (node_type IN ('category','module','bank')),
  name text NOT NULL,
  name_en text,
  slug text NOT NULL,
  icon text,
  description text,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  legacy_category text UNIQUE,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (parent_id, slug)
);

CREATE INDEX question_bank_nodes_parent_idx ON public.question_bank_nodes(parent_id, sort_order);

CREATE INDEX question_bank_nodes_type_idx ON public.question_bank_nodes(node_type);

GRANT SELECT ON public.question_bank_nodes TO anon;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.question_bank_nodes TO authenticated;

GRANT ALL ON public.question_bank_nodes TO service_role;

ALTER TABLE public.question_bank_nodes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "qbn public read active"
  ON public.question_bank_nodes FOR SELECT
  TO anon USING (is_active = true);

CREATE POLICY "qbn auth read all"
  ON public.question_bank_nodes FOR SELECT
  TO authenticated USING (true);

CREATE TRIGGER qbn_set_updated_at
  BEFORE UPDATE ON public.question_bank_nodes
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.quiz_questions
  ADD COLUMN question_bank_id uuid REFERENCES public.question_bank_nodes(id) ON DELETE SET NULL;

CREATE INDEX quiz_questions_bank_idx ON public.quiz_questions(question_bank_id, is_active);
