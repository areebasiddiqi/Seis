'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import DashboardNav from '@/components/DashboardNav'
import StepIndicator from '@/components/ApplicationForm/StepIndicator'
import CompanyDetailsStep from '@/components/ApplicationForm/CompanyDetailsStep'
import TradeInformationStep from '@/components/ApplicationForm/TradeInformationStep'
import InvestmentHistoryStep from '@/components/ApplicationForm/InvestmentHistoryStep'
import SharesAndStructureStep from '@/components/ApplicationForm/SharesAndStructureStep'
import CompanyDetailsStep2 from '@/components/ApplicationForm/CompanyDetailsStep2'
import InvestorsStep from '@/components/ApplicationForm/InvestorsStep'
import DocumentsStep from '@/components/ApplicationForm/DocumentsStep'
import ReviewStep from '@/components/ApplicationForm/ReviewStep'
import { Application, Investor, Document } from '@/types'
import { ArrowLeft, Loader2 } from 'lucide-react'

const steps = [
  { id: 1, title: 'Company', description: 'Basic company information' },
  { id: 2, title: 'Trade', description: 'Trading and funding details' },
  { id: 3, title: 'Investment', description: 'Investment history' },
  { id: 4, title: 'Structure', description: 'Shares and company structure' },
  { id: 5, title: 'Details', description: 'Assets and banking' },
  { id: 6, title: 'Investors', description: 'Proposed investors' },
  { id: 7, title: 'Documents', description: 'Upload documents' },
  { id: 8, title: 'Review', description: 'Review and submit' },
]

