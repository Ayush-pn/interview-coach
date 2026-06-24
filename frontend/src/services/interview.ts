import { api } from './api';

export interface StartInterviewParams {
  role: string;
  category: string;
  difficulty: string;
  question_count?: number;
}

export interface InterviewSession {
  id: number;
  role: string;
  difficulty: string;
  category: string;
  status: string;
  current_question: string;
  current_index: number;
  total_questions: number;
}

export interface EvaluationResult {
  technical_score: number;
  communication_score: number;
  confidence_score: number;
  overall_score: number;
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
}

export interface RespondResponse {
  status: string;
  evaluation: EvaluationResult;
  next_question: string | null;
  current_index: number;
  total_questions: number;
  final_feedback?: EvaluationResult;
}

export interface HistoryItem {
  id: number;
  role: string;
  category: string;
  difficulty: string;
  score: number;
  status: string;
  created_at: string;
}

export interface QAItem {
  question: string;
  answer: string | null;
  evaluation: EvaluationResult | null;
}

export interface InterviewDetail {
  id: number;
  role: string;
  difficulty: string;
  category: string;
  score: number;
  status: string;
  created_at: string;
  qa: QAItem[];
  feedback: EvaluationResult;
}

export const interviewService = {
  async start(params: { role: string; category: string; difficulty: string; question_count?: number }): Promise<InterviewSession> {
    const response = await api.post('/interviews/start', params);
    return response.data;
  },

  async respond(id: number, answer: string): Promise<RespondResponse> {
    const response = await api.post(`/interviews/${id}/respond`, { answer });
    return response.data;
  },

  async skip(id: number): Promise<RespondResponse> {
    const response = await api.post(`/interviews/${id}/skip`);
    return response.data;
  },

  async complete(id: number): Promise<{ status: string; final_feedback: EvaluationResult }> {
    const response = await api.post(`/interviews/${id}/complete`);
    return response.data;
  },

  async getHistory(): Promise<HistoryItem[]> {
    const response = await api.get('/interviews/history');
    return response.data;
  },

  async getDetail(id: number): Promise<InterviewDetail> {
    const response = await api.get(`/interviews/${id}`);
    return response.data;
  },
};
