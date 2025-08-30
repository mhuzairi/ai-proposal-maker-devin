const API_BASE_URL = (import.meta as any).env.VITE_API_URL || 'http://localhost:8000';

class ApiService {
  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    const response = await fetch(url, config);
    
    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  async createUser(userData: { email: string; name: string }): Promise<any> {
    return this.request('/api/users/', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async getUser(userId: number) {
    return this.request(`/api/users/${userId}`);
  }

  async uploadDocument(file: File, userId: number = 1): Promise<any> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('user_id', userId.toString());

    return this.request('/api/documents/upload', {
      method: 'POST',
      headers: {}, // Remove Content-Type to let browser set it for FormData
      body: formData,
    });
  }

  async getDocuments(userId: number = 1): Promise<any[]> {
    return this.request(`/api/documents/?user_id=${userId}`);
  }

  async createCustomerProfile(profileData: { user_id: number; profile_data: Record<string, any> }) {
    return this.request('/api/customers/', {
      method: 'POST',
      body: JSON.stringify(profileData),
    });
  }

  async getCustomerProfiles(userId: number = 1): Promise<any[]> {
    return this.request(`/api/customers/?user_id=${userId}`);
  }

  async getCustomerProfile(profileId: number) {
    return this.request(`/api/customers/${profileId}`);
  }

  async generateProposal(requestData: { 
    requirements: string; 
    customer_profile?: Record<string, any>;
    template_preferences?: Record<string, any>;
  }, userId: number = 1): Promise<any> {
    return this.request(`/api/proposals/generate?user_id=${userId}`, {
      method: 'POST',
      body: JSON.stringify(requestData),
    });
  }

  async createProposal(proposalData: { user_id: number; title: string; content: string; draft_status?: string }) {
    return this.request('/api/proposals/', {
      method: 'POST',
      body: JSON.stringify(proposalData),
    });
  }

  async getProposals(userId: number = 1): Promise<any[]> {
    return this.request(`/api/proposals/?user_id=${userId}`);
  }

  async getProposal(proposalId: number) {
    return this.request(`/api/proposals/${proposalId}`);
  }

  async updateProposal(proposalId: number, updateData: { title?: string; content?: string; draft_status?: string }) {
    return this.request(`/api/proposals/${proposalId}`, {
      method: 'PUT',
      body: JSON.stringify(updateData),
    });
  }

  async createVisualElement(visualData: { proposal_id: number; type: string; config: Record<string, any> }) {
    return this.request('/api/visuals/', {
      method: 'POST',
      body: JSON.stringify(visualData),
    });
  }

  async getProposalVisuals(proposalId: number): Promise<any[]> {
    return this.request(`/api/visuals/proposal/${proposalId}`);
  }

  async generateGanttChart(timelineData: Array<Record<string, any>>) {
    return this.request('/api/visuals/gantt', {
      method: 'POST',
      body: JSON.stringify(timelineData),
    });
  }

  async generatePricingCalculator(pricingData: Record<string, any>) {
    return this.request('/api/visuals/pricing', {
      method: 'POST',
      body: JSON.stringify(pricingData),
    });
  }

  async createCollaborationActivity(activityData: { proposal_id: number; user_id: number; action: string; content?: string }) {
    return this.request('/api/collaboration/', {
      method: 'POST',
      body: JSON.stringify(activityData),
    });
  }

  async getProposalActivities(proposalId: number): Promise<any[]> {
    return this.request(`/api/collaboration/proposal/${proposalId}`);
  }

  async addComment(proposalId: number, userId: number, comment: string) {
    return this.request('/api/collaboration/comment', {
      method: 'POST',
      body: JSON.stringify({ proposal_id: proposalId, user_id: userId, comment }),
    });
  }

  async approveProposal(proposalId: number, userId: number) {
    return this.request('/api/collaboration/approve', {
      method: 'POST',
      body: JSON.stringify({ proposal_id: proposalId, user_id: userId }),
    });
  }
}

export const apiService = new ApiService();
