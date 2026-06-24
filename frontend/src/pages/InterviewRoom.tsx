import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { interviewService, InterviewSession, EvaluationResult, RespondResponse } from '../services/interview';
import { 
  Play, 
  Video, 
  VideoOff, 
  Mic, 
  MicOff, 
  Volume2, 
  Pause, 
  SkipForward, 
  StopCircle, 
  ArrowLeft,
  Calendar,
  Award,
  ThumbsUp,
  ThumbsDown,
  Lightbulb,
  CheckCircle,
  HelpCircle,
  HelpCircle as QuestionIcon
} from 'lucide-react';

export const InterviewRoom: React.FC = () => {
  const navigate = useNavigate();
  
  // App Phase: 'wizard' | 'session' | 'report'
  const [phase, setPhase] = useState<'wizard' | 'session' | 'report'>('wizard');
  
  // Wizard state
  const [role, setRole] = useState('Frontend Developer');
  const [category, setCategory] = useState('Technical Interview');
  const [difficulty, setDifficulty] = useState('Intermediate');
  const [questionCount, setQuestionCount] = useState(5);
  const [loading, setLoading] = useState(false);

  // Active Session state
  const [session, setSession] = useState<InterviewSession | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(5);
  const [answerText, setAnswerText] = useState('');
  const [lastEvaluation, setLastEvaluation] = useState<EvaluationResult | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const timerRef = useRef<any>(null);

  // Webcam stream state
  const [useWebcam, setUseWebcam] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Speech-to-Text state
  const [isRecording, setIsRecording] = useState(false);
  const recognitionRef = useRef<any>(null);

  // Final Report state
  const [finalFeedback, setFinalFeedback] = useState<EvaluationResult | null>(null);
  const [qaHistory, setQaHistory] = useState<any[]>([]);

  // 1. Manage Timer
  useEffect(() => {
    if (phase === 'session' && !isPaused) {
      timerRef.current = setInterval(() => {
        setElapsedTime((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [phase, isPaused]);

  // 2. Manage Webcam Capture
  useEffect(() => {
    if (useWebcam) {
      navigator.mediaDevices.getUserMedia({ video: true, audio: false })
        .then((stream) => {
          streamRef.current = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        })
        .catch((err) => {
          console.error("Webcam access denied:", err);
          alert("Could not access camera. Please check permissions.");
          setUseWebcam(false);
        });
    } else {
      stopWebcam();
    }
    
    return () => {
      stopWebcam();
    };
  }, [useWebcam]);

  const stopWebcam = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  // 3. Text-to-Speech (Speaking the Question)
  const speakQuestion = () => {
    if ('speechSynthesis' in window && currentQuestion) {
      // Cancel active voice to avoid stacking
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(currentQuestion);
      utterance.rate = 0.95; // slightly slower for professional tone
      window.speechSynthesis.speak(utterance);
    } else {
      alert("Text-to-speech is not supported in this browser.");
    }
  };

  // 4. Speech-to-Text (Recording the Answer)
  const toggleRecording = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      alert("Vocal dictation (Speech-to-Text) is not supported in this browser. Please use Chrome/Edge.");
      return;
    }

    if (isRecording) {
      // Stop
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsRecording(false);
    } else {
      // Start
      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = false;
      rec.lang = 'en-US';

      rec.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript + ' ';
        }
        setAnswerText((prev) => prev + transcript);
      };

      rec.onerror = (err: any) => {
        console.error("Speech recognition error:", err);
        setIsRecording(false);
      };

      rec.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = rec;
      rec.start();
      setIsRecording(true);
    }
  };

  // 5. Start Session Action
  const handleStart = async () => {
    setLoading(true);
    try {
      const activeSession = await interviewService.start({
        role,
        category,
        difficulty,
        question_count: questionCount
      });
      setSession(activeSession);
      setCurrentQuestion(activeSession.current_question);
      setCurrentIndex(activeSession.current_index);
      setTotalQuestions(activeSession.total_questions);
      setElapsedTime(0);
      setAnswerText('');
      setLastEvaluation(null);
      setPhase('session');
    } catch (err) {
      console.error("Failed to initiate interview:", err);
      alert("Database error initiating interview. Ensure uvicorn backend is running.");
    } finally {
      setLoading(false);
    }
  };

  // 6. Submit Answer Action
  const handleSubmitAnswer = async () => {
    if (!session) return;
    if (!answerText.trim()) {
      alert("Please provide an answer or click Skip if you cannot respond.");
      return;
    }

    setLoading(true);
    try {
      const response: RespondResponse = await interviewService.respond(session.id, answerText);
      setLastEvaluation(response.evaluation);
      
      if (response.status === 'completed') {
        // Complete flow
        setFinalFeedback(response.final_feedback || null);
        
        // Fetch full transcript details for final report
        const fullDetail = await interviewService.getDetail(session.id);
        setQaHistory(fullDetail.qa);
        
        // Stop camera
        setUseWebcam(false);
        setPhase('report');
      } else {
        // Next Question
        setCurrentQuestion(response.next_question || '');
        setCurrentIndex(response.current_index);
        setAnswerText('');
      }
    } catch (err) {
      console.error("Failed to submit response:", err);
      alert("API request error. Failed to record response.");
    } finally {
      setLoading(false);
    }
  };

  // 7. Skip Question Action
  const handleSkip = async () => {
    if (!session) return;
    setLoading(true);
    try {
      const response = await interviewService.skip(session.id);
      setLastEvaluation(response.evaluation);
      
      if (response.status === 'completed') {
        setFinalFeedback(response.final_feedback || null);
        const fullDetail = await interviewService.getDetail(session.id);
        setQaHistory(fullDetail.qa);
        setUseWebcam(false);
        setPhase('report');
      } else {
        setCurrentQuestion(response.next_question || '');
        setCurrentIndex(response.current_index);
        setAnswerText('');
      }
    } catch (err) {
      console.error("Failed to skip question:", err);
    } finally {
      setLoading(false);
    }
  };

  // 8. End Session Early Action
  const handleEndEarly = async () => {
    if (!session) return;
    if (!confirm("Are you sure you want to end this interview session early? You will receive evaluation up to the current progress.")) return;
    
    setLoading(true);
    try {
      const response = await interviewService.complete(session.id);
      setFinalFeedback(response.final_feedback);
      const fullDetail = await interviewService.getDetail(session.id);
      setQaHistory(fullDetail.qa);
      setUseWebcam(false);
      setPhase('report');
    } catch (err) {
      console.error("Failed to terminate interview:", err);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="p-8 space-y-8 bg-background min-h-screen text-gray-100 pb-20">
      {/* ----------------- PHASE 1: WIZARD CONFIGURATION ----------------- */}
      {phase === 'wizard' && (
        <div className="max-w-3xl mx-auto space-y-8">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white font-sans">Practice Arena</h1>
            <p className="text-sm text-gray-400 mt-1">Configure your mock interview session settings and launch your AI coach.</p>
          </div>

          <div className="glass-card p-8 rounded-3xl space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Target Job Role */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">Target Job Role</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full glass-input bg-cardbg cursor-pointer"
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

              {/* Interview Category */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">Interview Type</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full glass-input bg-cardbg cursor-pointer"
                >
                  <option value="HR Interview">HR Interview</option>
                  <option value="Technical Interview">Technical Interview</option>
                  <option value="Behavioral Interview">Behavioral Interview</option>
                  <option value="Aptitude Interview">Aptitude Interview</option>
                  <option value="System Design Interview">System Design Interview</option>
                </select>
              </div>

              {/* Difficulty Level */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">Difficulty Level</label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="w-full glass-input bg-cardbg cursor-pointer"
                >
                  <option value="Beginner">Beginner / Junior</option>
                  <option value="Intermediate">Intermediate / Mid-Level</option>
                  <option value="Advanced">Advanced / Senior</option>
                </select>
              </div>

              {/* Number of Questions */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">Total Questions</label>
                <select
                  value={questionCount}
                  onChange={(e) => setQuestionCount(Number(e.target.value))}
                  className="w-full glass-input bg-cardbg cursor-pointer"
                >
                  <option value="3">3 Questions</option>
                  <option value="5">5 Questions</option>
                  <option value="8">8 Questions</option>
                  <option value="10">10 Questions</option>
                </select>
              </div>

            </div>

            <div className="pt-4 border-t border-gray-800 flex justify-end">
              <button
                onClick={handleStart}
                disabled={loading}
                className="bg-primary hover:bg-primary/95 text-white font-bold px-6 py-3 rounded-xl shadow-lg border border-primary/20 glow-btn flex items-center gap-2 cursor-pointer text-sm disabled:opacity-50"
              >
                {loading ? 'Generating Scenario...' : 'Launch AI Interviewer'}
                <Play className="h-4 w-4 fill-white" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ----------------- PHASE 2: LIVE SESSION INTERVIEW ----------------- */}
      {phase === 'session' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Interview Panel */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Session Header Status */}
            <div className="glass-card p-6 rounded-3xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="text-[10px] text-primary font-bold uppercase tracking-wider">{role} • {category}</span>
                <h3 className="text-sm font-semibold text-gray-400">
                  Question {currentIndex + 1} of {totalQuestions}
                </h3>
                {/* Progress Bar */}
                <div className="w-48 h-1.5 bg-gray-800 rounded-full mt-2 overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-primary to-secondary transition-all duration-300"
                    style={{ width: `${((currentIndex + 1) / totalQuestions) * 100}%` }}
                  ></div>
                </div>
              </div>

              {/* Timer Controls */}
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider block">Duration</span>
                  <span className="font-mono text-xl font-bold text-white">{formatTime(elapsedTime)}</span>
                </div>
                
                {/* Pause Button */}
                <button
                  onClick={() => setIsPaused(!isPaused)}
                  className={`p-3 rounded-xl border transition-all ${isPaused ? 'bg-amber-500/20 text-amber-400 border-amber-500/30' : 'bg-cardbg text-gray-400 border-gray-800 hover:text-white'}`}
                >
                  <Pause className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* AI Question Console */}
            <div className="glass-card p-8 rounded-3xl space-y-4 border border-primary/10 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full blur-xl pointer-events-none"></div>
              
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-primary/20 flex items-center justify-center border border-primary/20 text-primary animate-pulse">
                  <span className="text-xs font-bold uppercase">AI</span>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider">AI Interviewer</h4>
                </div>
              </div>

              <div className="space-y-4 pt-2">
                <p className="text-lg font-bold text-white leading-relaxed">
                  {currentQuestion || "Formulating next question..."}
                </p>

                {/* Speak button */}
                <button
                  onClick={speakQuestion}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-800 text-xs text-gray-300 hover:text-white border border-gray-700/60 transition-all cursor-pointer"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  Read Aloud
                </button>
              </div>
            </div>

            {/* Candidate Answer Console */}
            <div className={`glass-card p-6 rounded-3xl space-y-4 ${isPaused ? 'opacity-30 pointer-events-none' : ''}`}>
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">Your Answer</label>
                
                {/* Speech Dictation Button */}
                <button
                  onClick={toggleRecording}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer
                    ${isRecording 
                      ? 'bg-red-500/20 text-red-400 border-red-500/30 animate-voice' 
                      : 'bg-cardbg text-gray-400 border-gray-800 hover:text-white'
                    }
                  `}
                >
                  {isRecording ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
                  {isRecording ? 'Stop Dictating' : 'Speak Answer'}
                </button>
              </div>

              <textarea
                value={answerText}
                onChange={(e) => setAnswerText(e.target.value)}
                placeholder="Type your response here or use vocal dictation..."
                rows={6}
                className="w-full bg-cardbg/40 border border-gray-800 rounded-2xl p-4 text-white placeholder-gray-500 focus:outline-none focus:border-primary transition-all duration-200"
              ></textarea>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 border-t border-gray-850">
                <button
                  onClick={handleEndEarly}
                  disabled={loading}
                  className="text-xs text-red-400 hover:text-red-300 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 px-4 py-2.5 rounded-xl transition-all font-bold w-full sm:w-auto"
                >
                  End Session
                </button>

                <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                  {/* Skip */}
                  <button
                    onClick={handleSkip}
                    disabled={loading}
                    className="bg-cardbg border border-gray-800 text-gray-400 hover:text-white font-bold px-4 py-2.5 rounded-xl text-xs transition-all flex items-center gap-1.5 w-full sm:w-auto justify-center cursor-pointer"
                  >
                    <SkipForward className="h-3.5 w-3.5" />
                    Skip Question
                  </button>
                  {/* Submit */}
                  <button
                    onClick={handleSubmitAnswer}
                    disabled={loading}
                    className="bg-primary hover:bg-primary/95 text-white font-bold px-6 py-2.5 rounded-xl text-xs shadow-lg border border-primary/20 glow-btn flex items-center gap-1.5 w-full sm:w-auto justify-center cursor-pointer"
                  >
                    {loading ? 'Evaluating...' : 'Submit Answer'}
                    <CheckCircle className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

            </div>

          </div>

          {/* Sidebar Panel: Webcam Feed & AI Coach Avatar */}
          <div className="space-y-6">
            
            {/* Simulated/Real Video Feed */}
            <div className="glass-card p-6 rounded-3xl space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <Video className="h-4.5 w-4.5 text-secondary" />
                  Candidate Feed
                </h4>
                
                {/* Video Switch */}
                <button
                  onClick={() => setUseWebcam(!useWebcam)}
                  className={`p-2 rounded-lg border text-xs font-semibold transition-all cursor-pointer
                    ${useWebcam ? 'bg-secondary/20 text-secondary border-secondary/30' : 'bg-cardbg text-gray-500 border-gray-800'}
                  `}
                >
                  {useWebcam ? <VideoOff className="h-4 w-4" /> : <Video className="h-4 w-4" />}
                </button>
              </div>

              {/* Feed Screen */}
              <div className="aspect-video bg-gray-900 border border-gray-800 rounded-2xl relative overflow-hidden flex items-center justify-center">
                {useWebcam ? (
                  <video 
                    ref={videoRef} 
                    autoPlay 
                    playsInline 
                    muted 
                    className="w-full h-full object-cover rounded-2xl scale-x-[-1]"
                  />
                ) : (
                  <div className="text-center space-y-2 p-4">
                    <div className="h-10 w-10 bg-gray-800 border border-gray-700/60 rounded-full flex items-center justify-center mx-auto text-gray-500">
                      <Video className="h-5 w-5" />
                    </div>
                    <p className="text-xs text-gray-500">Camera preview is deactivated.</p>
                  </div>
                )}
              </div>
            </div>

            {/* AI Evaluator Feedback Box (Updates on every answer submission) */}
            <div className="glass-card p-6 rounded-3xl space-y-4 border border-secondary/10">
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <Award className="h-4.5 w-4.5 text-primary" /> Live Coach Feedback
              </h4>

              {lastEvaluation ? (
                <div className="space-y-4">
                  {/* Visual score */}
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-full border-2 border-primary bg-primary/5 flex items-center justify-center font-bold text-white">
                      {lastEvaluation.overall_score}/10
                    </div>
                    <div>
                      <h5 className="text-xs font-bold text-gray-200">Last Answer Rating</h5>
                      <span className="text-[10px] text-gray-500">Comm: {lastEvaluation.communication_score} • Tech: {lastEvaluation.technical_score}</span>
                    </div>
                  </div>

                  {/* Immediate Suggestions list */}
                  <div className="space-y-2 pt-2 border-t border-gray-850">
                    <span className="text-[10px] text-primary font-bold uppercase tracking-wider flex items-center gap-1.5">
                      <Lightbulb className="h-3 w-3" /> Quick Tip
                    </span>
                    <p className="text-xs text-gray-300 leading-relaxed italic">
                      "{lastEvaluation.suggestions[0] || 'Keep answers concise and clear.'}"
                    </p>
                  </div>
                </div>
              ) : (
                <div className="py-8 text-center text-xs text-gray-500">
                  <HelpCircle className="h-8 w-8 mx-auto text-gray-700 mb-2" />
                  Your AI evaluator will display advice and metrics here after you submit your first answer.
                </div>
              )}
            </div>

          </div>

        </div>
      )}

      {/* ----------------- PHASE 3: EVALUATION FINAL REPORT ----------------- */}
      {phase === 'report' && finalFeedback && (
        <div className="max-w-4xl mx-auto space-y-8 pb-12">
          {/* Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs text-primary font-bold uppercase tracking-wider">Evaluation Concluded</span>
              <h1 className="text-2xl font-bold tracking-tight text-white font-sans mt-0.5">Session Feedback Report</h1>
              <p className="text-sm text-gray-400 mt-1">Review qualitative analyses and targeted improvements for this role.</p>
            </div>
            
            <button
              onClick={() => {
                setPhase('wizard');
                setSession(null);
                setFinalFeedback(null);
                setQaHistory([]);
              }}
              className="bg-primary hover:bg-primary/95 text-white font-bold px-5 py-3 rounded-xl shadow-lg border border-primary/20 glow-btn flex items-center gap-2 cursor-pointer text-sm"
            >
              Back to Arena
            </button>
          </div>

          {/* Scores Overview Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="glass-card p-6 rounded-3xl text-center space-y-1">
              <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Overall Grade</span>
              <div className="text-3xl font-black text-primary">{finalFeedback.overall_score}/10</div>
            </div>
            <div className="glass-card p-6 rounded-3xl text-center space-y-1">
              <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Technical Mastery</span>
              <div className="text-3xl font-black text-secondary">{finalFeedback.technical_score}/10</div>
            </div>
            <div className="glass-card p-6 rounded-3xl text-center space-y-1">
              <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Communication</span>
              <div className="text-3xl font-black text-emerald-400">{finalFeedback.communication_score}/10</div>
            </div>
            <div className="glass-card p-6 rounded-3xl text-center space-y-1">
              <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Confidence Metric</span>
              <div className="text-3xl font-black text-yellow-500">{finalFeedback.confidence_score}/10</div>
            </div>
          </div>

          {/* Strengths & Weaknesses Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Key Strengths */}
            <div className="bg-emerald-500/5 border border-emerald-500/10 p-6 rounded-3xl space-y-4">
              <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-2">
                <ThumbsUp className="h-4.5 w-4.5" /> Key Strengths
              </h4>
              <ul className="space-y-3 text-sm text-gray-300 list-disc list-inside">
                {finalFeedback.strengths.map((str, idx) => (
                  <li key={idx} className="leading-relaxed">{str}</li>
                ))}
              </ul>
            </div>

            {/* Areas of Improvement */}
            <div className="bg-red-500/5 border border-red-500/10 p-6 rounded-3xl space-y-4">
              <h4 className="text-xs font-bold text-red-400 uppercase tracking-wider flex items-center gap-2">
                <ThumbsDown className="h-4.5 w-4.5" /> Core Gaps
              </h4>
              <ul className="space-y-3 text-sm text-gray-300 list-disc list-inside">
                {finalFeedback.weaknesses.map((weak, idx) => (
                  <li key={idx} className="leading-relaxed">{weak}</li>
                ))}
              </ul>
            </div>

            {/* Actionable Advice */}
            <div className="bg-amber-500/5 border border-amber-500/10 p-6 rounded-3xl space-y-4">
              <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-2">
                <Lightbulb className="h-4.5 w-4.5" /> Action Steps
              </h4>
              <ul className="space-y-3 text-sm text-gray-300 list-disc list-inside">
                {finalFeedback.suggestions.map((sug, idx) => (
                  <li key={idx} className="leading-relaxed">{sug}</li>
                ))}
              </ul>
            </div>

          </div>

          {/* Transcript Walkthrough */}
          <div className="space-y-6">
            <h3 className="text-md font-bold text-white flex items-center gap-2">
              <QuestionIcon className="h-5 w-5 text-primary" /> Detail QA Transcript
            </h3>

            <div className="space-y-4">
              {qaHistory.map((item, idx) => (
                <div key={idx} className="glass-card p-6 rounded-3xl space-y-4">
                  <div>
                    <span className="text-[10px] text-primary font-bold uppercase tracking-wider">Question {idx + 1}</span>
                    <p className="text-md font-bold text-white mt-1 leading-relaxed">{item.question}</p>
                  </div>

                  <div className="pl-4 border-l-2 border-gray-800 space-y-3">
                    <div>
                      <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Your Answer</span>
                      <p className="text-sm text-gray-350 mt-1 italic leading-relaxed">
                        {item.answer ? `"${item.answer}"` : 'Skipped'}
                      </p>
                    </div>

                    {item.evaluation && (
                      <div className="p-4 bg-cardbg rounded-2xl border border-gray-850 space-y-2 mt-2">
                        <div className="flex flex-wrap items-center gap-4 text-xs font-bold">
                          <span className="text-primary">Grade: {item.evaluation.overall_score}/10</span>
                          <span className="text-secondary">Technical: {item.evaluation.technical_score}/10</span>
                          <span className="text-emerald-400">Communication: {item.evaluation.communication_score}/10</span>
                        </div>
                        <ul className="text-xs text-gray-400 space-y-1 list-disc list-inside mt-2 leading-relaxed">
                          {item.evaluation.suggestions.map((sug: string, i: number) => (
                            <li key={i}>{sug}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}
    </div>
  );
};
export default InterviewRoom;
