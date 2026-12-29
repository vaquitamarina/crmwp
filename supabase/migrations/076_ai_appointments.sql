-- ============================================================
-- 076_ai_appointments.sql — appointment requests as an account setting
--
-- The feature used to work only when a tag and a pipeline with exact
-- names existed. The switch now lives here, and so do the ids of the
-- tag and pipeline, so renaming them breaks nothing.
-- ============================================================

ALTER TABLE ai_configs
  ADD COLUMN IF NOT EXISTS appointments_enabled BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS appointment_tag_id UUID REFERENCES tags(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS appointment_pipeline_id UUID REFERENCES pipelines(id) ON DELETE SET NULL;

-- Accounts whose own prompt already teaches the marker keep working.
UPDATE ai_configs
SET appointments_enabled = true
WHERE system_prompt LIKE '%[[CITA%';
