# Advance Assurance Application Platform

A comprehensive web application for applying for SEIS/EIS Advance Assurance, built with Next.js and Supabase. This platform streamlines the complex process of applying for UK tax relief schemes, providing a user-friendly interface with expert guidance throughout the application process.

## Features

### 🚀 **Complete Application Process**
- **Multi-step Form**: Guided 8-step application process covering all HMRC requirements
- **Real-time Validation**: Form validation with helpful error messages and guidance
- **Auto-save**: Progress is automatically saved as you complete each step
- **Document Upload**: Secure file upload with support for PDF, DOC, PPT formats

### 📊 **Application Management**
- **Dashboard**: Overview of all applications with status tracking
- **Status Tracking**: Real-time updates on application progress (Draft → In Review → Approved → Submitted to HMRC)
- **Document Management**: Upload, view, and download application documents
- **Investor Management**: Add and manage proposed investor information

### 🔐 **Security & Authentication**
- **Secure Authentication**: Powered by Supabase Auth
- **Row Level Security**: Data isolation ensuring users only see their own applications
- **Encrypted Storage**: All documents stored securely in Supabase Storage
- **GDPR Compliant**: Built with privacy and data protection in mind

### 💼 **SEIS/EIS Compliance**
- **Scheme Validation**: Automatic validation of SEIS (£150k) and EIS (£15M) limits
- **HMRC Requirements**: All forms comply with current HMRC requirements
- **Expert Guidance**: Built-in help text and guidance based on SeedLegals expertise
- **Document Requirements**: Automatic document requirement detection based on application details

## Technology Stack

- **Frontend**: Next.js 14 with TypeScript
- **Backend**: Supabase (PostgreSQL + Auth + Storage)
- **Styling**: Tailwind CSS
- **Forms**: React Hook Form with Zod validation
- **Icons**: Lucide React
- **File Upload**: Supabase Storage with direct upload

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Supabase account

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd advance-assurance-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up Supabase**
   - Create a new Supabase project at [supabase.com](https://supabase.com)
   - Copy your project URL and anon key
   - Run the SQL schema from `supabase/schema.sql` in your Supabase SQL editor

4. **Configure environment variables**
   ```bash
   cp .env.local.example .env.local
   ```
   
   Update `.env.local` with your Supabase credentials:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Application Flow

### 1. **Company Details**
- Basic company information (name, number, address)
- Scheme selection (SEIS/EIS)
- Risk to capital statement

### 2. **Trade Information**
- Funding usage (Trade vs R&D)
- Trading status and start date
- Funding amount and usage description

### 3. **Investment History**
- Previous SEIS/EIS investments
- State aid and grants received
- Investment details disclosure

### 4. **Shares & Structure**
- Share class information
- Company structure (subsidiaries, group)
- EIS seven-year rule compliance

### 5. **Company Details (Extended)**
- Assets and employee information
- UK incorporation status
- Banking and accounts information

### 6. **Proposed Investors**
- Investor details and types
- Investment amounts
- 25% minimum coverage validation

### 7. **Document Upload**
- Required documents (Pitch deck, Business plan)
- Optional documents (Bank statements, Group structure)
- Secure file storage

### 8. **Review & Submit**
- Complete application review
- Agent appointment consent
- Final submission to review team

## Database Schema

The application uses a comprehensive PostgreSQL schema with the following main tables:

- **profiles**: User account information
- **applications**: Main application data
- **investors**: Proposed investor information
- **documents**: Uploaded document metadata
- **application_notes**: Review comments and notes

All tables include Row Level Security (RLS) policies to ensure data privacy.

## File Structure

```
├── app/                    # Next.js app directory
│   ├── dashboard/         # Dashboard pages
│   ├── login/            # Authentication pages
│   └── globals.css       # Global styles
├── components/           # React components
│   ├── ApplicationForm/  # Multi-step form components
│   ├── AuthForm.tsx     # Authentication form
│   └── DashboardNav.tsx # Navigation component
├── lib/                 # Utility libraries
│   ├── supabase.ts     # Supabase client
│   └── utils.ts        # Helper functions
├── types/              # TypeScript type definitions
├── supabase/          # Database schema
└── public/            # Static assets
```

## Key Features Explained

### Multi-Step Form System
The application uses a sophisticated multi-step form system that:
- Saves progress automatically
- Validates each step before proceeding
- Shows completion status with visual indicators
- Allows navigation between completed steps

### Document Management
- Secure upload to Supabase Storage
- File type and size validation
- Automatic document requirement detection
- Download functionality for uploaded files

### Investor Management
- Support for different investor types (Angel, VC, Institutional)
- Investment amount tracking
- Minimum coverage validation (25% of funding amount)
- Conditional requirements based on previous investments

### Status Tracking
Applications progress through defined statuses:
- **Draft**: Being completed by user
- **In Review**: Submitted for expert review
- **Approved**: Ready for HMRC submission
- **Submitted to HMRC**: Sent to HMRC for decision
- **Rejected**: Requires changes

## Deployment

The application is ready for deployment on platforms like Vercel, Netlify, or any Node.js hosting service.

### Environment Variables for Production
Ensure all environment variables are set in your production environment:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:
- Check the documentation in this README
- Review the inline help text throughout the application
- Contact the development team

## Acknowledgments

- Built based on SeedLegals' Advance Assurance application process
- Designed to meet HMRC requirements for SEIS/EIS applications
- Incorporates best practices for UK startup funding applications
