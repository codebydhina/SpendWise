import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, Sparkles, TrendingUp, Wallet } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

function AuthShowcase() {
  return (
    <div className="auth-showcase">
      <div className="brand">
        <span className="brandmark">◈</span>
        <span>SpendWise</span>
      </div>

      <div className="auth-hero-copy">
        <h2>Make every rupee count.</h2>
        <p>
          Track daily spending, set monthly guardrails, and uncover clear category insights —
          all backed by your Django REST API and SQLite database.
        </p>

        <div className="auth-features">
          <div className="auth-feature">
            <TrendingUp size={18} />
            <span>Real-time monthly &amp; category analytics</span>
          </div>
          <div className="auth-feature">
            <Wallet size={18} />
            <span>Smart monthly budget health tracking</span>
          </div>
          <div className="auth-feature">
            <ShieldCheck size={18} />
            <span>JWT-secured personal expense ledger</span>
          </div>
        </div>
      </div>

      <div style={{ fontSize: 12, color: '#8ab5aa' }}>
        React + Vite · Django REST Framework · SQLite
      </div>
    </div>
  );
}

export function Login() {
  const [f, setF] = useState({ username: '', password: '' });
  const [e, setE] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const n = useNavigate();

  const handleLogin = async (creds) => {
    setE('');
    setLoading(true);
    try {
      await login(creds);
      n('/dashboard');
    } catch {
      setE('Invalid username or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <AuthShowcase />
      <div className="auth-panel">
        <div className="authcard">
          <h1>Welcome back</h1>
          <p>Sign in to view your spending overview.</p>

          <form
            onSubmit={(x) => {
              x.preventDefault();
              handleLogin(f);
            }}
          >
            <input
              placeholder="Username"
              value={f.username}
              onChange={(x) => setF({ ...f, username: x.target.value })}
              required
            />
            <input
              placeholder="Password"
              type="password"
              value={f.password}
              onChange={(x) => setF({ ...f, password: x.target.value })}
              required
            />
            {e && <div className="error">{e}</div>}
            <button className="primary full" disabled={loading}>
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <div className="auth-divider">or</div>

          <button
            type="button"
            className="btn-ghost full"
            disabled={loading}
            onClick={() => handleLogin({ username: 'demo', password: 'SpendWise123!' })}
          >
            <Sparkles size={15} /> Try Demo Account
          </button>

          <p className="auth-foot">
            New to SpendWise? <Link to="/signup">Create an account</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export function Signup() {
  const [f, setF] = useState({ username: '', email: '', full_name: '', password: '' });
  const { signup } = useAuth();
  const n = useNavigate();
  const [e, setE] = useState('');
  const [loading, setLoading] = useState(false);

  return (
    <div className="auth-shell">
      <AuthShowcase />
      <div className="auth-panel">
        <div className="authcard">
          <h1>Create account</h1>
          <p>Start tracking your expenses in under a minute.</p>

          <form
            onSubmit={async (x) => {
              x.preventDefault();
              setE('');
              setLoading(true);
              try {
                await signup(f);
                n('/dashboard');
              } catch (err) {
                const detail = err.response?.data;
                const msg =
                  detail && typeof detail === 'object'
                    ? Object.values(detail).flat().join(' ')
                    : 'Could not create account. Please check your details.';
                setE(msg);
              } finally {
                setLoading(false);
              }
            }}
          >
            {[
              ['full_name', 'Full Name', 'text'],
              ['username', 'Username', 'text'],
              ['email', 'Email Address', 'email'],
              ['password', 'Password', 'password'],
            ].map(([k, p, type]) => (
              <input
                key={k}
                placeholder={p}
                type={type}
                value={f[k]}
                onChange={(x) => setF({ ...f, [k]: x.target.value })}
                required
              />
            ))}
            {e && <div className="error">{e}</div>}
            <button className="primary full" disabled={loading}>
              {loading ? 'Creating account…' : 'Create Account'}
            </button>
          </form>

          <p className="auth-foot">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