export default function EditApplicationPage() {
  const router = useRouter()
  const params = useParams()
  const [currentStep, setCurrentStep] = useState(1)
  const [completedSteps, setCompletedSteps] = useState<number[]>([])
  const [user, setUser] = useState<any>(null)
  const [applicationId, setApplicationId] = useState<string>('')
  const [loading, setLoading] = useState(true)
  
  // Form data
  const [applicationData, setApplicationData] = useState<Partial<Application>>({})
  const [investors, setInvestors] = useState<Investor[]>([])
  const [documents, setDocuments] = useState<Document[]>([])
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    loadApplication()
  }, [])

  const loadApplication = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) {
        router.push('/login')
        return
      }

      setUser(user)
      
      const appId = params.id as string
      setApplicationId(appId)

      // Load application data
      const { data: application, error: appError } = await supabase
        .from('applications')
        .select('*')
        .eq('id', appId)
        .eq('user_id', user.id)
        .single()

      if (appError) {
        console.error('Error loading application:', appError)
        router.push('/dashboard')
        return
      }

      if (!application) {
        router.push('/dashboard')
        return
      }

      setApplicationData(application)

      // Load investors
      const { data: investorsData } = await supabase
        .from('investors')
        .select('*')
        .eq('application_id', appId)

      if (investorsData) {
        setInvestors(investorsData)
      }

      // Load documents
      const { data: documentsData } = await supabase
        .from('documents')
        .select('*')
        .eq('application_id', appId)

      if (documentsData) {
        setDocuments(documentsData)
      }

      // Determine completed steps based on data
      const completed: number[] = []
      if (application.company_name && application.company_number) completed.push(1)
      if (application.funding_amount) completed.push(2)
      if (application.received_past_investment !== null) completed.push(3)
      if (application.share_class) completed.push(4)
      if (application.total_employees !== null) completed.push(5)
      if (investorsData && investorsData.length > 0) completed.push(6)
      if (documentsData && documentsData.length > 0) completed.push(7)
      
      setCompletedSteps(completed)
    } catch (error) {
      console.error('Error loading application:', error)
      router.push('/dashboard')
    } finally {
      setLoading(false)
    }
  }

  const saveProgress = async (data: Partial<Application>) => {
    if (!user || !applicationId) return

    try {
      const applicationToSave = {
        ...applicationData,
        ...data,
        id: applicationId,
        user_id: user.id,
        status: 'draft' as const,
      }

      // Remove undefined values to avoid database errors
      const cleanedData = Object.fromEntries(
        Object.entries(applicationToSave).filter(([_, value]) => value !== undefined)
      )

      const { error } = await supabase
        .from('applications')
        .upsert(cleanedData)

      if (error) throw error

      setApplicationData(applicationToSave)
    } catch (error) {
      console.error('Error saving progress:', error)
    }
  }

  const handleStepComplete = (stepData: any) => {
    const newCompletedSteps = [...completedSteps]
    if (!newCompletedSteps.includes(currentStep)) {
      newCompletedSteps.push(currentStep)
      setCompletedSteps(newCompletedSteps)
    }

    // Save progress based on current step
    if (currentStep <= 5) {
      saveProgress(stepData)
    } else if (currentStep === 6) {
      // Investors handled separately
      setInvestors(stepData)
    } else if (currentStep === 7) {
      // Documents handled separately
      setDocuments(stepData)
    }

    // Move to next step
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleSubmit = async () => {
    setSubmitting(true)
    
    try {
      // Update application status to submitted
      const { error } = await supabase
        .from('applications')
        .update({ 
          status: 'submitted_to_hmrc',
          submitted_at: new Date().toISOString()
        })
        .eq('id', applicationId)

      if (error) throw error

      router.push(`/dashboard/applications/${applicationId}`)
    } catch (error) {
      console.error('Error submitting application:', error)
      alert('Failed to submit application. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <DashboardNav />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
            <span className="ml-3 text-lg text-gray-600">Loading application...</span>
          </div>
        </div>
      </div>
    )
  }

  const renderStep = () => {
    // Clean the data to convert null values to undefined for TypeScript compatibility
    const cleanedApplicationData = Object.fromEntries(
      Object.entries(applicationData).map(([key, value]) => [key, value === null ? undefined : value])
    )

    switch (currentStep) {
      case 1:
        return (
          <CompanyDetailsStep
            data={cleanedApplicationData}
            onNext={handleStepComplete}
            onBack={handleBack}
          />
        )
      case 2:
        return (
          <TradeInformationStep
            data={cleanedApplicationData}
            onNext={handleStepComplete}
            onBack={handleBack}
          />
        )
      case 3:
        return (
          <InvestmentHistoryStep
            data={cleanedApplicationData}
            onNext={handleStepComplete}
            onBack={handleBack}
          />
        )
      case 4:
        return (
          <SharesAndStructureStep
            data={cleanedApplicationData}
            onNext={handleStepComplete}
            onBack={handleBack}
          />
        )
      case 5:
        return (
          <CompanyDetailsStep2
            data={cleanedApplicationData}
            onNext={handleStepComplete}
            onBack={handleBack}
          />
        )
      case 6:
        return (
          <InvestorsStep
            data={{ ...cleanedApplicationData, investors }}
            applicationId={applicationId}
            onNext={handleStepComplete}
            onBack={handleBack}
          />
        )
      case 7:
        return (
          <DocumentsStep
            data={{ ...cleanedApplicationData, documents }}
            applicationId={applicationId}
            onNext={handleStepComplete}
            onBack={handleBack}
          />
        )
      case 8:
        return (
          <ReviewStep
            data={{ ...cleanedApplicationData, investors, documents }}
            onBack={handleBack}
            onSubmit={handleSubmit}
            submitting={submitting}
          />
        )
      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardNav />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <button
            onClick={() => router.push('/dashboard')}
            className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            Back to Dashboard
          </button>
          <h1 className="text-3xl font-bold text-gray-900">Edit Application</h1>
          <p className="text-gray-600 mt-2">
            Continue editing your Advance Assurance application
          </p>
        </div>

        <StepIndicator
          steps={steps}
          currentStep={currentStep}
          completedSteps={completedSteps}
          onStepClick={setCurrentStep}
        />

        <div className="mt-8 bg-white rounded-lg shadow-sm p-6">
          {renderStep()}
        </div>
      </div>
    </div>
  )
}
