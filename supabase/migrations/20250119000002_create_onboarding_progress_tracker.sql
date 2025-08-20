-- Migration to create minimal onboarding progress tracking
-- Only tracks the step progress, not the data (which goes directly to profiles table)

-- Create a simple onboarding_progress table
CREATE TABLE IF NOT EXISTS public.onboarding_progress (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    current_step INTEGER NOT NULL DEFAULT 0,
    completed_steps TEXT[] DEFAULT '{}',
    started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE
);

-- Create index for performance
CREATE INDEX idx_onboarding_progress_completed_at ON public.onboarding_progress(completed_at) WHERE completed_at IS NULL;

-- Enable RLS
ALTER TABLE public.onboarding_progress ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own onboarding progress" ON public.onboarding_progress
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own onboarding progress" ON public.onboarding_progress
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own onboarding progress" ON public.onboarding_progress
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own onboarding progress" ON public.onboarding_progress
    FOR DELETE USING (auth.uid() = user_id);

-- Function to update onboarding step progress
CREATE OR REPLACE FUNCTION public.update_onboarding_progress(
    p_current_step INTEGER,
    p_completed_steps TEXT[] DEFAULT NULL
)
RETURNS public.onboarding_progress
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_user_id UUID;
    v_result public.onboarding_progress;
BEGIN
    v_user_id := auth.uid();

    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Not authenticated';
    END IF;

    INSERT INTO public.onboarding_progress (
        user_id,
        current_step,
        completed_steps,
        last_updated_at
    ) VALUES (
        v_user_id,
        p_current_step,
        COALESCE(p_completed_steps, '{}'),
        NOW()
    )
    ON CONFLICT (user_id) DO UPDATE SET
        current_step = p_current_step,
        completed_steps = COALESCE(p_completed_steps, onboarding_progress.completed_steps),
        last_updated_at = NOW()
    RETURNING * INTO v_result;

    RETURN v_result;
END;
$$;

-- Function to get onboarding progress
CREATE OR REPLACE FUNCTION public.get_onboarding_progress()
RETURNS TABLE (
    current_step INTEGER,
    completed_steps TEXT[],
    started_at TIMESTAMP WITH TIME ZONE,
    last_updated_at TIMESTAMP WITH TIME ZONE
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN QUERY
    SELECT
        op.current_step,
        op.completed_steps,
        op.started_at,
        op.last_updated_at
    FROM public.onboarding_progress op
    WHERE op.user_id = auth.uid();
END;
$$;

-- Function to mark onboarding as complete
CREATE OR REPLACE FUNCTION public.complete_onboarding()
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    UPDATE public.onboarding_progress
    SET
        completed_at = NOW(),
        last_updated_at = NOW()
    WHERE user_id = auth.uid()
    AND completed_at IS NULL;

    RETURN FOUND;
END;
$$;

-- Function to clear onboarding progress (for testing)
CREATE OR REPLACE FUNCTION public.clear_onboarding_progress()
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    DELETE FROM public.onboarding_progress
    WHERE user_id = auth.uid();

    RETURN TRUE;
END;
$$;

-- Trigger to update the last_updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_onboarding_progress_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.last_updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_onboarding_progress_timestamp
    BEFORE UPDATE ON public.onboarding_progress
    FOR EACH ROW
    EXECUTE FUNCTION public.update_onboarding_progress_timestamp();

-- Grant permissions
GRANT ALL ON public.onboarding_progress TO authenticated;
GRANT EXECUTE ON FUNCTION public.update_onboarding_progress TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_onboarding_progress TO authenticated;
GRANT EXECUTE ON FUNCTION public.complete_onboarding TO authenticated;
GRANT EXECUTE ON FUNCTION public.clear_onboarding_progress TO authenticated;

-- Add helpful comments
COMMENT ON TABLE public.onboarding_progress IS 'Tracks only the step progress during onboarding. Actual profile data is saved directly to the profiles table.';
COMMENT ON FUNCTION public.update_onboarding_progress IS 'Updates which step the user is on in the onboarding flow';
COMMENT ON FUNCTION public.get_onboarding_progress IS 'Gets the current onboarding step for resuming';
COMMENT ON FUNCTION public.complete_onboarding IS 'Marks onboarding as finished';
