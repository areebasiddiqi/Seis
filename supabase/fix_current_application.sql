-- Fix the current application that's stuck with missing fields
-- This adds default values for missing required fields

UPDATE public.applications 
SET 
  funding_amount = COALESCE(funding_amount, 100000),
  funds_usage = COALESCE(funds_usage, 'trade'),
  trade_started = COALESCE(trade_started, true),
  share_class = COALESCE(share_class, 'Ordinary Shares'),
  has_term_sheet = COALESCE(has_term_sheet, false),
  uses_model_articles = COALESCE(uses_model_articles, true),
  is_subsidiary = COALESCE(is_subsidiary, false),
  has_subsidiaries = COALESCE(has_subsidiaries, false)
WHERE id = '135a7789-9ae8-42e7-8fa7-6f641245179b';

-- Also set any other applications that might be stuck
UPDATE public.applications 
SET 
  funding_amount = COALESCE(funding_amount, 100000),
  funds_usage = COALESCE(funds_usage, 'trade'),
  trade_started = COALESCE(trade_started, true),
  share_class = COALESCE(share_class, 'Ordinary Shares'),
  has_term_sheet = COALESCE(has_term_sheet, false),
  uses_model_articles = COALESCE(uses_model_articles, true),
  is_subsidiary = COALESCE(is_subsidiary, false),
  has_subsidiaries = COALESCE(has_subsidiaries, false)
WHERE status != 'draft' AND (
  funding_amount IS NULL OR
  funds_usage IS NULL OR
  trade_started IS NULL OR
  share_class IS NULL OR
  has_term_sheet IS NULL OR
  uses_model_articles IS NULL OR
  is_subsidiary IS NULL OR
  has_subsidiaries IS NULL
);
