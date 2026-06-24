import { api } from './api';

export interface ResumeAnalysis {
  ats_score: number;
  skills: string[];
  missing_keywords: string[];
  weak_sections: string[];
  suggestions: string[];
  improvements: {
    summary: string;
    skills: string;
    projects: string;
  };
}

export interface ResumeHistoryItem {
  id: number;
  filename: string;
  ats_score: number;
  analysis: ResumeAnalysis;
  created_at: string;
}

export const resumeService = {
  async analyze(file: File, targetRole: string): Promise<ResumeHistoryItem> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('target_role', targetRole);

    const response = await api.post('/resumes/analyze', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  async getHistory(): Promise<ResumeHistoryItem[]> {
    const response = await api.get('/resumes/history');
    return response.data;
  },
};
