import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { interviewService, HistoryItem, InterviewDetail } from '../services/interview';
import { 
  Trophy, 
  FileText, 
  TrendingUp, 
  MessageSquare, 
  Play, 
  Upload, 
  PieChart, 
  ArrowRight,
  ChevronRight,
  X,
  Award,
  ThumbsUp,
  ThumbsDown,
  Lightbulb
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    total_interviews: 0,
    average_score: 0.0,
    resume_score: 0,
    improvement_rate: 0.0
  });
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [chartData, setChartData] = useState<any[]>([]);
  const [categoryData, setCategoryData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Modal State for feedback details
  const [selectedInterview, setSelectedInterview] = useState<InterviewDetail | null>(null);
  const [modalLoading, setModalLoading] = useState(false);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await api.get('/analytics/summary');
        const summary = response.data;
        
        setStats(summary.stats);
        setChartData(summary.score_progress);
        setCategoryData(summary.category_analysis);
        
        const historyList = await interviewService.getHistory();
        setHistory(historyList.slice(0, 5)); // show top 5 recent
      } catch (err) {
        console.error("Error loading dashboard metrics:", err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchDashboardData();
  }, []);

  const openFeedbackModal = async (id: number) => {
    setModalLoading(true);
    try {
      const details = await interviewService.getDetail(id);
      setSelectedInterview(details);
    } catch (err) {
      console.error("Failed to load interview feedback:", err);
    } finally {
      setModalLoading(false);
    }
  };

  const COLORS = ['#8B5CF6', '#3B82F6', '#10B981', '#F59E0B', '#EF4444'];

  if (loading) {
    return (
      <div className="flex h-[calc(screen-64px)] items-center justify-center bg-background">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-t-primary border-r-transparent border-b-transparent border-l-transparent"></div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8 bg-background min-h-screen text-gray-100 pb-20">
      {/* Header Info */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white font-sans">Dashboard</h1>
          <p className="text-sm text-gray-400 mt-1">Ace your career prep with custom feedback and quantitative metrics.</p>
        </div>
        
        {/* Quick Action Button */}
        <button
          onClick={() => navigate('/interview')}
          className="bg-primary hover:bg-primary/95 text-white font-bold px-5 py-3 rounded-xl shadow-lg border border-primary/20 glow-btn flex items-center gap-2 cursor-pointer text-sm"
        >
          <Play className="h-4 w-4 fill-white" />
          Start New Practice
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Interviews */}
        <div className="glass-card p-6 rounded-2xl flex items-center gap-4">
          <div className="bg-primary/10 p-3.5 rounded-xl border border-primary/20 text-primary">
            <MessageSquare className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Total Interviews</p>
            <h3 className="text-2xl font-bold text-white mt-1">{stats.total_interviews}</h3>
          </div>
        </div>

        {/* Avg Interview Score */}
        <div className="glass-card p-6 rounded-2xl flex items-center gap-4">
          <div className="bg-secondary/10 p-3.5 rounded-xl border border-secondary/20 text-secondary">
            <Trophy className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Average Score</p>
            <h3 className="text-2xl font-bold text-white mt-1">
              {stats.average_score > 0 ? `${stats.average_score}/10` : '—'}
            </h3>
          </div>
        </div>

        {/* Resume ATS Score */}
        <div className="glass-card p-6 rounded-2xl flex items-center gap-4">
          <div className="bg-emerald-500/10 p-3.5 rounded-xl border border-emerald-500/20 text-emerald-400">
            <FileText className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Resume ATS Score</p>
            <h3 className="text-2xl font-bold text-white mt-1">
              {stats.resume_score > 0 ? `${stats.resume_score}%` : 'N/A'}
            </h3>
          </div>
        </div>

        {/* Improvement Rate */}
        <div className="glass-card p-6 rounded-2xl flex items-center gap-4">
          <div className="bg-amber-500/10 p-3.5 rounded-xl border border-amber-500/20 text-amber-400">
            <TrendingUp className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Improvement Rate</p>
            <h3 className="text-2xl font-bold text-white mt-1">
              {stats.improvement_rate > 0 ? `+${stats.improvement_rate}%` : '0.0%'}
            </h3>
          </div>
        </div>
      </div>

      {/* Main Grid: Charts & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Progress Chart */}
        <div className="glass-card p-6 rounded-3xl lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-md font-bold tracking-tight text-white">Score Progress</h3>
            <span className="text-xs text-primary font-semibold flex items-center gap-1 cursor-pointer hover:underline" onClick={() => navigate('/analytics')}>
              View Analytics <ArrowRight className="h-3 w-3" />
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="scoreGlow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="#6B7280" fontSize={11} tickLine={false} />
                <YAxis stroke="#6B7280" fontSize={11} tickLine={false} domain={[0, 10]} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', borderRadius: '12px' }}
                  labelStyle={{ color: '#9CA3AF', fontSize: 12, fontWeight: 600 }}
                  itemStyle={{ color: '#fff', fontSize: 13 }}
                />
                <Area type="monotone" dataKey="score" stroke="#8B5CF6" strokeWidth={2} fillOpacity={1} fill="url(#scoreGlow)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown Chart */}
        <div className="glass-card p-6 rounded-3xl space-y-4">
          <h3 className="text-md font-bold tracking-tight text-white">Category Performance</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="category" stroke="#6B7280" fontSize={11} tickLine={false} />
                <YAxis stroke="#6B7280" fontSize={11} tickLine={false} domain={[0, 10]} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', borderRadius: '12px' }}
                  itemStyle={{ color: '#fff', fontSize: 13 }}
                />
                <Bar dataKey="average" radius={[6, 6, 0, 0]}>
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Interviews Activity */}
        <div className="glass-card p-6 rounded-3xl lg:col-span-2 space-y-4">
          <h3 className="text-md font-bold tracking-tight text-white">Recent Activity</h3>
          {history.length === 0 ? (
            <div className="py-12 text-center">
              <MessageSquare className="h-10 w-10 text-gray-600 mx-auto mb-3" />
              <p className="text-sm text-gray-500">No mock interviews completed yet.</p>
              <button 
                onClick={() => navigate('/interview')}
                className="text-xs text-primary hover:underline font-bold mt-2"
              >
                Launch your first session
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-gray-800 text-gray-400 font-medium">
                    <th className="py-3 px-2">Job Role</th>
                    <th className="py-3 px-2">Type</th>
                    <th className="py-3 px-2">Difficulty</th>
                    <th className="py-3 px-2 text-center">Score</th>
                    <th className="py-3 px-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800/40">
                  {history.map((item) => (
                    <tr key={item.id} className="hover:bg-cardbg/20 transition-all">
                      <td className="py-3.5 px-2 font-medium text-gray-200">{item.role}</td>
                      <td className="py-3.5 px-2 text-gray-400">{item.category}</td>
                      <td className="py-3.5 px-2">
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-semibold
                          ${item.difficulty === 'Junior' || item.difficulty === 'Beginner' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/10' : 
                            item.difficulty === 'Mid' || item.difficulty === 'Intermediate' ? 'bg-secondary/10 text-secondary border border-secondary/20' : 
                            'bg-primary/10 text-primary border border-primary/20'}
                        `}>
                          {item.difficulty}
                        </span>
                      </td>
                      <td className="py-3.5 px-2 text-center font-bold text-white">
                        {item.score > 0 ? (
                          <span className={`px-2 py-0.5 rounded ${item.score >= 8 ? 'text-emerald-400' : item.score >= 6 ? 'text-yellow-400' : 'text-red-400'}`}>
                            {item.score}/10
                          </span>
                        ) : 'Skipped'}
                      </td>
                      <td className="py-3.5 px-2 text-right">
                        <button
                          onClick={() => openFeedbackModal(item.id)}
                          className="text-xs text-primary hover:text-white font-bold inline-flex items-center gap-1 cursor-pointer transition-all"
                        >
                          View Feedback
                          <ChevronRight className="h-3 w-3" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Quick Actions Panel */}
        <div className="glass-card p-6 rounded-3xl space-y-4">
          <h3 className="text-md font-bold tracking-tight text-white">Quick Tasks</h3>
          <div className="flex flex-col gap-3">
            {/* Start Interview */}
            <button
              onClick={() => navigate('/interview')}
              className="flex items-center justify-between p-3.5 rounded-2xl bg-cardbg hover:bg-gray-800/80 border border-gray-800 hover:border-primary/20 transition-all text-left group"
            >
              <div className="flex items-center gap-3">
                <div className="bg-primary/10 p-2 rounded-xl text-primary border border-primary/20">
                  <Play className="h-4 w-4 fill-primary" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-gray-200">Start Interview</h4>
                  <p className="text-xs text-gray-500 mt-0.5">Select a role and run mock session.</p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-gray-500 group-hover:text-primary transition-all" />
            </button>

            {/* Analyze Resume */}
            <button
              onClick={() => navigate('/resume')}
              className="flex items-center justify-between p-3.5 rounded-2xl bg-cardbg hover:bg-gray-800/80 border border-gray-800 hover:border-secondary/20 transition-all text-left group"
            >
              <div className="flex items-center gap-3">
                <div className="bg-secondary/10 p-2 rounded-xl text-secondary border border-secondary/20">
                  <Upload className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-gray-200">Analyze Resume</h4>
                  <p className="text-xs text-gray-500 mt-0.5">Check ATS scores and keyword gaps.</p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-gray-500 group-hover:text-secondary transition-all" />
            </button>

            {/* Performance Analytics */}
            <button
              onClick={() => navigate('/analytics')}
              className="flex items-center justify-between p-3.5 rounded-2xl bg-cardbg hover:bg-gray-800/80 border border-gray-800 hover:border-emerald-500/20 transition-all text-left group"
            >
              <div className="flex items-center gap-3">
                <div className="bg-emerald-500/10 p-2 rounded-xl text-emerald-400 border border-emerald-500/20">
                  <PieChart className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-gray-200">View Analytics</h4>
                  <p className="text-xs text-gray-500 mt-0.5">Inspect detailed progress trends.</p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-gray-500 group-hover:text-emerald-400 transition-all" />
            </button>
          </div>
        </div>

      </div>

      {/* FEEDBACK MODAL PANEL */}
      {selectedInterview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="glass-card p-6 rounded-3xl w-full max-w-4xl max-h-[85vh] overflow-y-auto space-y-6 relative border border-gray-700 shadow-2xl">
            {/* Close Button */}
            <button
              onClick={() => setSelectedInterview(null)}
              className="absolute top-4 right-4 p-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white transition-all"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Modal Header */}
            <div>
              <span className="text-xs text-primary font-bold uppercase tracking-wider">Evaluation Report</span>
              <h2 className="text-xl font-bold text-white mt-1">
                {selectedInterview.role} — {selectedInterview.category}
              </h2>
              <div className="flex items-center gap-4 mt-2 text-xs text-gray-400">
                <span>Difficulty: <strong className="text-white">{selectedInterview.difficulty}</strong></span>
                <span>Date: <strong className="text-white">{new Date(selectedInterview.created_at).toLocaleDateString()}</strong></span>
              </div>
            </div>

            {/* Score Cards Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-cardbg border border-gray-800 p-4 rounded-2xl text-center">
                <p className="text-[11px] text-gray-500 font-bold uppercase">Overall Score</p>
                <div className="text-2xl font-black text-primary mt-1">{selectedInterview.feedback.overall_score}/10</div>
              </div>
              <div className="bg-cardbg border border-gray-800 p-4 rounded-2xl text-center">
                <p className="text-[11px] text-gray-500 font-bold uppercase">Technical Mastery</p>
                <div className="text-2xl font-black text-secondary mt-1">{selectedInterview.feedback.technical_score}/10</div>
              </div>
              <div className="bg-cardbg border border-gray-800 p-4 rounded-2xl text-center">
                <p className="text-[11px] text-gray-500 font-bold uppercase">Communication</p>
                <div className="text-2xl font-black text-emerald-400 mt-1">{selectedInterview.feedback.communication_score}/10</div>
              </div>
              <div className="bg-cardbg border border-gray-800 p-4 rounded-2xl text-center">
                <p className="text-[11px] text-gray-500 font-bold uppercase">Confidence Level</p>
                <div className="text-2xl font-black text-yellow-500 mt-1">{selectedInterview.feedback.confidence_score}/10</div>
              </div>
            </div>

            {/* Strengths / Weaknesses / Suggestions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Strengths */}
              <div className="bg-emerald-500/5 border border-emerald-500/10 p-5 rounded-2xl space-y-3">
                <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-2">
                  <ThumbsUp className="h-4 w-4" /> Key Strengths
                </h4>
                <ul className="space-y-2 text-sm text-gray-300 list-disc list-inside">
                  {selectedInterview.feedback.strengths.map((str, idx) => (
                    <li key={idx} className="leading-relaxed">{str}</li>
                  ))}
                </ul>
              </div>

              {/* Weaknesses */}
              <div className="bg-red-500/5 border border-red-500/10 p-5 rounded-2xl space-y-3">
                <h4 className="text-xs font-bold text-red-400 uppercase tracking-wider flex items-center gap-2">
                  <ThumbsDown className="h-4 w-4" /> Core Gaps
                </h4>
                <ul className="space-y-2 text-sm text-gray-300 list-disc list-inside">
                  {selectedInterview.feedback.weaknesses.map((weak, idx) => (
                    <li key={idx} className="leading-relaxed">{weak}</li>
                  ))}
                </ul>
              </div>

              {/* Suggestions */}
              <div className="bg-amber-500/5 border border-amber-500/10 p-5 rounded-2xl space-y-3">
                <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-2">
                  <Lightbulb className="h-4 w-4" /> Next Actions
                </h4>
                <ul className="space-y-2 text-sm text-gray-300 list-disc list-inside">
                  {selectedInterview.feedback.suggestions.map((sug, idx) => (
                    <li key={idx} className="leading-relaxed">{sug}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Detailed Q&A Transcript */}
            <div className="space-y-4 border-t border-gray-800 pt-6">
              <h3 className="text-md font-bold text-white flex items-center gap-2">
                <Award className="h-5 w-5 text-primary" /> Q&A Transcript
              </h3>
              
              <div className="space-y-4">
                {selectedInterview.qa.map((qaItem, idx) => (
                  <div key={idx} className="bg-cardbg/40 border border-gray-800 p-5 rounded-2xl space-y-3">
                    <div>
                      <span className="text-[10px] text-primary font-bold uppercase tracking-wider">Question {idx + 1}</span>
                      <p className="text-sm font-semibold text-gray-200 mt-1">{qaItem.question}</p>
                    </div>
                    {qaItem.answer ? (
                      <div className="pl-4 border-l-2 border-gray-700 space-y-2">
                        <span className="text-[10px] text-gray-400 font-bold uppercase">Candidate Response</span>
                        <p className="text-sm text-gray-300 italic">{qaItem.answer}</p>
                        
                        {/* Question Specific Evaluation */}
                        {qaItem.evaluation && (
                          <div className="mt-3 p-3 bg-gray-900/50 rounded-xl border border-gray-800 space-y-2">
                            <div className="flex items-center gap-4 text-xs font-bold">
                              <span className="text-secondary">Overall: {qaItem.evaluation.overall_score}/10</span>
                              <span className="text-emerald-400">Technical: {qaItem.evaluation.technical_score}/10</span>
                              <span className="text-yellow-500">Comm: {qaItem.evaluation.communication_score}/10</span>
                            </div>
                            <ul className="text-xs text-gray-400 list-disc list-inside space-y-1 mt-1">
                              {qaItem.evaluation.suggestions.slice(0, 2).map((sug, i) => (
                                <li key={i}>{sug}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    ) : (
                      <p className="text-xs text-gray-500 italic pl-4 border-l-2 border-red-500/30">Candidate skipped this question.</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default Dashboard;
