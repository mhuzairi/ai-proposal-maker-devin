import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { MessageSquare, Send, CheckCircle, Clock, User, ThumbsUp, ThumbsDown, Edit } from 'lucide-react';
import { apiService } from '../../lib/api';
import { Proposal, CollaborationActivity } from '../../types';

const CollaborationReviewSystem: React.FC = () => {
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [selectedProposal, setSelectedProposal] = useState<string>('');
  const [activities, setActivities] = useState<CollaborationActivity[]>([]);
  const [newComment, setNewComment] = useState('');
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      const proposalsData = await apiService.getProposals();
      setProposals(proposalsData);
      
      if (selectedProposal) {
        const activitiesData = await apiService.getProposalActivities(parseInt(selectedProposal));
        setActivities(activitiesData);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedProposal]);

  const handleAddComment = async () => {
    if (!selectedProposal || !newComment.trim()) return;

    try {
      await apiService.addComment(parseInt(selectedProposal), 1, newComment);
      setNewComment('');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add comment');
    }
  };

  const handleApproveProposal = async () => {
    if (!selectedProposal) return;

    try {
      await apiService.approveProposal(parseInt(selectedProposal), 1);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to approve proposal');
    }
  };

  const handleRejectProposal = async () => {
    if (!selectedProposal) return;

    try {
      await apiService.createCollaborationActivity({
        proposal_id: parseInt(selectedProposal),
        user_id: 1,
        action: 'reject',
        content: 'Proposal requires revisions'
      });
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reject proposal');
    }
  };

  const getActivityIcon = (action: string) => {
    switch (action) {
      case 'comment':
        return <MessageSquare className="h-4 w-4" />;
      case 'approve':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'reject':
        return <ThumbsDown className="h-4 w-4 text-red-600" />;
      case 'edit':
        return <Edit className="h-4 w-4 text-blue-600" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const getActivityColor = (action: string) => {
    switch (action) {
      case 'approve':
        return 'bg-green-100 text-green-800';
      case 'reject':
        return 'bg-red-100 text-red-800';
      case 'edit':
        return 'bg-blue-100 text-blue-800';
      case 'comment':
        return 'bg-slate-100 text-slate-800';
      default:
        return 'bg-slate-100 text-slate-800';
    }
  };

  const selectedProposalData = proposals.find(p => p.id.toString() === selectedProposal);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-medium text-slate-900">Collaboration & Review</h3>
          <p className="text-slate-600">Collaborate on proposals with comments and approvals</p>
        </div>
        <div className="w-64">
          <Select value={selectedProposal} onValueChange={setSelectedProposal}>
            <SelectTrigger>
              <SelectValue placeholder="Select a proposal" />
            </SelectTrigger>
            <SelectContent>
              {proposals.map((proposal) => (
                <SelectItem key={proposal.id} value={proposal.id.toString()}>
                  {proposal.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {selectedProposalData && (
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle>{selectedProposalData.title}</CardTitle>
                <CardDescription>
                  Created {new Date(selectedProposalData.created_at).toLocaleDateString()}
                </CardDescription>
              </div>
              <Badge className={getActivityColor(selectedProposalData.draft_status)}>
                {selectedProposalData.draft_status}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="bg-slate-50 p-4 rounded-lg mb-4">
              <pre className="whitespace-pre-wrap text-sm text-slate-700 max-h-32 overflow-y-auto">
                {selectedProposalData.content.substring(0, 500)}
                {selectedProposalData.content.length > 500 && '...'}
              </pre>
            </div>
            
            <div className="flex gap-2">
              <Button 
                onClick={handleApproveProposal}
                disabled={selectedProposalData.draft_status === 'approved'}
                className="bg-green-600 hover:bg-green-700"
              >
                <ThumbsUp className="mr-2 h-4 w-4" />
                Approve
              </Button>
              <Button 
                variant="outline"
                onClick={handleRejectProposal}
                disabled={selectedProposalData.draft_status === 'rejected'}
              >
                <ThumbsDown className="mr-2 h-4 w-4" />
                Request Changes
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {selectedProposal && (
        <div className="grid gap-4 sm:gap-6 grid-cols-1 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                Add Comment
              </CardTitle>
              <CardDescription>
                Share feedback and suggestions
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                placeholder="Add your comment or feedback..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                rows={4}
              />
              <Button onClick={handleAddComment} disabled={!newComment.trim()}>
                <Send className="mr-2 h-4 w-4" />
                Add Comment
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Activity Timeline</CardTitle>
              <CardDescription>
                Recent activity and collaboration history
              </CardDescription>
            </CardHeader>
            <CardContent>
              {activities.length === 0 ? (
                <div className="text-center py-8">
                  <MessageSquare className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                  <p className="text-slate-600">No activity yet</p>
                  <p className="text-sm text-slate-500">Be the first to add a comment!</p>
                </div>
              ) : (
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {activities.map((activity) => (
                    <div key={activity.id} className="flex gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback>
                          <User className="h-4 w-4" />
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-2">
                          {getActivityIcon(activity.action)}
                          <span className="text-sm font-medium">User {activity.user_id}</span>
                          <Badge variant="secondary" className="text-xs">
                            {activity.action}
                          </Badge>
                          <span className="text-xs text-slate-500">
                            {new Date(activity.timestamp).toLocaleString()}
                          </span>
                        </div>
                        {activity.content && (
                          <p className="text-sm text-slate-700 bg-slate-50 p-2 rounded">
                            {activity.content}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {!selectedProposal && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <MessageSquare className="h-12 w-12 text-slate-400 mb-4" />
            <h3 className="text-lg font-medium text-slate-900 mb-2">Select a Proposal</h3>
            <p className="text-slate-600 text-center">
              Choose a proposal from the dropdown above to start collaborating
            </p>
          </CardContent>
        </Card>
      )}

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
    </div>
  );
};

export default CollaborationReviewSystem;
