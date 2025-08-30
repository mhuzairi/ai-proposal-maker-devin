import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Users, Edit, Trash2, Building, Mail, Phone, MapPin } from 'lucide-react';
import { apiService } from '../../lib/api';
import { CustomerProfile } from '../../types';

const CustomerIntelligenceHub: React.FC = () => {
  const [profiles, setProfiles] = useState<CustomerProfile[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProfile, setEditingProfile] = useState<CustomerProfile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    company_name: '',
    contact_person: '',
    email: '',
    phone: '',
    address: '',
    industry: '',
    company_size: '',
    budget_range: '',
    previous_projects: '',
    preferences: '',
    notes: ''
  });

  const loadProfiles = async () => {
    try {
      const data = await apiService.getCustomerProfiles();
      setProfiles(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load profiles');
    }
  };

  useEffect(() => {
    loadProfiles();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      if (editingProfile) {
        console.log('Update profile:', editingProfile.id, formData);
      } else {
        await apiService.createCustomerProfile({
          user_id: 1,
          profile_data: formData
        });
      }
      
      await loadProfiles();
      setIsDialogOpen(false);
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save profile');
    }
  };

  const resetForm = () => {
    setFormData({
      company_name: '',
      contact_person: '',
      email: '',
      phone: '',
      address: '',
      industry: '',
      company_size: '',
      budget_range: '',
      previous_projects: '',
      preferences: '',
      notes: ''
    });
    setEditingProfile(null);
  };

  const handleEdit = (profile: CustomerProfile) => {
    setEditingProfile(profile);
    setFormData({
      company_name: profile.profile_data.company_name || '',
      contact_person: profile.profile_data.contact_person || '',
      email: profile.profile_data.email || '',
      phone: profile.profile_data.phone || '',
      address: profile.profile_data.address || '',
      industry: profile.profile_data.industry || '',
      company_size: profile.profile_data.company_size || '',
      budget_range: profile.profile_data.budget_range || '',
      previous_projects: profile.profile_data.previous_projects || '',
      preferences: profile.profile_data.preferences || '',
      notes: profile.profile_data.notes || ''
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (profileId: number) => {
    if (confirm('Are you sure you want to delete this customer profile?')) {
      try {
        console.log('Delete profile:', profileId);
        await loadProfiles();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to delete profile');
      }
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
        <div>
          <h3 className="text-base sm:text-lg font-medium text-accent-900">Customer Profiles</h3>
          <p className="text-sm text-slate-600">Manage customer information and preferences</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button 
              onClick={resetForm}
              className="touch-target bg-gradient-to-r from-accent-500 to-primary-500 hover:from-accent-600 hover:to-primary-600 text-white shadow-md hover:shadow-lg transition-all duration-200"
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Customer
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingProfile ? 'Edit Customer Profile' : 'Add New Customer Profile'}
              </DialogTitle>
              <DialogDescription>
                Create detailed customer profiles to personalize your proposals
              </DialogDescription>
            </DialogHeader>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="company_name">Company Name *</Label>
                  <Input
                    id="company_name"
                    value={formData.company_name}
                    onChange={(e) => setFormData({...formData, company_name: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="contact_person">Contact Person</Label>
                  <Input
                    id="contact_person"
                    value={formData.contact_person}
                    onChange={(e) => setFormData({...formData, contact_person: e.target.value})}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                  />
                </div>
                <div>
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData({...formData, address: e.target.value})}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="industry">Industry</Label>
                  <Input
                    id="industry"
                    value={formData.industry}
                    onChange={(e) => setFormData({...formData, industry: e.target.value})}
                  />
                </div>
                <div>
                  <Label htmlFor="company_size">Company Size</Label>
                  <Input
                    id="company_size"
                    value={formData.company_size}
                    onChange={(e) => setFormData({...formData, company_size: e.target.value})}
                    placeholder="e.g., 50-100 employees"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="budget_range">Budget Range</Label>
                <Input
                  id="budget_range"
                  value={formData.budget_range}
                  onChange={(e) => setFormData({...formData, budget_range: e.target.value})}
                  placeholder="e.g., $10,000 - $50,000"
                />
              </div>

              <div>
                <Label htmlFor="previous_projects">Previous Projects</Label>
                <Textarea
                  id="previous_projects"
                  value={formData.previous_projects}
                  onChange={(e) => setFormData({...formData, previous_projects: e.target.value})}
                  placeholder="Describe any previous projects or work history"
                />
              </div>

              <div>
                <Label htmlFor="preferences">Preferences & Requirements</Label>
                <Textarea
                  id="preferences"
                  value={formData.preferences}
                  onChange={(e) => setFormData({...formData, preferences: e.target.value})}
                  placeholder="Special requirements, preferences, or constraints"
                />
              </div>

              <div>
                <Label htmlFor="notes">Additional Notes</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                  placeholder="Any additional information about this customer"
                />
              </div>

              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  {editingProfile ? 'Update Profile' : 'Create Profile'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {profiles.length === 0 ? (
        <Card className="border-accent-200 bg-gradient-to-br from-accent-50/50 to-primary-50/50">
          <CardContent className="flex flex-col items-center justify-center py-8 sm:py-12 px-4">
            <Users className="h-10 w-10 sm:h-12 sm:w-12 text-accent-400 mb-4" />
            <h3 className="text-base sm:text-lg font-medium text-accent-900 mb-2 text-center">No Customer Profiles</h3>
            <p className="text-sm text-slate-600 text-center mb-4 max-w-md">
              Create your first customer profile to start personalizing your proposals
            </p>
            <Button 
              onClick={() => setIsDialogOpen(true)}
              className="touch-target bg-gradient-to-r from-accent-500 to-primary-500 hover:from-accent-600 hover:to-primary-600 text-white shadow-md hover:shadow-lg transition-all duration-200"
            >
              <Plus className="mr-2 h-4 w-4" />
              Add First Customer
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {profiles.map((profile) => (
            <Card key={profile.id} className="hover:shadow-lg transition-all duration-200 border-accent-200 bg-gradient-to-br from-white/80 to-accent-50/30">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <Building className="h-5 w-5 text-accent-600 flex-shrink-0" />
                    <CardTitle className="text-base sm:text-lg text-accent-900 truncate">
                      {profile.profile_data.company_name || 'Unnamed Company'}
                    </CardTitle>
                  </div>
                  <div className="flex gap-1 flex-shrink-0">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEdit(profile)}
                      className="touch-target hover:bg-accent-100 p-1.5"
                    >
                      <Edit className="h-3 w-3 sm:h-4 sm:w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(profile.id)}
                      className="touch-target hover:bg-red-100 p-1.5"
                    >
                      <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
                    </Button>
                  </div>
                </div>
                {profile.profile_data.contact_person && (
                  <CardDescription className="text-sm truncate">{profile.profile_data.contact_person}</CardDescription>
                )}
              </CardHeader>
              <CardContent className="space-y-2 text-xs sm:text-sm">
                {profile.profile_data.email && (
                  <div className="flex items-center gap-2 text-slate-600">
                    <Mail className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" />
                    <span className="truncate">{profile.profile_data.email}</span>
                  </div>
                )}
                {profile.profile_data.phone && (
                  <div className="flex items-center gap-2 text-slate-600">
                    <Phone className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" />
                    <span className="truncate">{profile.profile_data.phone}</span>
                  </div>
                )}
                {profile.profile_data.address && (
                  <div className="flex items-center gap-2 text-slate-600">
                    <MapPin className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" />
                    <span className="truncate">{profile.profile_data.address}</span>
                  </div>
                )}
                {profile.profile_data.industry && (
                  <div className="text-slate-700">
                    <span className="font-medium">Industry:</span> <span className="truncate">{profile.profile_data.industry}</span>
                  </div>
                )}
                {profile.profile_data.budget_range && (
                  <div className="text-slate-700">
                    <span className="font-medium">Budget:</span> <span className="truncate">{profile.profile_data.budget_range}</span>
                  </div>
                )}
                <div className="text-xs text-slate-500 pt-2 border-t border-accent-200">
                  Created {new Date(profile.created_at).toLocaleDateString()}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {error && (
        <Alert variant="destructive" className="border-red-200 bg-red-50">
          <AlertDescription className="text-sm">{error}</AlertDescription>
        </Alert>
      )}
    </div>
  );
};

export default CustomerIntelligenceHub;
