'use client'

import { useState, useRef } from 'react'
import { Upload, File, X, CheckCircle } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { Document, DocumentType } from '@/types'

interface DocumentsStepProps {
  data: Partial<any>
  applicationId: string
  onNext: (data: any) => void
  onBack: () => void
}

const requiredDocuments: { type: DocumentType; label: string; description: string }[] = [
  {
    type: 'pitch_deck',
    label: 'Pitch Deck',
    description: 'Your company presentation (PDF, PPT, or PPTX)'
  },
  {
    type: 'business_plan',
    label: 'Business Plan',
    description: 'Detailed business plan document (PDF or DOC)'
  }
]

const optionalDocuments: { type: DocumentType; label: string; description: string }[] = [
  {
    type: 'bank_statement',
    label: 'Bank Statement',
    description: 'Recent bank statement (if no filed accounts)'
  },
  {
    type: 'filed_accounts',
    label: 'Filed Accounts',
    description: 'Accounts filed with Companies House'
  },
  {
    type: 'group_structure_diagram',
    label: 'Group Structure Diagram',
    description: 'Visual representation of company structure'
  },
  {
    type: 'engagement_letter',
    label: 'Engagement Letters',
    description: 'Letters from VCs or institutional investors'
  }
]

export default function DocumentsStep({ 
  data, 
  applicationId, 
  onNext, 
  onBack 
}: DocumentsStepProps) {
  const [documents, setDocuments] = useState<Document[]>(data.documents || [])
  const schemeTypes = data.scheme_type || []
  const hasGroupStructure = data.is_subsidiary || data.has_subsidiaries
  const [uploading, setUploading] = useState<{ [key: string]: boolean }>({})
  const [errors, setErrors] = useState<{ [key: string]: string }>({})
  const fileInputRefs = useRef<{ [key: string]: HTMLInputElement | null }>({})

  const uploadDocument = async (file: File, documentType: DocumentType) => {
    setUploading(prev => ({ ...prev, [documentType]: true }))
    setErrors(prev => ({ ...prev, [documentType]: '' }))

    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const fileExt = file.name.split('.').pop()
      const fileName = `${user.id}/${applicationId}/${documentType}_${Date.now()}.${fileExt}`

      const { error: uploadError } = await supabase.storage
        .from('application-documents')
        .upload(fileName, file)

      if (uploadError) throw uploadError

      const { data: { publicUrl } } = supabase.storage
        .from('application-documents')
        .getPublicUrl(fileName)

      const newDocument: Document = {
        id: crypto.randomUUID(),
        application_id: applicationId,
        document_type: documentType,
        file_name: file.name,
        file_url: publicUrl,
        file_size: file.size,
        uploaded_at: new Date().toISOString()
      }

      // Remove existing document of same type
      const updatedDocuments = documents.filter(doc => doc.document_type !== documentType)
      updatedDocuments.push(newDocument)
      setDocuments(updatedDocuments)

    } catch (error: any) {
      setErrors(prev => ({ ...prev, [documentType]: error.message }))
    } finally {
      setUploading(prev => ({ ...prev, [documentType]: false }))
    }
  }

  const removeDocument = async (documentId: string, documentType: DocumentType) => {
    const document = documents.find(doc => doc.id === documentId)
    if (!document) return

    try {
      // Extract file path from URL
      const urlParts = document.file_url.split('/')
      const fileName = urlParts[urlParts.length - 1]
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const filePath = `${user.id}/${applicationId}/${fileName}`

      await supabase.storage
        .from('application-documents')
        .remove([filePath])

      setDocuments(prev => prev.filter(doc => doc.id !== documentId))
    } catch (error: any) {
      setErrors(prev => ({ ...prev, [documentType]: error.message }))
    }
  }

  const handleFileSelect = (documentType: DocumentType) => {
    const input = fileInputRefs.current[documentType]
    if (input) {
      input.click()
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, documentType: DocumentType) => {
    const file = e.target.files?.[0]
    if (file) {
      // Validate file type
      const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation']
      
      if (!allowedTypes.includes(file.type)) {
        setErrors(prev => ({ ...prev, [documentType]: 'Please upload a PDF, DOC, DOCX, PPT, or PPTX file' }))
        return
      }

      // Validate file size (10MB max)
      if (file.size > 10 * 1024 * 1024) {
        setErrors(prev => ({ ...prev, [documentType]: 'File size must be less than 10MB' }))
        return
      }

      uploadDocument(file, documentType)
    }
  }

  const getDocumentByType = (type: DocumentType) => {
    return documents.find(doc => doc.document_type === type)
  }

  const isDocumentRequired = (type: DocumentType) => {
    if (requiredDocuments.some(doc => doc.type === type)) return true
    if (type === 'group_structure_diagram' && hasGroupStructure) return true
    return false
  }

  const allRequiredDocumentsUploaded = () => {
    const required = requiredDocuments.map(doc => doc.type)
    if (hasGroupStructure) required.push('group_structure_diagram')
    
    return required.every(type => getDocumentByType(type))
  }

  const allDocuments = [...requiredDocuments]
  if (hasGroupStructure) {
    allDocuments.push(optionalDocuments.find(doc => doc.type === 'group_structure_diagram')!)
  }
  allDocuments.push(...optionalDocuments.filter(doc => doc.type !== 'group_structure_diagram'))

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Upload Documents</h2>
        <p className="text-gray-600">
          Upload the required documents for your application. All documents will be reviewed before submission to HMRC.
        </p>
      </div>

      <div className="space-y-6">
        {allDocuments.map((docInfo) => {
          const document = getDocumentByType(docInfo.type)
          const isRequired = isDocumentRequired(docInfo.type)
          const isUploading = uploading[docInfo.type]
          const error = errors[docInfo.type]

          return (
            <div key={docInfo.type} className="border border-gray-200 rounded-lg p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 flex items-center">
                    {docInfo.label}
                    {isRequired && <span className="text-red-500 ml-1">*</span>}
                  </h3>
                  <p className="text-sm text-gray-600">{docInfo.description}</p>
                </div>
                {document && (
                  <CheckCircle className="h-6 w-6 text-green-500" />
                )}
              </div>

              {document ? (
                <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex items-center">
                    <File className="h-5 w-5 text-green-600 mr-2" />
                    <div>
                      <p className="text-sm font-medium text-green-900">{document.file_name}</p>
                      <p className="text-xs text-green-700">
                        {(document.file_size! / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => removeDocument(document.id, docInfo.type)}
                    className="text-red-600 hover:text-red-800"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              ) : (
                <div>
                  <input
                    ref={el => { fileInputRefs.current[docInfo.type] = el }}
                    type="file"
                    accept=".pdf,.doc,.docx,.ppt,.pptx"
                    onChange={(e) => handleFileChange(e, docInfo.type)}
                    className="hidden"
                  />
                  <button
                    onClick={() => handleFileSelect(docInfo.type)}
                    disabled={isUploading}
                    className="w-full border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-primary-400 transition-colors disabled:opacity-50"
                  >
                    <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-600">
                      {isUploading ? 'Uploading...' : 'Click to upload or drag and drop'}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      PDF, DOC, DOCX, PPT, PPTX (max 10MB)
                    </p>
                  </button>
                </div>
              )}

              {error && (
                <p className="text-red-600 text-sm mt-2">{error}</p>
              )}
            </div>
          )
        })}
      </div>

      {!allRequiredDocumentsUploaded() && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mt-6">
          <p className="text-yellow-800 text-sm">
            <strong>Required documents missing:</strong> Please upload all required documents before proceeding.
          </p>
        </div>
      )}

      <div className="flex justify-between pt-6">
        <button type="button" onClick={onBack} className="btn-outline">
          Back
        </button>
        <button 
          type="button" 
          onClick={() => onNext(documents)}
          disabled={!allRequiredDocumentsUploaded()}
          className="btn-primary"
        >
          Continue
        </button>
      </div>
    </div>
  )
}
