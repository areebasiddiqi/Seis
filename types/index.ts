export type ApplicationStatus = 'draft' | 'in_review' | 'approved' | 'rejected' | 'submitted_to_hmrc'

export type SchemeType = 'SEIS' | 'EIS'

export type FundsUsage = 'trade' | 'rd'

export type InvestorType = 'angel' | 'vc' | 'institutional' | 'other'

export type DocumentType = 
  | 'pitch_deck'
  | 'business_plan'
  | 'bank_statement'
  | 'filed_accounts'
  | 'group_structure_diagram'
  | 'engagement_letter'
  | 'other'

export interface Profile {
  id: string
  email: string
  full_name: string | null
  company_name: string | null
  created_at: string
  updated_at: string
}

export interface Application {
  id: string
  user_id: string
  status: ApplicationStatus
  
  // Company Details
  company_name: string
  company_number: string
  utr_number: string | null
  registered_address: string
  
  // Scheme Selection
  scheme_type: SchemeType[]
  
  // Risk to Capital
  risk_to_capital_statement: string | null
  
  // Trade Information
  funds_usage: FundsUsage | null
  trade_started: boolean | null
  trade_start_date: string | null
  trade_details: string | null
  
  // Past Investment
  received_past_investment: boolean
  received_seis_investment: boolean
  received_eis_investment: boolean
  received_state_aid: boolean
  past_investment_details: string | null
  
  // Funding Details
  funding_amount: number
  funds_use_description: string | null
  
  // Share Information
  share_class: string
  has_term_sheet: boolean
  uses_model_articles: boolean
  
  // EIS Specific
  first_commercial_sale_date: string | null
  within_seven_years: boolean | null
  condition_type: 'A' | 'B' | null
  
  // Group Structure
  is_subsidiary: boolean
  has_subsidiaries: boolean
  group_structure_details: string | null
  
  // Assets and Employees
  gross_assets_value: number | null
  employee_count: number | null
  
  // Non-UK Company
  is_uk_incorporated: boolean
  non_uk_address: string | null
  uk_permanent_establishment_address: string | null
  
  // Banking
  has_filed_accounts: boolean
  has_bank_statement: boolean
  has_bank_account: boolean
  
  // Agent Appointment
  agent_appointed: boolean
  agent_appointment_date: string | null
  
  created_at: string
  updated_at: string
}

export interface Investor {
  id: string
  application_id: string
  investor_type: InvestorType
  investor_name: string
  investor_address: string | null
  investment_amount: number | null
  engagement_letter_url: string | null
  created_at: string
}

export interface Document {
  id: string
  application_id: string
  document_type: DocumentType
  file_name: string
  file_url: string
  file_size: number | null
  uploaded_at: string
}

export interface ApplicationNote {
  id: string
  application_id: string
  note_type: 'internal' | 'review' | 'hmrc'
  note_text: string
  created_by: string | null
  created_at: string
}
