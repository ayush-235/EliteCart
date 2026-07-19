import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'customer' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isLogin) {
        await login(form.email, form.password);
      } else {
        if (!form.name.trim()) { setError('Name is required'); setLoading(false); return; }
        await register(form.name, form.email, form.password, form.role);
      }
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page login-page">
      <div className="login-container animate-fadeIn">
        <div className="login-left">
          <div className="login-left-content">
            <img src="/logo.png" alt="EliteCart" style={{width: 56, height: 56, borderRadius: 14, marginBottom: 20}} />
            <h1>Welcome to EliteCart</h1>
            <p>Your premium destination for curated, high-quality products. Join thousands of happy shoppers today.</p>
            <div className="login-features">
              <div className="login-feature">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 6L9 17l-5-5"/></svg>
                <span>Premium curated products</span>
              </div>
              <div className="login-feature">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 6L9 17l-5-5"/></svg>
                <span>Secure & fast checkout</span>
              </div>
              <div className="login-feature">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 6L9 17l-5-5"/></svg>
                <span>Seller dashboard tools</span>
              </div>
            </div>
          </div>
        </div>
        <div className="login-right">
          <div className="login-form-wrapper">
            <h2>{isLogin ? 'Sign In' : 'Create Account'}</h2>
            <p className="text-secondary" style={{marginBottom:24}}>
              {isLogin ? 'Welcome back! Enter your credentials.' : 'Join EliteCart and start shopping.'}
            </p>

            {error && <div className="login-error">{error}</div>}

            <form onSubmit={handleSubmit}>
              {!isLogin && (
                <div className="input-group" style={{marginBottom:16}}>
                  <label>Full Name</label>
                  <input type="text" placeholder="John Doe" value={form.name}
                    onChange={e => setForm({...form, name: e.target.value})} />
                </div>
              )}
              <div className="input-group" style={{marginBottom:16}}>
                <label>Email Address</label>
                <input type="email" placeholder="you@example.com" required value={form.email}
                  onChange={e => setForm({...form, email: e.target.value})} />
              </div>
              <div className="input-group" style={{marginBottom:16}}>
                <label>Password</label>
                <input type="password" placeholder="••••••••" required minLength={6} value={form.password}
                  onChange={e => setForm({...form, password: e.target.value})} />
              </div>

              {!isLogin && (
                <div className="input-group" style={{marginBottom:24}}>
                  <label>I want to</label>
                  <div className="role-toggle">
                    <button type="button" className={`role-btn ${form.role === 'customer' ? 'active' : ''}`}
                      onClick={() => setForm({...form, role: 'customer'})}>
                      🛒 Shop (Customer)
                    </button>
                    <button type="button" className={`role-btn ${form.role === 'seller' ? 'active' : ''}`}
                      onClick={() => setForm({...form, role: 'seller'})}>
                      🏪 Sell (Seller)
                    </button>
                  </div>
                </div>
              )}

              <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={loading}>
                {loading ? <span className="spinner spinner-sm" style={{borderTopColor:'white'}}/> : (isLogin ? 'Sign In' : 'Create Account')}
              </button>
            </form>

            <p className="login-switch">
              {isLogin ? "Don't have an account?" : 'Already have an account?'}
              <button onClick={() => { setIsLogin(!isLogin); setError(''); }}>
                {isLogin ? 'Sign Up' : 'Sign In'}
              </button>
            </p>

            {isLogin && (
              <div className="login-demo">
                <p className="text-sm text-muted">Demo Accounts (password: password123)</p>
                <div className="demo-accounts">
                  <button onClick={() => setForm({...form, email: 'customer@elitecart.com', password: 'password123'})}>Customer</button>
                  <button onClick={() => setForm({...form, email: 'seller1@elitecart.com', password: 'password123'})}>Seller</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        .login-page { display: flex; align-items: center; justify-content: center; padding-top: var(--nav-height); min-height: 100vh; background: var(--bg); }
        .login-container { display: flex; max-width: 960px; width: 95%; border-radius: var(--radius-xl); overflow: hidden; box-shadow: var(--shadow-2xl); background: var(--surface); min-height: 560px; }
        .login-left {
          flex: 1; padding: 48px; display: flex; align-items: center;
          background: linear-gradient(135deg, #4f46e5 0%, #3730a3 100%); color: white;
        }
        .login-left h1 { font-size: 28px; margin-bottom: 12px; }
        .login-left p { opacity: .85; line-height: 1.7; margin-bottom: 24px; }
        .login-features { display: flex; flex-direction: column; gap: 12px; }
        .login-feature { display: flex; align-items: center; gap: 10px; font-size: 14px; opacity: .9; }
        .login-right { flex: 1; padding: 48px; display: flex; align-items: center; }
        .login-form-wrapper { width: 100%; }
        .login-form-wrapper h2 { font-size: 24px; margin-bottom: 4px; }
        .login-error {
          background: var(--error-light); color: #991b1b; padding: 12px 16px;
          border-radius: var(--radius-md); font-size: 13px; font-weight: 500;
          margin-bottom: 16px; border-left: 3px solid var(--error);
        }
        .role-toggle { display: flex; gap: 8px; }
        .role-btn {
          flex: 1; padding: 10px; border: 2px solid var(--border); border-radius: var(--radius-md);
          font-size: 13px; font-weight: 600; background: var(--surface);
          transition: all var(--transition-fast); cursor: pointer;
        }
        .role-btn.active { border-color: var(--primary); background: var(--primary-50); color: var(--primary); }
        .role-btn:hover:not(.active) { border-color: var(--text-muted); }
        .login-switch { text-align: center; margin-top: 20px; font-size: 14px; color: var(--text-secondary); }
        .login-switch button { color: var(--primary); font-weight: 600; margin-left: 4px; background: none; border: none; cursor: pointer; }
        .login-switch button:hover { text-decoration: underline; }
        .login-demo { margin-top: 24px; text-align: center; padding-top: 20px; border-top: 1px solid var(--border-light); }
        .demo-accounts { display: flex; gap: 8px; margin-top: 8px; justify-content: center; }
        .demo-accounts button {
          padding: 6px 16px; border-radius: var(--radius-full); border: 1.5px solid var(--border);
          font-size: 12px; font-weight: 600; background: var(--surface); cursor: pointer;
          transition: all var(--transition-fast);
        }
        .demo-accounts button:hover { border-color: var(--primary); color: var(--primary); }
        @media (max-width: 768px) {
          .login-container { flex-direction: column; }
          .login-left { padding: 32px; }
          .login-right { padding: 32px; }
          .login-left h1 { font-size: 22px; }
        }
      `}</style>
    </div>
  );
}
