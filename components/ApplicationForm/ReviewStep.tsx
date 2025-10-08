'use client'

import { useState } from 'react'
import { CheckCircle, AlertCircle, FileText, Users, Building, DollarSign } from 'lucide-react'
import { Application, Investor, Document } from '@/types'
import { formatCurrency, formatDate } from '@/lib/utils'

interface ReviewStepProps {
  data: Partial<any>
  onBack: () => void
  onSubmit: () => Promise<void>
  submitting: boolean
}

export default function ReviewStep({ 
  data, 
  onSubmit, 
  onBack, 
  submitting 
}: ReviewStepProps) {
  const [agentConsent, setAgentConsent] = useState(false)
  const [dataAccuracy, setDataAccuracy] = useState(false)

  const canSubmit = agentConsent && dataAccuracy && !submitting

  const applicationData = data
  const investors = data.investors || []
  const documents = data.documents || []

  const requiredDocuments = ['pitch_deck', 'business_plan']
  const hasAllRequiredDocs = requiredDocuments.every(type => 
    documents.some((doc: any) => doc.document_type === type)
  )

  const totalInvestment = investors.reduce((sum: any, inv: any) => sum + (inv.investment_amount || 0), 0)
  const investmentCoverage = applicationData.funding_amount ? 
    (totalInvestment / applicationData.funding_amount) * 100 : 0

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Review & Submit</h2>
        <p className="text-gray-600">
          Please review your application details before submission. Once submitted, we'll review your application within 3-5 business days.
        </p>
      </div>

      {/* Application Summary */}
      <div className="space-y-6">
        {/* Company Information */}
        <div className="card">
          <div className="flex items-center mb-4">
            <Building className="h-6 w-6 text-primary-600 mr-2" />
            <h3 className="text-lg font-semibold text-gray-900">Company Information</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-500">Company Name</p>
              <p className="font-medium">{applicationData.company_name}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Company Number</p>
              <p className="font-medium">{applicationData.company_number}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">UTR Number</p>
              <p className="font-medium">{applicationData.utr_number || 'Not provided'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Scheme Type</p>
              <p className="font-medium">{applicationData.scheme_type?.join(', ')}</p>
            </div>
          </div>
        </div>

        {/* Funding Information */}
        <div className="card">
          <div className="flex items-center mb-4">
            <DollarSign className="h-6 w-6 text-primary-600 mr-2" />
            <h3 className="text-lg font-semibold text-gray-900">Funding Information</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-500">Funding Amount</p>
              <p className="font-medium">{formatCurrency(applicationData.funding_amount || 0)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Funds Usage</p>
              <p className="font-medium">
                {applicationData.funds_usage === 'trade' ? 'Trade' : 'Research & Development'}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Trade Started</p>
              <p className="font-medium">
                {applicationData.trade_started ? 'Yes' : 'No'}
                {applicationData.trade_start_date && ` (${formatDate(applicationData.trade_start_date)})`}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Share Class</p>
              <p className="font-medium">{applicationData.share_class}</p>
            </div>
          </div>
        </div>

        {/* Company Assets & Structure */}
        <div className="card">
          <div className="flex items-center mb-4">
            <Building className="h-6 w-6 text-primary-600 mr-2" />
            <h3 className="text-lg font-semibold text-gray-900">Assets & Structure</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-500">Gross Assets</p>
              <p className="font-medium">{formatCurrency(applicationData.gross_assets_value || 0)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Employee Count</p>
              <p className="font-medium">{applicationData.employee_count}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">UK Incorporated</p>
              <p className="font-medium">{applicationData.is_uk_incorporated ? 'Yes' : 'No'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Group Structure</p>
              <p className="font-medium">
                {applicationData.is_subsidiary || applicationData.has_subsidiaries ? 'Yes' : 'No'}
              </p>
            </div>
          </div>
        </div>

        {/* Investors */}
        <div className="card">
          <div className="flex items-center mb-4">
            <Users className="h-6 w-6 text-primary-600 mr-2" />
            <h3 className="text-lg font-semibold text-gray-900">Proposed Investors</h3>
          </div>
          {investors.length > 0 ? (
            <>
              <div className="space-y-3 mb-4">
                {investors.map((investor: any, index: number) => (
                  <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium">{investor.investor_name}</p>
                      <p className="text-sm text-gray-600 capitalize">{investor.investor_type}</p>
                    </div>
                    <p className="font-medium">{formatCurrency(investor.investment_amount || 0)}</p>
                  </div>
                ))}
              </div>
              <div className="border-t pt-3">
                <div className="flex justify-between items-center">
                  <span className="font-medium">Total Investment Coverage:</span>
                  <span className="font-bold text-lg">
                    {formatCurrency(totalInvestment)} ({investmentCoverage.toFixed(1)}%)
                  </span>
                </div>
              </div>
            </>
          ) : (
            <p className="text-gray-600">No investor details required (previous SEIS/EIS investment)</p>
          )}
        </div>

        {/* Documents */}
        <div className="card">
          <div className="flex items-center mb-4">
            <FileText className="h-6 w-6 text-primary-600 mr-2" />
            <h3 className="text-lg font-semibold text-gray-900">Uploaded Documents</h3>
          </div>
          <div className="space-y-2">
            {documents.map((doc: any, index: number) => (
              <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                <div className="flex items-center">
                  <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                  <span className="text-sm font-medium capitalize">
                    {doc.document_type.replace('_', ' ')}
                  </span>
                </div>
                <span className="text-sm text-gray-600">{doc.file_name}</span>
              </div>
            ))}
          </div>
          {!hasAllRequiredDocs && (
            <div className="flex items-center mt-3 p-3 bg-red-50 rounded-lg">
              <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
              <span className="text-sm text-red-700">Missing required documents</span>
            </div>
          )}
        </div>

        {/* Consent and Declarations */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Declarations</h3>
          <div className="space-y-4">
            <div className="flex items-start">
              <input
                type="checkbox"
                id="agent-consent"
                checked={agentConsent}
                onChange={(e) => setAgentConsent(e.target.checked)}
                className="mt-1 h-4 w-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
              />
              <label htmlFor="agent-consent" className="ml-3 text-sm text-gray-700">
                I hereby appoint the platform as my agent to submit this application and correspond 
                with HMRC on my behalf regarding this Advance Assurance application.
              </label>
            </div>
            <div className="flex items-start">
              <input
                type="checkbox"
                id="data-accuracy"
                checked={dataAccuracy}
                onChange={(e) => setDataAccuracy(e.target.checked)}
                className="mt-1 h-4 w-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
              />
              <label htmlFor="data-accuracy" className="ml-3 text-sm text-gray-700">
                I confirm that all information provided in this application is accurate and complete 
                to the best of my knowledge. I understand that providing false information may result 
                in the rejection of my application.
              </label>
            </div>
          </div>
        </div>

        {/* Next Steps */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="text-lg font-medium text-blue-900 mb-2">What happens next?</h3>
          <div className="text-blue-800 text-sm space-y-2">
            <p>1. <strong>Review (3-5 days):</strong> Our S-EIS team will review your application</p>
            <p>2. <strong>Feedback:</strong> We'll provide comments and request any necessary changes</p>
            <p>3. <strong>HMRC Submission:</strong> Once approved, we'll submit to HMRC on your behalf</p>
            <p>4. <strong>HMRC Response (15-45 days):</strong> HMRC will review and provide their decision</p>
          </div>
        </div>
      </div>

      <div className="flex justify-between pt-6">
        <button type="button" onClick={onBack} className="btn-outline">
          Back
        </button>
        <button 
          type="button" 
          onClick={onSubmit}
          disabled={!canSubmit}
          className="btn-primary"
        >
          {submitting ? 'Submitting...' : 'Submit Application'}
        </button>
      </div>
    </div>
  )
}
