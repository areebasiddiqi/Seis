'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const companyDetailsSchema = z.object({
  company_name: z.string().min(1, 'Company name is required'),
  company_number: z.string().min(1, 'Company number is required'),
  utr_number: z.string().optional(),
  registered_address: z.string().min(1, 'Registered address is required'),
  scheme_type: z.array(z.enum(['SEIS', 'EIS'])).min(1, 'Select at least one scheme'),
  risk_to_capital_statement: z.string().min(1, 'Risk to capital statement is required'),
})

type CompanyDetailsData = z.infer<typeof companyDetailsSchema>

interface CompanyDetailsStepProps {
  data: Partial<CompanyDetailsData>
  onNext: (data: CompanyDetailsData) => void
  onBack?: () => void
}

export default function CompanyDetailsStep({ data, onNext, onBack }: CompanyDetailsStepProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<CompanyDetailsData>({
    resolver: zodResolver(companyDetailsSchema),
    defaultValues: {
      ...data,
      risk_to_capital_statement: data.risk_to_capital_statement || 
        'The risk to capital requirement has been met, see our attached Business Plan for details',
    },
  })

  const schemeTypes = watch('scheme_type') || []

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Company Details</h2>
        <p className="text-gray-600">
          Please provide your company information and select the scheme you're applying for.
        </p>
      </div>

      <form onSubmit={handleSubmit(onNext)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="label">Company Name *</label>
            <input
              {...register('company_name')}
              className="input-field"
              placeholder="Enter your company name"
            />
            {errors.company_name && (
              <p className="text-red-600 text-sm mt-1">{errors.company_name.message}</p>
            )}
          </div>

          <div>
            <label className="label">Company Number *</label>
            <input
              {...register('company_number')}
              className="input-field"
              placeholder="e.g., 12345678"
            />
            {errors.company_number && (
              <p className="text-red-600 text-sm mt-1">{errors.company_number.message}</p>
            )}
          </div>
        </div>

        <div>
          <label className="label">UTR Number</label>
          <input
            {...register('utr_number')}
            className="input-field"
            placeholder="Enter UTR number (if available)"
          />
          <p className="text-sm text-gray-500 mt-1">
            You can complete the application without UTR, but it's required before HMRC submission.
          </p>
        </div>

        <div>
          <label className="label">Registered Address *</label>
          <textarea
            {...register('registered_address')}
            rows={3}
            className="input-field"
            placeholder="Enter your company's registered address"
          />
          {errors.registered_address && (
            <p className="text-red-600 text-sm mt-1">{errors.registered_address.message}</p>
          )}
        </div>

        <div>
          <label className="label">Scheme Type *</label>
          <div className="space-y-3">
            <div className="flex items-start">
              <input
                type="checkbox"
                value="SEIS"
                {...register('scheme_type')}
                className="mt-1 h-4 w-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
              />
              <div className="ml-3">
                <label className="text-sm font-medium text-gray-700">SEIS (Seed Enterprise Investment Scheme)</label>
                <p className="text-sm text-gray-500">For funding up to £150,000</p>
              </div>
            </div>
            <div className="flex items-start">
              <input
                type="checkbox"
                value="EIS"
                {...register('scheme_type')}
                className="mt-1 h-4 w-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
              />
              <div className="ml-3">
                <label className="text-sm font-medium text-gray-700">EIS (Enterprise Investment Scheme)</label>
                <p className="text-sm text-gray-500">For funding above £150,000 (up to £15 million)</p>
              </div>
            </div>
          </div>
          {errors.scheme_type && (
            <p className="text-red-600 text-sm mt-1">{errors.scheme_type.message}</p>
          )}
        </div>

        <div>
          <label className="label">Risk to Capital Statement *</label>
          <textarea
            {...register('risk_to_capital_statement')}
            rows={3}
            className="input-field"
            placeholder="Explain how the risk to capital requirement is met"
          />
          <p className="text-sm text-gray-500 mt-1">
            HMRC requires confirmation that genuine entrepreneurial risk exists.
          </p>
          {errors.risk_to_capital_statement && (
            <p className="text-red-600 text-sm mt-1">{errors.risk_to_capital_statement.message}</p>
          )}
        </div>

        <div className="flex justify-between pt-6">
          {onBack && (
            <button type="button" onClick={onBack} className="btn-outline">
              Back
            </button>
          )}
          <button type="submit" className="btn-primary ml-auto">
            Continue
          </button>
        </div>
      </form>
    </div>
  )
}
