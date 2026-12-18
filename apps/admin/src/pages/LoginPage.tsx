import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, ShieldAlert } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { isSupabaseConfigured } from '../lib/supabase';
import { useToast } from '../lib/toast';
import { Button, Card, Input } from '../components/ui';

export function LoginPage() {
  const { isAuthorizedAdmin, isLoading, authError, signIn, sendPasswordReset, user, signOut } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (!isLoading && isAuthorizedAdmin) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (forgotMode) {
        await sendPasswordReset(email.trim());
        showToast('Password reset link sent if an account exists for that email.', 'success');
        setForgotMode(false);
      } else {
        await signIn(email.trim(), password);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Authentication failed';
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-sky-500/15 border border-sky-500/30 text-sky-400">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Portfolio Admin CMS</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Authorized administrator access only
          </p>
        </div>

        {!isSupabaseConfigured && (
          <Card className="border-amber-500/40 bg-amber-500/10">
            <div className="flex gap-3">
              <ShieldAlert className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
              <div className="text-xs space-y-1">
                <p className="font-semibold text-amber-300">Supabase Environment Not Configured</p>
                <p style={{ color: 'var(--text-secondary)' }}>
                  Copy <code>apps/admin/.env.example</code> to <code>apps/admin/.env</code> and set{' '}
                  <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_PUBLISHABLE_KEY</code>.
                </p>
              </div>
            </div>
          </Card>
        )}

        {user && !isAuthorizedAdmin && authError && (
          <Card className="border-red-500/40 bg-red-500/10">
            <div className="space-y-3">
              <p className="text-sm text-red-300">{authError}</p>
              <Button variant="secondary" size="sm" onClick={signOut}>
                Sign out and try another account
              </Button>
            </div>
          </Card>
        )}

        <Card>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Administrator Email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@example.com"
            />

            {!forgotMode && (
              <div className="space-y-1.5">
                <span
                  className="block text-xs font-medium uppercase tracking-wider"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Password
                </span>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-lg border px-3 py-2 pr-10 text-sm outline-none focus:ring-2 focus:ring-sky-500/40"
                    style={{
                      backgroundColor: 'var(--bg-muted)',
                      borderColor: 'var(--border-color)',
                      color: 'var(--text-primary)',
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-2.5 top-2.5 opacity-60 hover:opacity-100"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            )}

            <Button type="submit" className="w-full" loading={submitting} disabled={!isSupabaseConfigured}>
              {forgotMode ? (
                <>
                  <Mail className="h-4 w-4" /> Send Reset Link
                </>
              ) : (
                'Sign In to Dashboard'
              )}
            </Button>

            <div className="text-center">
              <button
                type="button"
                onClick={() => setForgotMode((m) => !m)}
                className="text-xs text-sky-400 hover:underline cursor-pointer"
              >
                {forgotMode ? 'Back to Sign In' : 'Forgot password?'}
              </button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
