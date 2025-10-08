'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const companyDetailsSchema2 = z.object({
  gross_assets_value: z.number().min(0, 'Assets value must be positive'),
  employee_count: z.number().min(1, 'Must have at least 1 employee (directors count)'),
  is_uk_incorporated: z.enum(['true', 'false'], { required_error: 'Please select an option' }),
  non_uk_address: z.string().optional(),
  uk_permanent_establishment_address: z.string().optional(),
  has_filed_accounts: z.enum(['true', 'false'], { required_error: 'Please select an option' }),
  has_bank_statement: z.enum(['true', 'false'], { required_error: 'Please select an option' }),
  has_bank_account: z.enum(['true', 'false'], { required_error: 'Please select an option' }),
})

type CompanyDetailsData2 = z.infer<typeof companyDetailsSchema2>

interface CompanyDetailsStep2Props {
  data: Partial<any>
  onNext: (data: any) => void
  onBack: () => void
}

export default function CompanyDetailsStep2({ data, onNext, onBack }: CompanyDetailsStep2Props) {
  const schemeTypes = data.scheme_type || []
  const isEisApplication = Array.isArray(schemeTypes) && schemeTypes.includes('EIS')

  const handleFormSubmit = (formData: CompanyDetailsData2) => {
    // Convert strings back to booleans for database
    const processedData = {
      ...formData,
      is_uk_incorporated: formData.is_uk_incorporated === 'true',
      has_filed_accounts: formData.has_filed_accounts === 'true',
      has_bank_statement: formData.has_bank_statement === 'true',
      has_bank_account: formData.has_bank_account === 'true',
    }
    onNext(processedData)
  }

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<CompanyDetailsData2>({
    resolver: zodResolver(companyDetailsSchema2),
    defaultValues: {
      gross_assets_value: data.gross_assets_value || 0,
      employee_count: data.employee_count || 1,
      is_uk_incorporated: data.is_uk_incorporated !== undefined ? String(data.is_uk_incorporated) as 'true' | 'false' : 'true',
      non_uk_address: data.non_uk_address || '',
      uk_permanent_establishment_address: data.uk_permanent_establishment_address || '',
      has_filed_accounts: data.has_filed_accounts !== undefined ? String(data.has_filed_accounts) as 'true' | 'false' : undefined,
      has_bank_statement: data.has_bank_statement !== undefined ? String(data.has_bank_statement) as 'true' | 'false' : undefined,
      has_bank_account: data.has_bank_account !== undefined ? String(data.has_bank_account) as 'true' | 'false' : 'true',
    },
  })

  const isUkIncorporated = watch('is_uk_incorporated') === 'true'
  const hasFiledAccounts = watch('has_filed_accounts') === 'true'
  const hasBankStatement = watch('has_bank_statement') === 'true'
  const hasBankAccount = watch('has_bank_account') === 'true'
  const maxAssets = isEisApplication ? 15000000 : 200000

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Assets, Employees & Banking</h2>
        <p className="text-gray-600">
          Information about your company's assets, employees, and banking arrangements.
        </p>
      </div>

      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <h3 className="text-lg font-medium text-yellow-900 mb-2">Asset Limits</h3>
          <p className="text-yellow-800 text-sm">
            SEIS: Gross assets must be less than £200,000<br />
            EIS: Gross assets must be less than £15,000,000
          </p>
        </div>

        <div>
          <label className="label">Gross Assets Value (£) *</label>
          <input
            type="number"
            {...register('gross_assets_value', { setValueAs: (value) => parseFloat(value) || 0 })}
            className="input-field"
            placeholder="e.g., 50000"
            min="0"
            step="1"
          />
          <p className="text-sm text-gray-500 mt-1">
            Total value of your company's assets before any deductions.
            Maximum: £{maxAssets.toLocaleString()} for {schemeTypes.join('/')}.
          </p>
          {errors.gross_assets_value && (
            <p className="text-red-600 text-sm mt-1">{errors.gross_assets_value.message}</p>
          )}
        </div>

        <div>
          <label className="label">Number of Employees *</label>
          <input
            type="number"
            {...register('employee_count', { setValueAs: (value) => parseInt(value) || 0 })}
            className="input-field"
            placeholder="e.g., 3"
            min="1"
            step="1"
          />
          <p className="text-sm text-gray-500 mt-1">
            Include all employees on payroll. Company directors count as employees. 
            For part-time employees, combine into full-time equivalents.
          </p>
          {errors.employee_count && (
            <p className="text-red-600 text-sm mt-1">{errors.employee_count.message}</p>
          )}
        </div>

        <div>
          <label className="label">Company Incorporation</label>
          <div className="space-y-3">
            <div className="flex items-center">
              <input
                type="radio"
                value="true"
                {...register('is_uk_incorporated')}
                className="h-4 w-4 text-primary-600 border-gray-300 focus:ring-primary-500"
              />
              <label className="ml-3 text-sm font-medium text-gray-700">UK Incorporated</label>
            </div>
            <div className="flex items-center">
              <input
                type="radio"
                value="false"
                {...register('is_uk_incorporated')}
                className="h-4 w-4 text-primary-600 border-gray-300 focus:ring-primary-500"
              />
              <label className="ml-3 text-sm font-medium text-gray-700">Non-UK Incorporated</label>
            </div>
          </div>
          {errors.is_uk_incorporated && (
            <p className="text-red-600 text-sm mt-1">{errors.is_uk_incorporated.message}</p>
          )}
        </div>

        {!isUkIncorporated && (
          <>
            <div>
              <label className="label">Non-UK Registered Business Address</label>
              <textarea
                {...register('non_uk_address')}
                rows={3}
                className="input-field"
                placeholder="Enter your non-UK registered business address"
              />
            </div>

            <div>
              <label className="label">UK Permanent Establishment Address</label>
              <textarea
                {...register('uk_permanent_establishment_address')}
                rows={3}
                className="input-field"
                placeholder="Enter your UK permanent establishment address"
              />
              <p className="text-sm text-gray-500 mt-1">
                Non-UK companies must have a permanent establishment in the UK for S-EIS eligibility.
              </p>
            </div>
          </>
        )}

        <div>
          <label className="label">Have you filed accounts with Companies House?</label>
          <div className="space-y-3">
            <div className="flex items-center">
              <input
                type="radio"
                value="true"
                {...register('has_filed_accounts')}
                className="h-4 w-4 text-primary-600 border-gray-300 focus:ring-primary-500"
              />
              <label className="ml-3 text-sm font-medium text-gray-700">Yes</label>
            </div>
            <div className="flex items-center">
              <input
                type="radio"
                value="false"
                {...register('has_filed_accounts')}
                className="h-4 w-4 text-primary-600 border-gray-300 focus:ring-primary-500"
              />
              <label className="ml-3 text-sm font-medium text-gray-700">No</label>
            </div>
          </div>
          {errors.has_filed_accounts && (
            <p className="text-red-600 text-sm mt-1">{errors.has_filed_accounts.message}</p>
          )}
        </div>

        <div>
          <label className="label">Do you have bank statements available?</label>
          <div className="space-y-3">
            <div className="flex items-center">
              <input
                type="radio"
                value="true"
                {...register('has_bank_statement')}
                className="h-4 w-4 text-primary-600 border-gray-300 focus:ring-primary-500"
              />
              <label className="ml-3 text-sm font-medium text-gray-700">Yes</label>
            </div>
            <div className="flex items-center">
              <input
                type="radio"
                value="false"
                {...register('has_bank_statement')}
                className="h-4 w-4 text-primary-600 border-gray-300 focus:ring-primary-500"
              />
              <label className="ml-3 text-sm font-medium text-gray-700">No</label>
            </div>
          </div>
          {errors.has_bank_statement && (
            <p className="text-red-600 text-sm mt-1">{errors.has_bank_statement.message}</p>
          )}
        </div>

        <div>
          <label className="label">Does your company have a bank account?</label>
          <div className="space-y-3">
            <div className="flex items-center">
              <input
                type="radio"
                value="true"
                {...register('has_bank_account')}
                className="h-4 w-4 text-primary-600 border-gray-300 focus:ring-primary-500"
              />
              <label className="ml-3 text-sm font-medium text-gray-700">Yes</label>
            </div>
            <div className="flex items-center">
              <input
                type="radio"
                value="false"
                {...register('has_bank_account')}
                className="h-4 w-4 text-primary-600 border-gray-300 focus:ring-primary-500"
              />
              <label className="ml-3 text-sm font-medium text-gray-700">No</label>
            </div>
          </div>
          {errors.has_bank_account && (
            <p className="text-red-600 text-sm mt-1">{errors.has_bank_account.message}</p>
          )}
        </div>

        {(!hasFiledAccounts && !hasBankStatement && !hasBankAccount) && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-blue-800 text-sm">
              It's common for early-stage companies not to have these documents yet. 
              This won't prevent you from applying for Advance Assurance.
            </p>
          </div>
        )}

        <div className="flex justify-between pt-6">
          <button type="button" onClick={onBack} className="btn-outline">
            Back
          </button>
          <button type="submit" className="btn-primary">
            Continue
          </button>
        </div>
      </form>
    </div>
  )
}
