import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '../hooks/useAuth';
import { authService } from '../services/auth';
import { User as UserIcon, Mail, Lock, Briefcase, Award, Save, Cpu } from 'lucide-react';

const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().optional().refine((val) => !val || val.length >= 6, {
    message: "Password must be at least 6 characters if specified",
  }),
  preferred_role: z.string(),
  experience_level: z.string(),
  preferred_model: z.string(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export const Profile: React.FC = () => {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { register, handleSubmit, formState: { errors } } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
      preferred_role: user?.preferred_role || 'Frontend Developer',
      experience_level: user?.experience_level || 'Intermediate',
      preferred_model: user?.preferred_model || 'llama3.1',
    }
  });

  const onSubmit = async (data: ProfileFormValues) => {
    setLoading(true);
    setSuccess(false);
    setError(null);
    try {
      const updatedUser = await authService.updateProfile({
        name: data.name,
        email: data.email,
        password: data.password || undefined,
        preferred_role: data.preferred_role,
        experience_level: data.experience_level,
        preferred_model: data.preferred_model,
      });
      updateUser(updatedUser);
      setSuccess(true);
      // Automatically hide success alert after 3 seconds
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to update profile. Email might be in use.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 space-y-8 bg-background min-h-screen text-gray-100 pb-20">
      
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white font-sans">User Profile</h1>
        <p className="text-sm text-gray-400 mt-1">Configure your personal preferences, target roles, and credentials.</p>
      </div>

      <div className="max-w-3xl mx-auto">
        <div className="glass-card p-8 rounded-3xl space-y-6">
          
          {/* Alerts */}
          {success && (
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm">
              Your profile changes have been saved successfully.
            </div>
          )}

          {error && (
            <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Name */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">Full Name</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-500 pointer-events-none">
                    <UserIcon className="h-4.5 w-4.5" />
                  </span>
                  <input
                    type="text"
                    className={`w-full pl-11 glass-input text-sm ${errors.name ? 'border-red-500/50' : ''}`}
                    {...register('name')}
                  />
                </div>
                {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name.message}</p>}
              </div>

              {/* Email */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">Email Address</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-500 pointer-events-none">
                    <Mail className="h-4.5 w-4.5" />
                  </span>
                  <input
                    type="email"
                    className={`w-full pl-11 glass-input text-sm ${errors.email ? 'border-red-500/50' : ''}`}
                    {...register('email')}
                  />
                </div>
                {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email.message}</p>}
              </div>

              {/* Password */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">Update Password (Optional)</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-500 pointer-events-none">
                    <Lock className="h-4.5 w-4.5" />
                  </span>
                  <input
                    type="password"
                    placeholder="Leave blank to keep current"
                    className={`w-full pl-11 glass-input text-sm ${errors.password ? 'border-red-500/50' : ''}`}
                    {...register('password')}
                  />
                </div>
                {errors.password && <p className="text-xs text-red-400 mt-1">{errors.password.message}</p>}
              </div>

              {/* Preferred Role */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">Preferred Job Role</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-500 pointer-events-none">
                    <Briefcase className="h-4.5 w-4.5" />
                  </span>
                  <select
                    className="w-full pl-11 glass-input text-sm bg-cardbg cursor-pointer"
                    {...register('preferred_role')}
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
              </div>

              {/* Experience Level */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">Experience Level</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-500 pointer-events-none">
                    <Award className="h-4.5 w-4.5" />
                  </span>
                  <select
                    className="w-full pl-11 glass-input text-sm bg-cardbg cursor-pointer"
                    {...register('experience_level')}
                  >
                    <option value="Beginner">Beginner / Junior</option>
                    <option value="Intermediate">Intermediate / Mid-Level</option>
                    <option value="Advanced">Advanced / Senior</option>
                  </select>
                </div>
              </div>

              {/* Preferred Model */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">Preferred AI Model</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-500 pointer-events-none">
                    <Cpu className="h-4.5 w-4.5" />
                  </span>
                  <select
                    className="w-full pl-11 glass-input text-sm bg-cardbg cursor-pointer"
                    {...register('preferred_model')}
                  >
                    <option value="llama3.1">Llama 3.1 (Recommended)</option>
                    <option value="mistral">Mistral</option>
                    <option value="gemma">Gemma</option>
                    <option value="phi3">Phi-3</option>
                  </select>
                </div>
              </div>

            </div>

            {/* Submit */}
            <div className="pt-4 border-t border-gray-800 flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="bg-primary hover:bg-primary/95 text-white font-bold px-5 py-3 rounded-xl shadow-lg border border-primary/20 glow-btn flex items-center gap-2 cursor-pointer text-sm disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                {loading ? 'Saving Changes...' : 'Save Profile Settings'}
              </button>
            </div>

          </form>

        </div>
      </div>

    </div>
  );
};
export default Profile;
