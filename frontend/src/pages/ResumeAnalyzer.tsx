import React, { useState, useEffect } from 'react';
import { resumeService, ResumeHistoryItem, ResumeAnalysis } from '../services/resume';
import { 
  Upload, 
  FileText, 
  CheckCircle, 
  AlertTriangle, 
  Lightbulb, 
  HelpCircle,
  FileCheck,
  ChevronRight,
  TrendingUp,
  Award
} from 'lucide-react';

export const ResumeAnalyzer: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [targetRole, setTargetRole] = useState('Frontend Developer');
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<ResumeAnalysis | null>(null);
  const [uploadedFilename, setUploadedFilename] = useState('');
  const [history, setHistory] = useState<ResumeHistoryItem[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    setHistoryLoading(true);
    try {
      const records = await resumeService.getHistory();
      setHistory(records);
    } catch (err) {
      console.error("Failed to load resume history:", err);
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      alert("Please choose a file to upload first.");
      return;
    }

    setLoading(true);
    try {
      const result = await resumeService.analyze(selectedFile, targetRole);
      setReport(result.analysis);
      setUploadedFilename(result.filename);
      // Reload history list
      fetchHistory();
    } catch (err) {
      console.error("Error analyzing resume file:", err);
      alert("Analysis error. Ensure uvicorn backend server is running and pip dependencies are installed.");
    } finally {
      setLoading(false);
    }
  };

  // Helper to color code the ATS score
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-400 border-emerald-500/30 bg-emerald-500/5';
    if (score >= 60) return 'text-yellow-400 border-yellow-500/30 bg-yellow-500/5';
    return 'text-red-400 border-red-500/30 bg-red-500/5';
  };

  return (
    <div className="p-8 space-y-8 bg-background min-h-screen text-gray-100 pb-20">
      
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white font-sans">Resume Analyzer</h1>
        <p className="text-sm text-gray-400 mt-1">Audit your resume compatibility against industry standards and candidate screening filters.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Upload Panel */}
        <div className="glass-card p-6 rounded-3xl space-y-6 self-start">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">Upload Resume</h3>
          
          <form onSubmit={handleUploadSubmit} className="space-y-4">
            
            {/* Target Role Selector */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">Target Job Role</label>
              <select
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="w-full glass-input bg-cardbg cursor-pointer text-sm"
              >
                <option value="Frontend Developer">Frontend Developer</option>
                <option value="Backend Developer">Backend Developer</option>
                <option value="Full Stack Developer">Full Stack Developer</option>
                <option value="Data Scientist">Data Scientist</option>
                <option value="Machine Learning Engineer">Machine Learning Engineer</option>
                <option value="DevOps Engineer">DevOps Engineer</option>
                <option value="Cyber Security Analyst">Cyber Security Analyst</option>
              </select>
            </div>

            {/* Drag and Drop Zone */}
            <div
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              className="border-2 border-dashed border-gray-800 hover:border-primary/50 transition-all rounded-2xl p-6 text-center cursor-pointer bg-cardbg/20 space-y-3 relative group"
            >
              <input
                type="file"
                accept=".pdf,.docx,.doc"
                onChange={handleFileChange}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
              
              <div className="h-10 w-10 bg-primary/10 rounded-full flex items-center justify-center mx-auto text-primary border border-primary/10 group-hover:scale-105 transition-all">
                <Upload className="h-5 w-5" />
              </div>
              
              <div>
                <p className="text-xs font-bold text-gray-200">Drag & drop your file here</p>
                <p className="text-[10px] text-gray-500 mt-1">Accepts PDF, DOCX up to 10MB</p>
              </div>

              {selectedFile && (
                <div className="pt-2 border-t border-gray-850 flex items-center justify-center gap-2 text-xs text-secondary font-semibold">
                  <FileText className="h-4 w-4" />
                  <span className="truncate max-w-[180px]">{selectedFile.name}</span>
                </div>
              )}
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={loading || !selectedFile}
              className="w-full bg-primary hover:bg-primary/95 text-white font-bold py-3 px-4 rounded-xl shadow-lg border border-primary/20 glow-btn flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 text-sm"
            >
              {loading ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-t-transparent border-white"></div>
                  Analyzing Resume...
                </>
              ) : 'Analyze Resume'}
            </button>
          </form>
        </div>

        {/* Results Panel */}
        <div className="lg:col-span-2 space-y-6">
          {report ? (
            <div className="space-y-6">
              
              {/* Score card */}
              <div className="glass-card p-6 rounded-3xl flex flex-col sm:flex-row items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                  <div className="bg-primary/10 p-3 rounded-xl border border-primary/20 text-primary">
                    <FileCheck className="h-6 w-6" />
                  </div>
                  <div>
                    <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">ATS Audit Report</span>
                    <h3 className="text-md font-bold text-white mt-0.5">{uploadedFilename}</h3>
                    <p className="text-xs text-gray-400 mt-1">Evaluated against target: <strong className="text-primary">{targetRole}</strong></p>
                  </div>
                </div>

                {/* Score badge circle */}
                <div className={`px-6 py-4 rounded-2xl border text-center ${getScoreColor(report.ats_score)}`}>
                  <span className="text-[10px] uppercase font-bold tracking-wider block">ATS Score</span>
                  <span className="text-3xl font-black">{report.ats_score}%</span>
                </div>
              </div>

              {/* Skills Analysis */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Extracted Skills */}
                <div className="glass-card p-6 rounded-3xl space-y-3">
                  <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-2">
                    <CheckCircle className="h-4 w-4" /> Extracted Skills
                  </h4>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {report.skills.map((skill, idx) => (
                      <span key={idx} className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/10 px-2.5 py-1 rounded-lg text-xs font-semibold">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Missing Keywords */}
                <div className="glass-card p-6 rounded-3xl space-y-3">
                  <h4 className="text-xs font-bold text-red-400 uppercase tracking-wider flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4" /> Missing Keywords
                  </h4>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {report.missing_keywords.map((kw, idx) => (
                      <span key={idx} className="bg-red-500/10 text-red-400 border border-red-500/10 px-2.5 py-1 rounded-lg text-xs font-semibold">
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>

              </div>

              {/* Suggestions / Weak Sections */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Weak Sections */}
                <div className="glass-card p-6 rounded-3xl space-y-3">
                  <h4 className="text-xs font-bold text-yellow-500 uppercase tracking-wider flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4" /> Core Gaps
                  </h4>
                  <ul className="space-y-2 text-xs text-gray-300 list-disc list-inside">
                    {report.weak_sections.map((sect, idx) => (
                      <li key={idx} className="leading-relaxed">{sect}</li>
                    ))}
                  </ul>
                </div>

                {/* Suggestions */}
                <div className="glass-card p-6 rounded-3xl space-y-3">
                  <h4 className="text-xs font-bold text-primary uppercase tracking-wider flex items-center gap-2">
                    <Lightbulb className="h-4 w-4" /> Improvement Tips
                  </h4>
                  <ul className="space-y-2 text-xs text-gray-350 list-disc list-inside">
                    {report.suggestions.map((sug, idx) => (
                      <li key={idx} className="leading-relaxed">{sug}</li>
                    ))}
                  </ul>
                </div>

              </div>

              {/* AI Resume Improvement Re-writes */}
              <div className="glass-card p-6 rounded-3xl space-y-6">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <TrendingUp className="h-4.5 w-4.5 text-primary" /> Target Content Enhancements
                </h4>

                <div className="space-y-4 divide-y divide-gray-800">
                  {/* Summary */}
                  <div className="space-y-2 pb-4">
                    <span className="text-xs text-secondary font-bold">Recommended Summary Rewrite</span>
                    <p className="text-xs text-gray-300 leading-relaxed bg-cardbg/40 p-4 rounded-xl border border-gray-850 italic">
                      "{report.improvements.summary}"
                    </p>
                  </div>

                  {/* Skills layout */}
                  <div className="space-y-2 py-4">
                    <span className="text-xs text-secondary font-bold">Ideal Skills Section Layout</span>
                    <pre className="text-xs text-gray-400 font-mono leading-relaxed bg-cardbg/40 p-4 rounded-xl border border-gray-850 whitespace-pre-line">
                      {report.improvements.skills}
                    </pre>
                  </div>

                  {/* Projects layout */}
                  <div className="space-y-2 pt-4">
                    <span className="text-xs text-secondary font-bold">Example Bullet Points rewrite (X-Y-Z method)</span>
                    <div className="text-xs text-gray-300 leading-relaxed bg-cardbg/40 p-4 rounded-xl border border-gray-850 whitespace-pre-line">
                      {report.improvements.projects}
                    </div>
                  </div>
                </div>
              </div>

            </div>
          ) : (
            <div className="glass-card p-12 rounded-3xl text-center space-y-4">
              <FileText className="h-16 w-16 text-gray-700 mx-auto" />
              <div>
                <h3 className="text-md font-bold text-white">No Report Generated</h3>
                <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto leading-relaxed">
                  Upload your professional resume and select your target role to trigger the AI parser and ATS auditor.
                </p>
              </div>
            </div>
          )}
        </div>

      </div>

      {/* History List */}
      <div className="glass-card p-6 rounded-3xl space-y-4">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
          <Award className="h-4 w-4 text-primary" /> Past Resume Analyses
        </h3>
        
        {historyLoading ? (
          <div className="py-6 text-center text-xs text-gray-500">Checking data records...</div>
        ) : history.length === 0 ? (
          <div className="py-6 text-center text-xs text-gray-500">No past resume analyses stored in database.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-gray-800 text-gray-400 font-medium">
                  <th className="py-2.5 px-2">Filename</th>
                  <th className="py-2.5 px-2">Uploaded</th>
                  <th className="py-2.5 px-2 text-center">ATS Score</th>
                  <th className="py-2.5 px-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/40">
                {history.map((record) => (
                  <tr key={record.id} className="hover:bg-cardbg/20">
                    <td className="py-3 px-2 font-medium text-gray-200">{record.filename}</td>
                    <td className="py-3 px-2 text-gray-400">{new Date(record.created_at).toLocaleString()}</td>
                    <td className="py-3 px-2 text-center font-bold text-white">
                      <span className={`px-2 py-0.5 rounded text-[11px] font-bold
                        ${record.ats_score >= 80 ? 'text-emerald-400 bg-emerald-500/10' : 
                          record.ats_score >= 60 ? 'text-yellow-400 bg-yellow-500/10' : 
                          'text-red-400 bg-red-500/10'}
                      `}>
                        {record.ats_score}%
                      </span>
                    </td>
                    <td className="py-3 px-2 text-right">
                      <button
                        onClick={() => {
                          setReport(record.analysis);
                          setUploadedFilename(record.filename);
                        }}
                        className="text-xs text-primary hover:underline font-bold cursor-pointer"
                      >
                        Restore Report
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
};
export default ResumeAnalyzer;
