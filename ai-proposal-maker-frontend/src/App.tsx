import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { FileText, Users, Brain, BarChart3, MessageSquare, Menu, X, Sparkles, Zap, ArrowRight } from 'lucide-react'
import SmartDocumentUpload from './components/SmartDocumentUpload/SmartDocumentUpload'
import CustomerIntelligenceHub from './components/CustomerIntelligenceHub/CustomerIntelligenceHub'
import AIPoweredProposalGeneration from './components/AIPoweredProposalGeneration/AIPoweredProposalGeneration'
import VisualFinancialComponents from './components/VisualFinancialComponents/VisualFinancialComponents'
import CollaborationReviewSystem from './components/CollaborationReviewSystem/CollaborationReviewSystem'
import './App.css'

function App() {
  const [activeTab, setActiveTab] = useState('proposals')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const tabs = [
    { id: 'proposals', label: 'AI Proposals', icon: Brain, color: 'text-primary-600', description: 'Generate smart proposals with AI', gradient: 'from-primary-500 to-secondary-500' },
    { id: 'documents', label: 'Documents', icon: FileText, color: 'text-secondary-600', description: 'Upload & analyze RFPs', gradient: 'from-secondary-500 to-accent-500' },
    { id: 'customers', label: 'Customers', icon: Users, color: 'text-accent-600', description: 'Customer intelligence hub', gradient: 'from-accent-500 to-primary-500' },
    { id: 'visuals', label: 'Visuals', icon: BarChart3, color: 'text-primary-600', description: 'Charts & pricing tools', gradient: 'from-primary-500 to-secondary-500' },
    { id: 'collaboration', label: 'Review', icon: MessageSquare, color: 'text-secondary-600', description: 'Team collaboration', gradient: 'from-secondary-500 to-accent-500' },
  ]


  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/30">
      {/* Modern Header */}
      <header className="bg-white/90 backdrop-blur-lg border-b border-slate-200/60 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-3 sm:py-4">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-r from-primary-500 to-secondary-500 p-2 sm:p-2.5 rounded-xl shadow-lg">
                <Sparkles className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
              </div>
              <div>
                <h1 className="text-lg sm:text-xl lg:text-2xl font-bold text-slate-900">ProposalAI</h1>
                <p className="text-xs text-slate-600 hidden sm:block">AI-powered proposal generation</p>
              </div>
            </div>
            
            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center space-x-1">
              {tabs.map((tab) => {
                const Icon = tab.icon
                return (
                  <Button
                    key={tab.id}
                    variant={activeTab === tab.id ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setActiveTab(tab.id)}
                    className={`touch-target transition-all duration-200 ${
                      activeTab === tab.id 
                        ? `bg-gradient-to-r ${tab.gradient} text-white shadow-md hover:shadow-lg` 
                        : `${tab.color} hover:bg-slate-100/80`
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="hidden xl:inline ml-2">{tab.label}</span>
                  </Button>
                )
              })}
            </nav>

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="sm"
              className="lg:hidden touch-target"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white/95 backdrop-blur-md border-t border-slate-200/60 animate-slide-in">
            <div className="px-4 py-3 space-y-1">
              {tabs.map((tab) => {
                const Icon = tab.icon
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id)
                      setMobileMenuOpen(false)
                    }}
                    className={`mobile-nav-item w-full text-left ${
                      activeTab === tab.id
                        ? 'mobile-nav-item active bg-gradient-to-r from-primary-50 to-secondary-50 border border-primary-200'
                        : 'hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="h-5 w-5 flex-shrink-0" />
                    <div className="flex-1">
                      <div className="font-medium text-sm">{tab.label}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{tab.description}</div>
                    </div>
                    <ArrowRight className="h-4 w-4 text-slate-400" />
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8">
        {/* Hero Section for AI Proposals */}
        {activeTab === 'proposals' && (
          <div className="mb-6 sm:mb-8 text-center animate-fade-in">
            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-primary-50 to-secondary-50 text-primary-700 px-4 py-2 rounded-full text-sm font-medium mb-4 border border-primary-200">
              <Zap className="h-4 w-4" />
              <span>AI-Powered Generation</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 mb-3">
              Create Winning Proposals
            </h2>
            <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto px-4">
              Transform your RFPs into compelling proposals with AI-powered insights and professional templates
            </p>
          </div>
        )}

        {/* Tab Content Cards */}
        <div className="space-y-4 sm:space-y-6">
          {activeTab === 'proposals' && (
            <Card className="mobile-card shadow-lg border-0 bg-white/80 backdrop-blur-sm animate-fade-in">
              <CardHeader className="pb-3 sm:pb-4">
                <div className="flex items-center gap-3">
                  <div className={`bg-gradient-to-r ${tabs.find(t => t.id === 'proposals')?.gradient} p-2 rounded-lg shadow-md`}>
                    <Brain className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-lg sm:text-xl">AI Proposal Generation</CardTitle>
                    <CardDescription className="text-slate-600 text-sm">
                      Generate intelligent proposals using advanced AI technology
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="px-4 sm:px-6">
                <AIPoweredProposalGeneration />
              </CardContent>
            </Card>
          )}

          {activeTab === 'documents' && (
            <Card className="mobile-card shadow-lg border-0 bg-white/80 backdrop-blur-sm animate-fade-in">
              <CardHeader className="pb-3 sm:pb-4">
                <div className="flex items-center gap-3">
                  <div className={`bg-gradient-to-r ${tabs.find(t => t.id === 'documents')?.gradient} p-2 rounded-lg shadow-md`}>
                    <FileText className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-lg sm:text-xl">Smart Document Upload</CardTitle>
                    <CardDescription className="text-slate-600 text-sm">
                      Upload and analyze RFP documents with AI-powered insights
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="px-4 sm:px-6">
                <SmartDocumentUpload />
              </CardContent>
            </Card>
          )}

          {activeTab === 'customers' && (
            <Card className="mobile-card shadow-lg border-0 bg-white/80 backdrop-blur-sm animate-fade-in">
              <CardHeader className="pb-3 sm:pb-4">
                <div className="flex items-center gap-3">
                  <div className={`bg-gradient-to-r ${tabs.find(t => t.id === 'customers')?.gradient} p-2 rounded-lg shadow-md`}>
                    <Users className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-lg sm:text-xl">Customer Intelligence Hub</CardTitle>
                    <CardDescription className="text-slate-600 text-sm">
                      Manage customer profiles and personalize your proposals
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="px-4 sm:px-6">
                <CustomerIntelligenceHub />
              </CardContent>
            </Card>
          )}

          {activeTab === 'visuals' && (
            <Card className="mobile-card shadow-lg border-0 bg-white/80 backdrop-blur-sm animate-fade-in">
              <CardHeader className="pb-3 sm:pb-4">
                <div className="flex items-center gap-3">
                  <div className={`bg-gradient-to-r ${tabs.find(t => t.id === 'visuals')?.gradient} p-2 rounded-lg shadow-md`}>
                    <BarChart3 className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-lg sm:text-xl">Visual & Financial Components</CardTitle>
                    <CardDescription className="text-slate-600 text-sm">
                      Create charts, timelines, and pricing calculators
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="px-4 sm:px-6">
                <VisualFinancialComponents />
              </CardContent>
            </Card>
          )}

          {activeTab === 'collaboration' && (
            <Card className="mobile-card shadow-lg border-0 bg-white/80 backdrop-blur-sm animate-fade-in">
              <CardHeader className="pb-3 sm:pb-4">
                <div className="flex items-center gap-3">
                  <div className={`bg-gradient-to-r ${tabs.find(t => t.id === 'collaboration')?.gradient} p-2 rounded-lg shadow-md`}>
                    <MessageSquare className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-lg sm:text-xl">Collaboration & Review</CardTitle>
                    <CardDescription className="text-slate-600 text-sm">
                      Collaborate with your team and manage proposal reviews
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="px-4 sm:px-6">
                <CollaborationReviewSystem />
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  )
}

export default App
