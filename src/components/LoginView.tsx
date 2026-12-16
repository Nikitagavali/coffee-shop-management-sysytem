import React, { useState } from 'react';
import { Coffee, Lock, User } from 'lucide-react';

interface LoginViewProps {
  onLogin: (username: string) => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim() === 'admin' && password === 'admin123') {
      setError('');
      onLogin(username.trim());
    } else {
      setError('Invalid credentials. Use admin / admin123 for local testing.');
    }
  };

  const handleDemoSignIn = () => {
    setUsername('admin');
    setPassword('admin123');
    setError('');
    onLogin('admin');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-[#3E2723] via-[#5D4037] to-[#795548]">
      <div className="w-full max-w-md bg-white border border-[#E5D5C3] rounded-2xl p-8 shadow-xl">
        <div className="text-center mb-8">
          <div className="mx-auto w-14 h-14 rounded-xl bg-[#F5EBDD] text-[#3E2723] flex items-center justify-center mb-4">
            <Coffee className="w-7 h-7" />
          </div>
          <h1 className="font-display text-3xl font-bold text-[#3E2723] tracking-tight">
            Roast &amp; Crumb
          </h1>
          <p className="text-sm text-[#795548] mt-1">
            Coffee Shop Management System · Admin Portal
          </p>
        </div>

        {error && (
          <div className="mb-5 p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="login-username" className="block text-sm font-medium text-[#3E2723] mb-1.5">
              Username
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#795548] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="login-username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter admin username"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#E5D5C3] bg-[#FFF8E7]/40 text-[#2C1B18] focus:outline-none focus:ring-2 focus:ring-[#795548]"
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="login-password" className="block text-sm font-medium text-[#3E2723] mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#795548] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#E5D5C3] bg-[#FFF8E7]/40 text-[#2C1B18] focus:outline-none focus:ring-2 focus:ring-[#795548]"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 px-4 rounded-lg bg-[#3E2723] hover:bg-[#2C1B18] text-[#FFF8E7] font-semibold transition-colors cursor-pointer"
          >
            Sign In
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-[#E5D5C3] flex flex-col gap-3 text-center">
          <div className="text-xs text-[#795548]">
            Demo credentials: <span className="font-mono-tabular font-semibold text-[#3E2723]">admin</span> /{' '}
            <span className="font-mono-tabular font-semibold text-[#3E2723]">admin123</span>
          </div>
          <button
            type="button"
            onClick={handleDemoSignIn}
            className="w-full py-2 px-4 rounded-lg border border-[#795548] text-[#3E2723] hover:bg-[#F5EBDD] text-sm font-medium transition-colors cursor-pointer"
          >
            Quick Fill &amp; Sign In as Demo Admin
          </button>
        </div>
      </div>
    </div>
  );
};
