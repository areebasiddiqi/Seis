'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import DashboardNav from '@/components/DashboardNav'
import { 
  FileText, 
  Users, 
  Building, 
  DollarSign, 
  Calendar, 
  Download,
  Edit,
  Clock,
  CheckCircle,
  XCircle,
  Send
} from 'lucide-react'
import { Application, Investor, Document } from '@/types'
import { formatCurrency, formatDate } from '@/lib/utils'

interface ApplicationViewPageProps {
  params: { id: string }
}

export default function ApplicationViewPage({ params }: ApplicationViewPageProps) {
  const router = useRouter()
  const [application, setApplication] = useState<Application | null>(null)
  const [investors, setInvestors] = useState<Investor[]>([])
  const [documents, setDocuments] = useState<Document[]>([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<any>(null)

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
    loadApplication(params.id, user.id)
  }

  const loadApplication = async (applicationId: string, userId: string) => {
    try {
      // Load application
      const { data: appData, error: appError } = await supabase
        .from('applications')
        .select('*')
        .eq('id', applicationId)
        .eq('user_id', userId)
        .single()

      if (appError) throw appError
      setApplication(appData)

      // Load investors
      const { data: investorData, error: investorError } = await supabase
        .from('investors')
        .select('*')
        .eq('application_id', applicationId)

      if (investorError) throw investorError
      setInvestors(investorData || [])

      // Load documents
      const { data: documentData, error: documentError } = await supabase
        .from('documents')
        .select('*')
        .eq('application_id', applicationId)

      if (documentError) throw documentError
      setDocuments(documentData || [])

    } catch (error) {
      console.error('Error loading application:', error)
      router.push('/dashboard')
    } finally {
      setLoading(false)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'draft':
        return <Clock className="h-6 w-6 text-gray-500" />
      case 'in_review':
        return <FileText className="h-6 w-6 text-blue-500" />
      case 'approved':
        return <CheckCircle className="h-6 w-6 text-green-500" />
      case 'rejected':
        return <XCircle className="h-6 w-6 text-red-500" />
      case 'submitted_to_hmrc':
        return <Send className="h-6 w-6 text-purple-500" />
      default:
        return <FileText className="h-6 w-6 text-gray-500" />
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'draft':
        return 'Draft'
      case 'in_review':
        return 'In Review'
      case 'approved':
        return 'Approved'
      case 'rejected':
        return 'Rejected'
      case 'submitted_to_hmrc':
        return 'Submitted to HMRC'
      default:
        return status
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft':
        return 'bg-gray-100 text-gray-800'
      case 'in_review':
        return 'bg-blue-100 text-blue-800'
      case 'approved':
        return 'bg-green-100 text-green-800'
      case 'rejected':
        return 'bg-red-100 text-red-800'
      case 'submitted_to_hmrc':
        return 'bg-purple-100 text-purple-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const downloadDocument = async (document: Document) => {
    try {
      const { data, error } = await supabase.storage
        .from('application-documents')
        .download(document.file_url.split('/').pop()!)

      if (error) throw error

      const url = URL.createObjectURL(data)
      const a = document.createElement('a')
      a.href = url
      a.download = document.file_name
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Error downloading document:', error)
      alert('Error downloading document')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <DashboardNav />
        <div className="flex items-center justify-center h-96">
          <div className="text-gray-600">Loading...</div>
        </div>
      </div>
    )
  }

  if (!application) {
    return (
      <div className="min-h-screen bg-gray-50">
        <DashboardNav />
        <div className="flex items-center justify-center h-96">
          <div className="text-gray-600">Application not found</div>
        </div>
      </div>
    )
  }

  const totalInvestment = investors.reduce((sum, inv) => sum + (inv.investment_amount || 0), 0)

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardNav />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex justify-between items-start mb-8">
          <div>
            <div className="flex items-center mb-2">
              {getStatusIcon(application.status)}
              <h1 className="text-3xl font-bold text-gray-900 ml-3">
                {application.company_name}
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(application.status)}`}>
                {getStatusText(application.status)}
              </span>
              <span className="text-gray-600">
                Created {formatDate(application.created_at)}
              </span>
            </div>
          </div>
          {application.status === 'draft' && (
            <button
              onClick={() => router.push(`/dashboard/applications/${application.id}/edit`)}
              className="btn-primary flex items-center"
            >
              <Edit className="h-5 w-5 mr-2" />
              Continue Editing
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Company Information */}
            <div className="card">
              <div className="flex items-center mb-4">
                <Building className="h-6 w-6 text-primary-600 mr-2" />
                <h3 className="text-lg font-semibold text-gray-900">Company Information</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Company Number</p>
                  <p className="font-medium">{application.company_number}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">UTR Number</p>
                  <p className="font-medium">{application.utr_number || 'Not provided'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Scheme Type</p>
                  <p className="font-medium">{application.scheme_type.join(', ')}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">UK Incorporated</p>
                  <p className="font-medium">{application.is_uk_incorporated ? 'Yes' : 'No'}</p>
                </div>
              </div>
              <div className="mt-4">
                <p className="text-sm text-gray-500">Registered Address</p>
                <p className="font-medium">{application.registered_address}</p>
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
                  <p className="font-medium text-xl">{formatCurrency(application.funding_amount)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Funds Usage</p>
                  <p className="font-medium">
                    {application.funds_usage === 'trade' ? 'Trade' : 'Research & Development'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Trade Started</p>
                  <p className="font-medium">
                    {application.trade_started ? 'Yes' : 'No'}
                    {application.trade_start_date && ` (${formatDate(application.trade_start_date)})`}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Share Class</p>
                  <p className="font-medium">{application.share_class}</p>
                </div>
              </div>
              {application.funds_use_description && (
                <div className="mt-4">
                  <p className="text-sm text-gray-500">Funds Use Description</p>
                  <p className="font-medium">{application.funds_use_description}</p>
                </div>
              )}
            </div>

            {/* Assets & Structure */}
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Assets & Structure</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Gross Assets</p>
                  <p className="font-medium">{formatCurrency(application.gross_assets_value || 0)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Employee Count</p>
                  <p className="font-medium">{application.employee_count}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Has Subsidiaries</p>
                  <p className="font-medium">{application.has_subsidiaries ? 'Yes' : 'No'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Is Subsidiary</p>
                  <p className="font-medium">{application.is_subsidiary ? 'Yes' : 'No'}</p>
                </div>
              </div>
            </div>

            {/* Investors */}
            {investors.length > 0 && (
              <div className="card">
                <div className="flex items-center mb-4">
                  <Users className="h-6 w-6 text-primary-600 mr-2" />
                  <h3 className="text-lg font-semibold text-gray-900">Proposed Investors</h3>
                </div>
                <div className="space-y-3">
                  {investors.map((investor, index) => (
                    <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium">{investor.investor_name}</p>
                        <p className="text-sm text-gray-600 capitalize">{investor.investor_type}</p>
                      </div>
                      <p className="font-medium">{formatCurrency(investor.investment_amount || 0)}</p>
                    </div>
                  ))}
                </div>
                <div className="border-t mt-4 pt-3">
                  <div className="flex justify-between items-center">
                    <span className="font-medium">Total Investment:</span>
                    <span className="font-bold text-lg">{formatCurrency(totalInvestment)}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Timeline */}
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Application Timeline</h3>
              <div className="space-y-4">
                <div className="flex items-center">
                  <div className="flex-shrink-0 w-2 h-2 bg-primary-600 rounded-full"></div>
                  <div className="ml-3">
                    <p className="text-sm font-medium">Application Created</p>
                    <p className="text-xs text-gray-500">{formatDate(application.created_at)}</p>
                  </div>
                </div>
                {application.status !== 'draft' && (
                  <div className="flex items-center">
                    <div className="flex-shrink-0 w-2 h-2 bg-blue-600 rounded-full"></div>
                    <div className="ml-3">
                      <p className="text-sm font-medium">Submitted for Review</p>
                      <p className="text-xs text-gray-500">{formatDate(application.updated_at)}</p>
                    </div>
                  </div>
                )}
                {application.agent_appointed && (
                  <div className="flex items-center">
                    <div className="flex-shrink-0 w-2 h-2 bg-green-600 rounded-full"></div>
                    <div className="ml-3">
                      <p className="text-sm font-medium">Agent Appointed</p>
                      <p className="text-xs text-gray-500">
                        {application.agent_appointment_date && formatDate(application.agent_appointment_date)}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Documents */}
            <div className="card">
              <div className="flex items-center mb-4">
                <FileText className="h-6 w-6 text-primary-600 mr-2" />
                <h3 className="text-lg font-semibold text-gray-900">Documents</h3>
              </div>
              <div className="space-y-2">
                {documents.map((doc, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <div>
                      <p className="text-sm font-medium capitalize">
                        {doc.document_type.replace('_', ' ')}
                      </p>
                      <p className="text-xs text-gray-600">{doc.file_name}</p>
                    </div>
                    <button
                      onClick={() => downloadDocument(doc)}
                      className="text-primary-600 hover:text-primary-800"
                    >
                      <Download className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Stats */}
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Stats</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Documents</span>
                  <span className="font-medium">{documents.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Investors</span>
                  <span className="font-medium">{investors.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Last Updated</span>
                  <span className="font-medium">{formatDate(application.updated_at)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
