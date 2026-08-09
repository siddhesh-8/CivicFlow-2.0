import React from 'react';
import { useAppStore } from '../lib/store';
import { UserRole } from '../types';
import { INITIAL_USERS } from '../lib/mockData';
import { Building2, X, Sparkles, LogIn, UserPlus } from 'lucide-react';

export const AuthModal: React.FC = () => {
  const { isAuthModalOpen, setAuthModalOpen, setCurrentUser, addToast } = useAppStore();
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [isSignUp, setIsSignUp] = React.useState(false);

  if (!isAuthModalOpen) return null;

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    const newUser = {
      id: `user-${Date.now()}`,
      name: email.split('@')[0],
      email,
      role: 'citizen' as UserRole,
      created_at: new Date().toISOString()
    };

    setCurrentUser(newUser);
    addToast({ title: isSignUp ? 'Account Created' : 'Logged In', description: `Welcome back, ${newUser.name}!`, type: 'success' });
    setAuthModalOpen(false);
  };

  const handleSelectPreset = (user: typeof INITIAL_USERS[0]) => {
    setCurrentUser(user);
    addToast({ title: 'Logged In as Demo Account', description: `Signed in as ${user.name} (${user.role}).`, type: 'success' });
    setAuthModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-6 border border-slate-200 shadow-2xl relative">
        
        <button
          onClick={() => setAuthModalOpen(false)}
          className="absolute right-4 top-4 p-2 text-slate-400 hover:text-slate-800"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-bold text-slate-900 text-lg">{isSignUp ? 'Create CivicFlow Account' : 'Sign In to CivicFlow'}</h2>
            <p className="text-xs text-slate-500">Access citizen issue reports and governance tools.</p>
          </div>
        </div>

        {/* Demo Quick Account Selectors */}
        <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 space-y-2">
          <div className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">Quick Demo Login Presets</div>
          <div className="grid grid-cols-2 gap-2">
            {INITIAL_USERS.slice(0, 4).map((u) => (
              <button
                key={u.id}
                onClick={() => handleSelectPreset(u)}
                className="p-2 bg-white rounded-xl border border-slate-200 text-left hover:border-blue-400 transition"
              >
                <div className="font-bold text-xs text-slate-800 truncate">{u.name}</div>
                <div className="text-[10px] text-blue-600 font-mono capitalize">{u.role.replace('_', ' ')}</div>
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleAuthSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
            <input
              type="email"
              required
              placeholder="you@example.org"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-3 text-xs rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
            <input
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-3 text-xs rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-500/20 transition flex items-center justify-center gap-2"
          >
            {isSignUp ? <UserPlus className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
            {isSignUp ? 'Sign Up' : 'Sign In'}
          </button>
        </form>

        <div className="text-center text-xs text-slate-500">
          {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button
            type="button"
            onClick={() => setIsSignUp(!isSignUp)}
            className="text-blue-600 font-bold hover:underline"
          >
            {isSignUp ? 'Sign In' : 'Sign Up'}
          </button>
        </div>

      </div>
    </div>
  );
};
