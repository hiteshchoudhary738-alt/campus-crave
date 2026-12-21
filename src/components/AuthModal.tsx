import { useState } from 'react';
import { ArrowRight, Users, X } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { apiFetch } from '../lib/api';
import type { Role } from '../types/campus';

interface AuthModalProps {
  role: Role;
  loginName: string;
  loginEmail: string;
  setLoginName: (v: string) => void;
  setLoginEmail: (v: string) => void;
  onDemoLogin: (r: Role) => void;
  onLiveAuthSuccess: () => Promise<void>;
  onClose: () => void;
  notify: (msg: string) => void;
}

export function AuthModal({
  role,
  loginName,
  loginEmail,
  setLoginName,
  setLoginEmail,
  onDemoLogin,
  onLiveAuthSuccess,
  onClose,
  notify,
}: AuthModalProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [hostel, setHostel] = useState('Hostel A');
  const [signupRole, setSignupRole] = useState<'student' | 'partner'>('student');
  const [busy, setBusy] = useState(false);

  const handleLiveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setBusy(true);
    try {
      if (mode === 'signup') {
        await apiFetch('/api/auth/register', {
          method: 'POST',
          body: JSON.stringify({
            email: loginEmail,
            password,
            full_name: loginName,
            phone: phone || undefined,
            role: signupRole,
            hostel_name: signupRole === 'student' ? hostel : undefined,
          }),
        });
      }
      const { error } = await supabase.auth.signInWithPassword({
        email: loginEmail,
        password,
      });
      if (error) throw error;
      await onLiveAuthSuccess();
      onClose();
      notify(`Signed in as ${loginEmail}`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setBusy(false);
    }
  };

  if (!isSupabaseConfigured) {
    return (
      <div className="modal-backdrop" onClick={onClose}>
        <div className="modal" onClick={(e) => e.stopPropagation()}>
          <button className="close-btn" onClick={onClose}>
            <X />
          </button>
          <div className="modal-icon">
            <Users />
          </div>
          <div className="eyebrow">DEMO ACCOUNT</div>
          <h2>Welcome to Campus Crave</h2>
          <p className="muted">
            Supabase env vars are not set yet, so you are running in local demo mode.
          </p>
          <label>
            Your name
            <input value={loginName} onChange={(e) => setLoginName(e.target.value)} />
          </label>
          <label>
            Email
            <input value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} />
          </label>
          <label>
            Open workspace
            <select value={role} onChange={(e) => onDemoLogin(e.target.value as Role)}>
              <option value="student">Student</option>
              <option value="partner">Restaurant partner</option>
              <option value="admin">Admin</option>
            </select>
          </label>
          <button className="primary-btn wide" onClick={() => onDemoLogin(role)}>
            Continue to workspace <ArrowRight size={16} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <button className="close-btn" onClick={onClose}>
          <X />
        </button>
        <div className="modal-icon">
          <Users />
        </div>
        <div className="eyebrow">CAMPUS CRAVE ACCOUNT</div>
        <h2>{mode === 'signin' ? 'Sign in' : 'Create account'}</h2>
        <form onSubmit={handleLiveSubmit}>
          {mode === 'signup' && (
            <>
              <label>
                Full name
                <input
                  required
                  value={loginName}
                  onChange={(e) => setLoginName(e.target.value)}
                />
              </label>
              <label>
                Account type
                <select
                  value={signupRole}
                  onChange={(e) => setSignupRole(e.target.value as 'student' | 'partner')}
                >
                  <option value="student">Student</option>
                  <option value="partner">Restaurant partner</option>
                </select>
              </label>
              <label>
                Phone number
                <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="10-digit mobile" />
              </label>
              {signupRole === 'student' && (
                <label>
                  Hostel
                  <input value={hostel} onChange={(e) => setHostel(e.target.value)} />
                </label>
              )}
            </>
          )}
          <label>
            Email
            <input
              type="email"
              required
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
            />
          </label>
          <label>
            Password
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          <button className="primary-btn wide" type="submit" disabled={busy}>
            {busy ? 'Please wait...' : mode === 'signin' ? 'Sign in' : 'Create account'}{' '}
            <ArrowRight size={16} />
          </button>
        </form>
        <div className="modal-hint">
          {mode === 'signin' ? (
            <>
              New to Campus Crave?{' '}
              <button type="button" className="text-btn" onClick={() => setMode('signup')}>
                Create an account
              </button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <button type="button" className="text-btn" onClick={() => setMode('signin')}>
                Sign in
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
