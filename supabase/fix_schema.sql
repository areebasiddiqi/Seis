-- Fix existing database schema to allow null values for progressive form completion

-- Drop existing NOT NULL constraints that prevent saving partial applications
ALTER TABLE public.applications 
  ALTER COLUMN company_name DROP NOT NULL,
  ALTER COLUMN company_number DROP NOT NULL,
  ALTER COLUMN registered_address DROP NOT NULL,
  ALTER COLUMN scheme_type DROP NOT NULL,
  ALTER COLUMN funding_amount DROP NOT NULL,
  ALTER COLUMN share_class DROP NOT NULL;

-- Add validation check to ensure required fields are present when status is not 'draft'
-- This allows saving partial data during form completion but ensures completeness on submission
CREATE OR REPLACE FUNCTION validate_application_completeness()
RETURNS TRIGGER AS $$
BEGIN
  -- Only validate completeness when status is not 'draft'
  IF NEW.status != 'draft' THEN
    -- Check only essential fields for now
    IF NEW.company_name IS NULL OR NEW.company_name = '' OR
       NEW.company_number IS NULL OR NEW.company_number = '' OR 
       NEW.registered_address IS NULL OR NEW.registered_address = '' OR 
       NEW.scheme_type IS NULL THEN
      RAISE EXCEPTION 'Essential company details must be completed before submission';
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to validate completeness on update/insert
DROP TRIGGER IF EXISTS validate_application_trigger ON public.applications;
CREATE TRIGGER validate_application_trigger
  BEFORE INSERT OR UPDATE ON public.applications
  FOR EACH ROW
  EXECUTE FUNCTION validate_application_completeness();

-- Update any existing applications that might have null values in required fields
-- This is safe because we're only updating draft applications
UPDATE public.applications 
SET 
  company_name = COALESCE(company_name, ''),
  company_number = COALESCE(company_number, ''),
  registered_address = COALESCE(registered_address, ''),
  share_class = COALESCE(share_class, 'Ordinary Shares')
WHERE status = 'draft' AND (
  company_name IS NULL OR 
  company_number IS NULL OR 
  registered_address IS NULL OR 
  share_class IS NULL
);

-- Add submitted_at field if it doesn't exist
ALTER TABLE public.applications 
ADD COLUMN IF NOT EXISTS submitted_at TIMESTAMP WITH TIME ZONE;
