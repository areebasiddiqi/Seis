'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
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

export default function NewApplicationPage() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(1)
  const [completedSteps, setCompletedSteps] = useState<number[]>([])
  const [user, setUser] = useState<any>(null)
  const [applicationId, setApplicationId] = useState<string>('')
  
  // Form data
  const [applicationData, setApplicationData] = useState<Partial<Application>>({})
  const [investors, setInvestors] = useState<Investor[]>([])
  const [documents, setDocuments] = useState<Document[]>([])
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    checkUser()
  }, [])

  const checkUser = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      router.push('/login')
      return
    }

    setUser(user)
    
    // Create a draft application
    const newApplicationId = crypto.randomUUID()
    setApplicationId(newApplicationId)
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
      setInvestors(stepData)
    } else if (currentStep === 7) {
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
    if (!user || !applicationId) return

    setSubmitting(true)
    try {
      // Save final application data
      const finalApplication = {
        ...applicationData,
        status: 'in_review' as const,
        agent_appointed: true,
        agent_appointment_date: new Date().toISOString(),
      }

      const { error: appError } = await supabase
        .from('applications')
        .upsert(finalApplication)

      if (appError) throw appError

      // Save investors
      if (investors.length > 0) {
        const investorsToSave = investors.map(inv => ({
          ...inv,
          application_id: applicationId,
        }))

        const { error: invError } = await supabase
          .from('investors')
          .upsert(investorsToSave)

        if (invError) throw invError
      }

      // Save documents
      if (documents.length > 0) {
        const documentsToSave = documents.map(doc => ({
          ...doc,
          application_id: applicationId,
        }))

        const { error: docError } = await supabase
          .from('documents')
          .upsert(documentsToSave)

        if (docError) throw docError
      }

      // Redirect to application view
      router.push(`/dashboard/applications/${applicationId}`)
    } catch (error) {
      console.error('Error submitting application:', error)
      alert('Error submitting application. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <DashboardNav />
        <div className="flex items-center justify-center h-96">
          <div className="text-gray-600">Loading...</div>
        </div>
      </div>
    )
  }

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <CompanyDetailsStep
            data={applicationData}
            onNext={handleStepComplete}
          />
        )
      case 2:
        return (
          <TradeInformationStep
            data={applicationData}
            onNext={handleStepComplete}
            onBack={handleBack}
          />
        )
      case 3:
        return (
          <InvestmentHistoryStep
            data={applicationData}
            onNext={handleStepComplete}
            onBack={handleBack}
          />
        )
      case 4:
        return (
          <SharesAndStructureStep
            data={applicationData}
            schemeTypes={applicationData.scheme_type || []}
            onNext={handleStepComplete}
            onBack={handleBack}
          />
        )
      case 5:
        return (
          <CompanyDetailsStep2
            data={applicationData}
            schemeTypes={applicationData.scheme_type || []}
            onNext={handleStepComplete}
            onBack={handleBack}
          />
        )
      case 6:
        return (
          <InvestorsStep
            data={investors}
            fundingAmount={applicationData.funding_amount || 0}
            hasReceivedSeisEis={applicationData.received_seis_investment || applicationData.received_eis_investment || false}
            onNext={handleStepComplete}
            onBack={handleBack}
          />
        )
      case 7:
        return (
          <DocumentsStep
            data={documents}
            applicationId={applicationId}
            schemeTypes={applicationData.scheme_type || []}
            hasGroupStructure={applicationData.is_subsidiary || applicationData.has_subsidiaries || false}
            onNext={handleStepComplete}
            onBack={handleBack}
          />
        )
      case 8:
        return (
          <ReviewStep
            applicationData={applicationData}
            investors={investors}
            documents={documents}
            onSubmit={handleSubmit}
            onBack={handleBack}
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
      
      <StepIndicator
        steps={steps}
        currentStep={currentStep}
        completedSteps={completedSteps}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {renderCurrentStep()}
      </div>
    </div>
  )
}
