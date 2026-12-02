
CREATE TABLE public.tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL DEFAULT auth.uid()
        REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL CHECK (
        char_length(trim(title)) BETWEEN 1 AND 200
    ),
    description TEXT DEFAULT '',
    completed BOOLEAN NOT NULL DEFAULT FALSE,
    priority TEXT NOT NULL DEFAULT 'media'
        CHECK (priority IN ('baixa', 'media', 'alta')),
    due_date DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX tasks_user_id_idx
ON public.tasks(user_id);

ALTER TABLE public.tasks
ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.tasks FROM anon;

GRANT SELECT, INSERT, UPDATE, DELETE
ON public.tasks TO authenticated;

CREATE POLICY "Visualizar proprias tarefas"
ON public.tasks
FOR SELECT TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Adicionar proprias tarefas"
ON public.tasks
FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Editar proprias tarefas"
ON public.tasks
FOR UPDATE TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Excluir proprias tarefas"
ON public.tasks
FOR DELETE TO authenticated
USING (auth.uid() = user_id);
