import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { 
  BarChart, Bar, Cell,
  XAxis, YAxis, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, CartesianGrid, AreaChart, Area,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts';
import { 
  Trophy, 
  Target, 
  Zap, 
  TrendingUp, 
  Calendar,
  AlertCircle,
  Lightbulb,
  Sparkles,
  UserCheck
} from 'lucide-react';

export const Analytics: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await api.get('/analytics/summary');
        setData(response.data);
      } catch (err) {
        console.error("Failed to load analytics summaries:", err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="flex h-[calc(screen-64px)] items-center justify-center bg-background">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-t-primary border-r-transparent border-b-transparent border-l-transparent"></div>
      </div>
    );
  }

  const {
    stats,
    score_progress,
    confidence_trend,
    technical_trend,
    skill_breakdown,
    category_analysis,
    suggestions,
    weekly_progress
  } = data;

  const COLORS = ['#8B5CF6', '#3B82F6', '#10B981', '#F59E0B', '#EF4444'];

  return (
    <div className="p-8 space-y-8 bg-background min-h-screen text-gray-100 pb-20">
      
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white font-sans">Performance Analytics</h1>
        <p className="text-sm text-gray-400 mt-1">Review statistical progression, key domain competencies, and developmental feedback.</p>
      </div>

      {/* Stats Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card p-6 rounded-2xl flex items-center gap-4 border border-primary/10">
          <div className="bg-primary/10 p-3.5 rounded-xl border border-primary/20 text-primary">
            <Trophy className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Session Average</p>
            <h3 className="text-2xl font-bold text-white mt-1">{stats.average_score}/10</h3>
          </div>
        </div>

        <div className="glass-card p-6 rounded-2xl flex items-center gap-4 border border-secondary/10">
          <div className="bg-secondary/10 p-3.5 rounded-xl border border-secondary/20 text-secondary">
            <Target className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Weekly Average</p>
            <h3 className="text-2xl font-bold text-white mt-1">{weekly_progress.this_week}/10</h3>
          </div>
        </div>

        <div className="glass-card p-6 rounded-2xl flex items-center gap-4 border border-emerald-500/10">
          <div className="bg-emerald-500/10 p-3.5 rounded-xl border border-emerald-500/20 text-emerald-400">
            <TrendingUp className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Improvement Rate</p>
            <h3 className="text-2xl font-bold text-white mt-1">+{stats.improvement_rate}%</h3>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Progress & Trends Line Chart */}
        <div className="glass-card p-6 rounded-3xl space-y-4">
          <h3 className="text-md font-bold text-white flex items-center gap-2">
            <Zap className="h-4.5 w-4.5 text-primary" /> Overall Score Progress
          </h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={score_progress} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" vertical={false} />
                <XAxis dataKey="name" stroke="#6B7280" fontSize={11} tickLine={false} />
                <YAxis stroke="#6B7280" fontSize={11} tickLine={false} domain={[0, 10]} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', borderRadius: '12px' }}
                />
                <Legend verticalAlign="top" height={36} iconType="circle" />
                <Line type="monotone" name="Overall score" dataKey="score" stroke="#8B5CF6" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Confidence & Technical Sub-scores Areas */}
        <div className="glass-card p-6 rounded-3xl space-y-4">
          <h3 className="text-md font-bold text-white flex items-center gap-2">
            <Sparkles className="h-4.5 w-4.5 text-secondary" /> Confidence & Tech Trends
          </h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={score_progress} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="techGlow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" vertical={false} />
                <XAxis dataKey="name" stroke="#6B7280" fontSize={11} tickLine={false} />
                <YAxis stroke="#6B7280" fontSize={11} tickLine={false} domain={[0, 10]} />
                <Tooltip contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', borderRadius: '12px' }} />
                <Area type="monotone" name="Core Score" dataKey="score" stroke="#3B82F6" strokeWidth={2.5} fillOpacity={1} fill="url(#techGlow)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Competency Skill Breakdown Radar Chart */}
        <div className="glass-card p-6 rounded-3xl space-y-4">
          <h3 className="text-md font-bold text-white flex items-center gap-2">
            <UserCheck className="h-4.5 w-4.5 text-emerald-400" /> Skill Polar Breakdown
          </h3>
          <div className="h-72 w-full flex justify-center items-center">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="75%" data={skill_breakdown}>
                <PolarGrid stroke="#1F2937" />
                <PolarAngleAxis dataKey="subject" stroke="#9CA3AF" fontSize={11} />
                <PolarRadiusAxis stroke="#4B5563" angle={30} domain={[0, 10]} />
                <Radar name="Candidate Average" dataKey="A" stroke="#8B5CF6" fill="#8B5CF6" fillOpacity={0.3} />
                <Tooltip contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', borderRadius: '12px' }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Performance Bar Chart */}
        <div className="glass-card p-6 rounded-3xl space-y-4">
          <h3 className="text-md font-bold text-white flex items-center gap-2">
            <Calendar className="h-4.5 w-4.5 text-amber-400" /> Category Breakdown
          </h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={category_analysis} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" vertical={false} />
                <XAxis dataKey="category" stroke="#6B7280" fontSize={11} tickLine={false} />
                <YAxis stroke="#6B7280" fontSize={11} tickLine={false} domain={[0, 10]} />
                <Tooltip contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', borderRadius: '12px' }} />
                <Bar name="Average Score" dataKey="average" radius={[6, 6, 0, 0]}>
                  {category_analysis.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Recommendations & Reports */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Suggestions list */}
        <div className="glass-card p-6 rounded-3xl md:col-span-2 space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Lightbulb className="h-4.5 w-4.5 text-amber-400" /> AI Improvement Suggestions
          </h3>
          <ul className="space-y-3.5">
            {suggestions.map((sug: string, idx: number) => (
              <li key={idx} className="flex gap-3 text-sm text-gray-300">
                <span className="h-5 w-5 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-lg flex items-center justify-center font-bold text-xs shrink-0">{idx + 1}</span>
                <p className="leading-relaxed">{sug}</p>
              </li>
            ))}
          </ul>
        </div>

        {/* Weekly Progress comparison */}
        <div className="glass-card p-6 rounded-3xl space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <AlertCircle className="h-4.5 w-4.5 text-primary" /> Progress Report
          </h3>
          
          <div className="space-y-4 pt-2">
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-400">This Week Rating:</span>
              <span className="font-bold text-white">{weekly_progress.this_week}/10</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-400">Previous Week Rating:</span>
              <span className="font-bold text-white">{weekly_progress.last_week}/10</span>
            </div>
            
            <div className="pt-4 border-t border-gray-850 text-center">
              <span className={`inline-flex px-3 py-1 rounded-xl text-xs font-bold
                ${weekly_progress.status === 'improving' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/15' : 'bg-gray-850 text-gray-400'}
              `}>
                {weekly_progress.status === 'improving' ? 'Upward Trend Detected' : 'Baseline Established'}
              </span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
export default Analytics;
