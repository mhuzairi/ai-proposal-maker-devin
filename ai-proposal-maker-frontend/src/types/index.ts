export interface User {
  id: number;
  email: string;
  name: string;
  created_at: string;
}

export interface UploadedDoc {
  id: number;
  user_id: number;
  file_path: string;
  extracted_requirements: string;
  processed_at: string;
}

export interface CustomerProfile {
  id: number;
  user_id: number;
  profile_data: Record<string, any>;
  created_at: string;
}

export interface Proposal {
  id: number;
  user_id: number;
  title: string;
  content: string;
  draft_status: string;
  created_at: string;
  updated_at: string;
}

export interface VisualElement {
  id: number;
  proposal_id: number;
  type: string;
  config: Record<string, any>;
  created_at: string;
}

export interface CollaborationActivity {
  id: number;
  proposal_id: number;
  user_id: number;
  action: string;
  content?: string;
  timestamp: string;
}

export interface DocumentAnalysisResult {
  extracted_requirements: string;
  key_points: string[];
  compliance_check: Record<string, any>;
  deadlines: string[];
  budget_info: string;
}

export interface ProposalGenerationResult {
  generated_content: string;
  sections: Array<{ title: string; content: string }>;
  suggestions: string[];
}
