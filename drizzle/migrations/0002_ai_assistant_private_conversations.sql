CREATE TABLE public.ai_conversations (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL,
 title text NOT NULL DEFAULT '新对话',
 model text NOT NULL DEFAULT 'openai/gpt-6-astra',
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE (id, user_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ai_conversations TO authenticated;
GRANT ALL ON public.ai_conversations TO service_role;
ALTER TABLE public.ai_conversations ENABLE ROW LEVEL SECURITY;
CREATE POLICY ai_conversations_owner ON public.ai_conversations FOR ALL TO authenticated USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE INDEX ai_conversations_owner_time ON public.ai_conversations (user_id, updated_at DESC);
CREATE TABLE public.ai_messages (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 conversation_id uuid NOT NULL,
 user_id uuid NOT NULL,
 sdk_id text NOT NULL,
 role text NOT NULL CHECK (role IN ('user','assistant')),
 parts jsonb NOT NULL DEFAULT '[]'::jsonb,
 status text NOT NULL DEFAULT 'completed' CHECK (status IN ('completed','stopped','failed')),
 usage jsonb,
 created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE (conversation_id, sdk_id),
 FOREIGN KEY (conversation_id, user_id) REFERENCES public.ai_conversations(id, user_id) ON DELETE CASCADE
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ai_messages TO authenticated;
GRANT ALL ON public.ai_messages TO service_role;
ALTER TABLE public.ai_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY ai_messages_owner ON public.ai_messages FOR ALL TO authenticated USING ((SELECT auth.uid()) = user_id AND EXISTS (SELECT 1 FROM public.ai_conversations c WHERE c.id = conversation_id AND c.user_id = (SELECT auth.uid()))) WITH CHECK ((SELECT auth.uid()) = user_id AND EXISTS (SELECT 1 FROM public.ai_conversations c WHERE c.id = conversation_id AND c.user_id = (SELECT auth.uid())));
CREATE INDEX ai_messages_thread_time ON public.ai_messages (conversation_id, created_at, id);
CREATE TABLE public.ai_service_state (
 id text PRIMARY KEY,
 status text NOT NULL CHECK (status IN ('ready','paused','denied','unavailable','configuration')),
 http_status integer,
 reason text,
 error_type text,
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.ai_service_state TO authenticated;
GRANT ALL ON public.ai_service_state TO service_role;
ALTER TABLE public.ai_service_state ENABLE ROW LEVEL SECURITY;
CREATE POLICY ai_service_safe_status ON public.ai_service_state FOR SELECT TO authenticated USING (id = 'assistant');
COMMENT ON TABLE public.ai_service_state IS 'Safe assistant service availability only. Durable terminal/pause state; no credentials or conversation content. Writes only by authenticated server-verified service-state handler.';