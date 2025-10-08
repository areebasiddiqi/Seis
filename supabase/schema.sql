-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  company_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create applications table
CREATE TABLE IF NOT EXISTS public.applications (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'in_review', 'approved', 'rejected', 'submitted_to_hmrc')),
  
  -- Company Details
  company_name TEXT,
  company_number TEXT,
  utr_number TEXT,
  registered_address TEXT,
  
  -- Scheme Selection
  scheme_type TEXT[] CHECK (scheme_type <@ ARRAY['SEIS', 'EIS']),
  
  -- Risk to Capital
  risk_to_capital_statement TEXT,
  
  -- Trade Information
  funds_usage TEXT CHECK (funds_usage IN ('trade', 'rd')),
  trade_started BOOLEAN,
  trade_start_date DATE,
  trade_details TEXT,
  
  -- Past Investment
  received_past_investment BOOLEAN DEFAULT false,
  received_seis_investment BOOLEAN DEFAULT false,
  received_eis_investment BOOLEAN DEFAULT false,
  received_state_aid BOOLEAN DEFAULT false,
  past_investment_details TEXT,
  
  -- Funding Details
  funding_amount DECIMAL(15, 2),
  funds_use_description TEXT,
  
  -- Share Information
  share_class TEXT,
  has_term_sheet BOOLEAN DEFAULT false,
  uses_model_articles BOOLEAN DEFAULT true,
  
  -- EIS Specific
  first_commercial_sale_date DATE,
  within_seven_years BOOLEAN,
  condition_type TEXT CHECK (condition_type IN ('A', 'B', NULL)),
  
  -- Group Structure
  is_subsidiary BOOLEAN DEFAULT false,
  has_subsidiaries BOOLEAN DEFAULT false,
  group_structure_details TEXT,
  
  -- Assets and Employees
  gross_assets_value DECIMAL(15, 2),
  employee_count INTEGER,
  
  -- Non-UK Company
  is_uk_incorporated BOOLEAN DEFAULT true,
  non_uk_address TEXT,
  uk_permanent_establishment_address TEXT,
  
  -- Banking
  has_filed_accounts BOOLEAN DEFAULT false,
  has_bank_statement BOOLEAN DEFAULT false,
  has_bank_account BOOLEAN DEFAULT true,
  
  -- Agent Appointment
  agent_appointed BOOLEAN DEFAULT false,
  agent_appointment_date TIMESTAMP WITH TIME ZONE,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  submitted_at TIMESTAMP WITH TIME ZONE
);

-- Create investors table
CREATE TABLE IF NOT EXISTS public.investors (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  application_id UUID REFERENCES public.applications(id) ON DELETE CASCADE NOT NULL,
  investor_type TEXT CHECK (investor_type IN ('angel', 'vc', 'institutional', 'other')),
  investor_name TEXT NOT NULL,
  investor_address TEXT,
  investment_amount DECIMAL(15, 2),
  engagement_letter_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create documents table
CREATE TABLE IF NOT EXISTS public.documents (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  application_id UUID REFERENCES public.applications(id) ON DELETE CASCADE NOT NULL,
  document_type TEXT NOT NULL CHECK (document_type IN (
    'pitch_deck',
    'business_plan',
    'bank_statement',
    'filed_accounts',
    'group_structure_diagram',
    'engagement_letter',
    'other'
  )),
  file_name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_size INTEGER,
  uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create application_notes table for review comments
CREATE TABLE IF NOT EXISTS public.application_notes (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  application_id UUID REFERENCES public.applications(id) ON DELETE CASCADE NOT NULL,
  note_type TEXT CHECK (note_type IN ('internal', 'review', 'hmrc')),
  note_text TEXT NOT NULL,
  created_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.investors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.application_notes ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Applications policies
CREATE POLICY "Users can view own applications" ON public.applications
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own applications" ON public.applications
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own applications" ON public.applications
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own applications" ON public.applications
  FOR DELETE USING (auth.uid() = user_id);

-- Investors policies
CREATE POLICY "Users can view investors for own applications" ON public.investors
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.applications
      WHERE applications.id = investors.application_id
      AND applications.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert investors for own applications" ON public.investors
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.applications
      WHERE applications.id = investors.application_id
      AND applications.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update investors for own applications" ON public.investors
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.applications
      WHERE applications.id = investors.application_id
      AND applications.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete investors for own applications" ON public.investors
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM public.applications
      WHERE applications.id = investors.application_id
      AND applications.user_id = auth.uid()
    )
  );

-- Documents policies
CREATE POLICY "Users can view documents for own applications" ON public.documents
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.applications
      WHERE applications.id = documents.application_id
      AND applications.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert documents for own applications" ON public.documents
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.applications
      WHERE applications.id = documents.application_id
      AND applications.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete documents for own applications" ON public.documents
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM public.applications
      WHERE applications.id = documents.application_id
      AND applications.user_id = auth.uid()
    )
  );

-- Application notes policies
CREATE POLICY "Users can view notes for own applications" ON public.application_notes
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.applications
      WHERE applications.id = application_notes.application_id
      AND applications.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert notes for own applications" ON public.application_notes
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.applications
      WHERE applications.id = application_notes.application_id
      AND applications.user_id = auth.uid()
    )
  );

-- Create storage bucket for documents
INSERT INTO storage.buckets (id, name, public)
VALUES ('application-documents', 'application-documents', false)
ON CONFLICT DO NOTHING;

-- Storage policies
CREATE POLICY "Users can upload documents for own applications"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'application-documents' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can view own documents"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'application-documents' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can delete own documents"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'application-documents' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add triggers for updated_at
CREATE TRIGGER set_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER set_applications_updated_at
  BEFORE UPDATE ON public.applications
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();
