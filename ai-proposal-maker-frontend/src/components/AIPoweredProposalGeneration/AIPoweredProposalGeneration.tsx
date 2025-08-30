import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { Brain, Wand2, Download, Edit, Save, Loader2 } from 'lucide-react';
import { apiService } from '../../lib/api';
import { Proposal, CustomerProfile, ProposalGenerationResult } from '../../types';

const AIPoweredProposalGeneration: React.FC = () => {
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [customerProfiles, setCustomerProfiles] = useState<CustomerProfile[]>([]);
  const [selectedProfile, setSelectedProfile] = useState<string>('');
  const [requirements, setRequirements] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [generationResult, setGenerationResult] = useState<ProposalGenerationResult | null>(null);
  const [editingProposal, setEditingProposal] = useState<Proposal | null>(null);
  const [editContent, setEditContent] = useState('');
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      const [proposalsData, profilesData] = await Promise.all([
        apiService.getProposals(),
        apiService.getCustomerProfiles()
      ]);
      setProposals(proposalsData);
      setCustomerProfiles(profilesData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleGenerateProposal = async () => {
    if (!requirements.trim()) {
      setError('Please enter requirements for the proposal');
      return;
    }

    setIsGenerating(true);
    setGenerationProgress(0);
    setError(null);
    setGenerationResult(null);

    try {
      setGenerationProgress(25);
      
      const selectedCustomerProfile = selectedProfile && selectedProfile !== 'none'
        ? customerProfiles.find(p => p.id.toString() === selectedProfile)?.profile_data 
        : undefined;

      setGenerationProgress(50);
      
      const response = await apiService.generateProposal({
        requirements,
        customer_profile: selectedCustomerProfile
      });

      setGenerationProgress(75);
      setGenerationResult(response.generation_result);
      setGenerationProgress(100);
      
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate proposal');
    } finally {
      setIsGenerating(false);
      setGenerationProgress(0);
    }
  };

  const handleEditProposal = (proposal: Proposal) => {
    setEditingProposal(proposal);
    setEditContent(proposal.content);
  };

  const handleSaveEdit = async () => {
    if (!editingProposal) return;

    try {
      await apiService.updateProposal(editingProposal.id, {
        content: editContent
      });
      setEditingProposal(null);
      setEditContent('');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save proposal');
    }
  };

  const handleDownloadProposal = (proposal: Proposal) => {
    const element = document.createElement('a');
    const file = new Blob([proposal.content], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `${proposal.title.replace(/\s+/g, '_')}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <Card className="border-primary-200 bg-gradient-to-br from-primary-50/50 to-secondary-50/50">
        <CardHeader className="pb-3 sm:pb-4">
          <CardTitle className="flex items-center gap-2 text-primary-700">
            <Wand2 className="h-5 w-5" />
            Generate New Proposal
          </CardTitle>
          <CardDescription className="text-sm">
            Use AI to create comprehensive proposals based on your requirements
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="mobile-form-stack">
            <div className="space-y-2">
              <Label htmlFor="customer-select" className="text-sm font-medium">Customer Profile (Optional)</Label>
              <Select value={selectedProfile} onValueChange={setSelectedProfile}>
                <SelectTrigger className="touch-target">
                  <SelectValue placeholder="Select a customer profile for personalization" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No specific customer</SelectItem>
                  {customerProfiles.map((profile) => (
                    <SelectItem key={profile.id} value={profile.id.toString()}>
                      {profile.profile_data.company_name || `Profile ${profile.id}`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="requirements" className="text-sm font-medium">Requirements & Specifications</Label>
            <Textarea
              id="requirements"
              placeholder="Enter the project requirements, RFP details, or specifications that the proposal should address..."
              value={requirements}
              onChange={(e) => setRequirements(e.target.value)}
              rows={5}
              className="min-h-[120px] text-sm resize-none"
            />
          </div>

          <Button 
            onClick={handleGenerateProposal} 
            disabled={isGenerating || !requirements.trim()}
            className="w-full touch-target bg-gradient-to-r from-primary-500 to-secondary-500 hover:from-primary-600 hover:to-secondary-600 text-white font-medium shadow-md hover:shadow-lg transition-all duration-200"
          >
            {isGenerating ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating Proposal...
              </>
            ) : (
              <>
                <Brain className="mr-2 h-4 w-4" />
                Generate AI Proposal
              </>
            )}
          </Button>

          {isGenerating && (
            <div className="space-y-2 p-4 bg-white/60 rounded-lg border border-primary-200">
              <div className="flex items-center justify-between text-sm">
                <span className="text-primary-700 font-medium">AI is crafting your proposal...</span>
                <span className="text-primary-600 font-semibold">{generationProgress}%</span>
              </div>
              <Progress value={generationProgress} className="w-full h-2" />
            </div>
          )}

          {error && (
            <Alert variant="destructive" className="border-red-200 bg-red-50">
              <AlertDescription className="text-sm">{error}</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {generationResult && (
        <Card className="border-secondary-200 bg-gradient-to-br from-secondary-50/50 to-accent-50/50 animate-fade-in">
          <CardHeader className="pb-3 sm:pb-4">
            <CardTitle className="flex items-center gap-2 text-secondary-700">
              <Brain className="h-5 w-5 text-green-600" />
              Generated Proposal
            </CardTitle>
            <CardDescription className="text-sm">
              AI-generated proposal based on your requirements
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-white/80 p-4 rounded-lg border border-secondary-200 shadow-sm">
              <pre className="whitespace-pre-wrap text-sm text-slate-700 leading-relaxed">
                {generationResult.generated_content}
              </pre>
            </div>

            {generationResult.sections && generationResult.sections.length > 0 && (
              <div>
                <h4 className="font-medium text-secondary-800 mb-3 text-sm">Proposal Sections</h4>
                <div className="space-y-3">
                  {generationResult.sections.map((section, index) => (
                    <div key={index} className="bg-white/60 border border-secondary-200 rounded-lg p-3 shadow-sm">
                      <h5 className="font-medium text-sm text-secondary-900 mb-1">{section.title}</h5>
                      <p className="text-sm text-slate-600 leading-relaxed">{section.content}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {generationResult.suggestions && generationResult.suggestions.length > 0 && (
              <div>
                <h4 className="font-medium text-secondary-800 mb-3 text-sm">AI Suggestions</h4>
                <div className="bg-white/60 border border-secondary-200 rounded-lg p-3 shadow-sm">
                  <ul className="list-disc list-inside space-y-2">
                    {generationResult.suggestions.map((suggestion, index) => (
                      <li key={index} className="text-sm text-slate-700 leading-relaxed">{suggestion}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {proposals.length > 0 && (
        <Card className="border-accent-200 bg-gradient-to-br from-accent-50/50 to-primary-50/50">
          <CardHeader className="pb-3 sm:pb-4">
            <CardTitle className="text-accent-700">Your Proposals</CardTitle>
            <CardDescription className="text-sm">
              Manage and edit your generated proposals
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {proposals.map((proposal) => (
                <div key={proposal.id} className="bg-white/80 border border-accent-200 rounded-lg p-4 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-3">
                    <div className="flex-1">
                      <h4 className="font-medium text-accent-900 text-sm sm:text-base">{proposal.title}</h4>
                      <p className="text-xs sm:text-sm text-slate-500 mt-1">
                        Created {new Date(proposal.created_at).toLocaleDateString()} • 
                        Status: <span className="capitalize font-medium">{proposal.draft_status}</span>
                      </p>
                    </div>
                    <div className="flex gap-2 flex-shrink-0">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditProposal(proposal)}
                        className="touch-target text-xs border-accent-300 hover:bg-accent-50"
                      >
                        <Edit className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDownloadProposal(proposal)}
                        className="touch-target text-xs border-accent-300 hover:bg-accent-50"
                      >
                        <Download className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                        Download
                      </Button>
                    </div>
                  </div>
                  
                  {editingProposal?.id === proposal.id ? (
                    <div className="space-y-3">
                      <Textarea
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        rows={8}
                        className="font-mono text-xs sm:text-sm min-h-[200px] resize-none"
                      />
                      <div className="flex gap-2 flex-wrap">
                        <Button 
                          size="sm" 
                          onClick={handleSaveEdit}
                          className="touch-target bg-accent-500 hover:bg-accent-600 text-white"
                        >
                          <Save className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                          Save Changes
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => setEditingProposal(null)}
                          className="touch-target border-accent-300 hover:bg-accent-50"
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-slate-50/80 p-3 rounded-md border border-slate-200">
                      <pre className="whitespace-pre-wrap text-xs sm:text-sm text-slate-700 leading-relaxed overflow-hidden">
                        {proposal.content.substring(0, 250)}
                        {proposal.content.length > 250 && '...'}
                      </pre>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AIPoweredProposalGeneration;
