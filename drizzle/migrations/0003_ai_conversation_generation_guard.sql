REVOKE ALL ON public.ai_conversations, public.ai_messages, public.ai_service_state FROM anon;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.ai_service_state FROM authenticated;
ALTER TABLE public.ai_conversations ADD COLUMN generation_token uuid, ADD COLUMN generation_started_at timestamptz;
CREATE FUNCTION public.claim_ai_generation(p_conversation uuid, p_token uuid) RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
BEGIN
 UPDATE public.ai_conversations SET generation_token = p_token, generation_started_at = now() WHERE id = p_conversation AND user_id = auth.uid() AND generation_token IS NULL;
 RETURN FOUND;
END;
$$;
REVOKE ALL ON FUNCTION public.claim_ai_generation(uuid,uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.claim_ai_generation(uuid,uuid) TO authenticated, service_role;
CREATE FUNCTION public.release_ai_generation(p_conversation uuid, p_token uuid) RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
BEGIN
 UPDATE public.ai_conversations SET generation_token = NULL, generation_started_at = NULL WHERE id = p_conversation AND user_id = auth.uid() AND generation_token = p_token;
 RETURN FOUND;
END;
$$;
REVOKE ALL ON FUNCTION public.release_ai_generation(uuid,uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.release_ai_generation(uuid,uuid) TO authenticated, service_role;
CREATE FUNCTION public.change_ai_conversation(p_conversation uuid, p_action text, p_title text DEFAULT NULL) RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE c public.ai_conversations;
BEGIN
 SELECT * INTO c FROM public.ai_conversations WHERE id = p_conversation AND user_id = auth.uid() FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Private conversation unavailable'; END IF;
 IF c.generation_token IS NOT NULL THEN RAISE EXCEPTION 'Conversation is generating; stop it first'; END IF;
 IF p_action = 'clear' THEN DELETE FROM public.ai_messages WHERE conversation_id = p_conversation AND user_id = auth.uid(); UPDATE public.ai_conversations SET updated_at = now() WHERE id = p_conversation AND user_id = auth.uid();
 ELSIF p_action = 'delete' THEN DELETE FROM public.ai_conversations WHERE id = p_conversation AND user_id = auth.uid();
 ELSIF p_action = 'rename' AND length(btrim(p_title)) BETWEEN 1 AND 120 THEN UPDATE public.ai_conversations SET title = btrim(p_title), updated_at = now() WHERE id = p_conversation AND user_id = auth.uid();
 ELSE RAISE EXCEPTION 'Invalid conversation change'; END IF;
 RETURN true;
END;
$$;
REVOKE ALL ON FUNCTION public.change_ai_conversation(uuid,text,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.change_ai_conversation(uuid,text,text) TO authenticated, service_role;
COMMENT ON COLUMN public.ai_conversations.generation_token IS 'Owner-scoped generation mutex; released after request cancellation or final persistence. No automatic paid retry or timer abort. A crashed orphan requires explicit verified recovery.';