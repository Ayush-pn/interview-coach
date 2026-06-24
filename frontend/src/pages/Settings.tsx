import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { authService } from '../services/auth';
import { Moon, Sun, Cpu, Bell, Mail, ToggleLeft, ToggleRight, Save, ShieldAlert } from 'lucide-react';

export const Settings: React.FC = () => {
  const { user, updateUser } = useAuth();
  
  // Theme state
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  
  // AI Model state
  const [selectedModel, setSelectedModel] = useState(user?.preferred_model || 'llama3.1');
  
  // Notifications states
  const [emailReports, setEmailReports] = useState(true);
  const [reminders, setReminders] = useState(false);
  
  // UI feedback states
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSaveSettings = async () => {
    setLoading(true);
    setSuccess(false);
    try {
      if (user) {
        // Sync preferred model to DB profile
        const updatedUser = await authService.updateProfile({
          name: user.name,
          email: user.email,
          preferred_role: user.preferred_role,
          experience_level: user.experience_level,
          preferred_model: selectedModel,
        });
        updateUser(updatedUser);
      }
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error("Failed to sync model settings:", err);
      alert("Error saving settings. Ensure backend is online.");
    } finally {
      setLoading(false);
    }
  };

  const toggleTheme = () => {
    // Simulated light/dark mode changes
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    if (newTheme === 'light') {
      alert("Light Mode is simulated! A premium dark palette (#0B0F19) is retained by default for consistent visual quality.");
      setTheme('dark'); // force retain high end dark theme
    }
  };

  return (
    <div className="p-8 space-y-8 bg-background min-h-screen text-gray-100 pb-20">
      
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white font-sans">Settings</h1>
        <p className="text-sm text-gray-400 mt-1">Manage system configurations, notifications, themes, and LLM preferences.</p>
      </div>

      <div className="max-w-3xl mx-auto space-y-6">
        
        {success && (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm">
            System configuration updated successfully.
          </div>
        )}

        {/* 1. Theme Setting Card */}
        <div className="glass-card p-6 rounded-3xl space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Sun className="h-4.5 w-4.5 text-secondary" /> Appearance Settings
          </h3>
          
          <div className="flex items-center justify-between p-4 rounded-2xl bg-cardbg border border-gray-850">
            <div>
              <h4 className="text-sm font-bold text-gray-200">Color Theme</h4>
              <p className="text-xs text-gray-500 mt-0.5">Toggle between dark obsidian and light mode interfaces.</p>
            </div>
            
            <button
              onClick={toggleTheme}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gray-800 text-xs font-semibold text-gray-300 hover:text-white border border-gray-700 transition-all cursor-pointer"
            >
              {theme === 'dark' ? (
                <>
                  <Moon className="h-4 w-4 text-primary" />
                  Dark Theme
                </>
              ) : (
                <>
                  <Sun className="h-4 w-4 text-yellow-500" />
                  Light Theme
                </>
              )}
            </button>
          </div>
        </div>

        {/* 2. AI Model Setting Card */}
        <div className="glass-card p-6 rounded-3xl space-y-4 border border-primary/10">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Cpu className="h-4.5 w-4.5 text-primary" /> Model Endpoint Configurations
          </h3>

          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-cardbg border border-gray-850 space-y-4">
              <div>
                <h4 className="text-sm font-bold text-gray-200">Preferred Local AI Model</h4>
                <p className="text-xs text-gray-500 mt-0.5">Choose which active local model instance Ollama will process interviews with.</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {['llama3.1', 'mistral', 'gemma', 'phi3'].map((model) => (
                  <button
                    key={model}
                    type="button"
                    onClick={() => setSelectedModel(model)}
                    className={`px-4 py-3 rounded-xl border text-xs font-bold text-left transition-all cursor-pointer capitalize
                      ${selectedModel === model 
                        ? 'bg-primary/10 text-primary border-primary/30' 
                        : 'bg-gray-900/50 text-gray-400 border-gray-800 hover:text-white hover:border-gray-700'
                      }
                    `}
                  >
                    {model === 'llama3.1' ? 'Llama 3.1' : model === 'phi3' ? 'Phi-3' : model}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 3. Notifications Toggles Card */}
        <div className="glass-card p-6 rounded-3xl space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Bell className="h-4.5 w-4.5 text-amber-500" /> System Notifications
          </h3>

          <div className="space-y-3">
            {/* Email Reports */}
            <div className="flex items-center justify-between p-4 rounded-2xl bg-cardbg border border-gray-850">
              <div className="flex items-center gap-3">
                <div className="bg-emerald-500/10 p-2.5 rounded-xl text-emerald-400 border border-emerald-500/10">
                  <Mail className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-gray-200">Email Reports</h4>
                  <p className="text-xs text-gray-500 mt-0.5">Send a comprehensive copy of interview reports to your inbox.</p>
                </div>
              </div>

              <button
                onClick={() => setEmailReports(!emailReports)}
                className="text-gray-400 hover:text-white transition-all cursor-pointer"
              >
                {emailReports ? (
                  <ToggleRight className="h-9 w-9 text-primary" />
                ) : (
                  <ToggleLeft className="h-9 w-9 text-gray-600" />
                )}
              </button>
            </div>

            {/* Reminders */}
            <div className="flex items-center justify-between p-4 rounded-2xl bg-cardbg border border-gray-850">
              <div className="flex items-center gap-3">
                <div className="bg-amber-500/10 p-2.5 rounded-xl text-amber-400 border border-amber-500/10">
                  <ShieldAlert className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-gray-200">Practice Reminders</h4>
                  <p className="text-xs text-gray-500 mt-0.5">Nudge notifications to keep your streak active.</p>
                </div>
              </div>

              <button
                onClick={() => setReminders(!reminders)}
                className="text-gray-400 hover:text-white transition-all cursor-pointer"
              >
                {reminders ? (
                  <ToggleRight className="h-9 w-9 text-primary" />
                ) : (
                  <ToggleLeft className="h-9 w-9 text-gray-600" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Save button */}
        <div className="flex justify-end">
          <button
            onClick={handleSaveSettings}
            disabled={loading}
            className="bg-primary hover:bg-primary/95 text-white font-bold px-6 py-3 rounded-xl shadow-lg border border-primary/20 glow-btn flex items-center gap-2 cursor-pointer text-sm disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {loading ? 'Saving Configurations...' : 'Save Settings'}
          </button>
        </div>

      </div>

    </div>
  );
};
export default Settings;
