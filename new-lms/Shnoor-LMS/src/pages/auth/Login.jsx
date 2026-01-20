import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signInWithEmailAndPassword, signInWithPopup } from 'firebase/auth';
import { auth, googleProvider } from '../../auth/firebase';
import { FaEye, FaEyeSlash, FaSignInAlt, FaGoogle } from 'react-icons/fa';
import axios from 'axios';
import { ENDPOINTS } from '../../config/api'; // Import your API config
import '../../styles/Auth.css';
import brandLogo from '../../assets/SHnoor_logo_1.jpg';
import markLogo from '../../assets/just_logo.jpeg';

const Login = () => {
  const [email, setEmail] = useState(() => {
    if (typeof window === 'undefined') return '';
    const saved = localStorage.getItem('rememberedEmail');
    return saved && saved !== 'admin@shnoor.com' ? saved : '';
  });
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // --- NEW LOGIC: Ask Backend (Postgres) for Status ---
  const checkStatusAndRedirect = async (user) => {
    try {
      // 1. Send user info to backend to Sync/Fetch latest status
      const response = await axios.post(ENDPOINTS.SYNC_USER, {
        firebase_uid: user.uid,
        email: user.email,
        full_name: user.displayName || 'User',
        role: 'student' // Default role request (backend handles actual role)
      });

      // 2. Get the REAL status from PostgreSQL
      const dbUser = response.data;
      const accountStatus = dbUser.account_status; // Note: Postgres uses snake_case
      const role = dbUser.role;

      console.log("✅ Backend Auth Response:", dbUser);

      // 3. Enforce Security Gate
      if (accountStatus === 'pending') {
        await auth.signOut();
        setError("Access Denied: Your account is pending Admin approval.");
        setLoading(false);
        return;
      }

      if (accountStatus === 'suspended' || accountStatus === 'rejected') {
        await auth.signOut();
        setError("Access Denied: Your account has been suspended or rejected.");
        setLoading(false);
        return;
      }

      // 4. Redirect based on Role
      if (role === 'admin') navigate('/admin/dashboard');
      else if (role === 'instructor') navigate('/instructor/dashboard');
      else navigate('/student/dashboard');

    } catch (err) {
      console.error("Backend Handshake Failed:", err);
      setError("Server connection failed. Please try again.");
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);

      if (rememberMe) localStorage.setItem('rememberedEmail', email);
      else localStorage.removeItem('rememberedEmail');

      await checkStatusAndRedirect(userCredential.user);
    } catch (err) {
      console.error(err);
      setError("Invalid Email or Password.");
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      setLoading(true);
      const result = await signInWithPopup(auth, googleProvider);
      await checkStatusAndRedirect(result.user);
    } catch (err) {
      console.error(err);
      setError("Google Sign-In Failed.");
      setLoading(false);
    }
  };

  return (
    <div className="login-container flex bg-background-muted">
      <div className="auth-brand-section hidden md:flex">
        <div className="brand-content">
          <img src={brandLogo} alt="SHNOOR Logo" style={{ maxWidth: '150px', marginBottom: '20px', borderRadius: '10px', display: 'block', margin: '0 auto 20px auto' }} />
          <p className="brand-description">
            Empower your institution with a world-class Learning Management System.
            Streamline administration, enhance learning, and drive results.
          </p>
          <div className="brand-testimonial">
            <span className="quote-text">"SHNOOR has completely transformed how we manage our curriculum and student progress."</span>
            <span className="quote-author">- Dr. Sarah Miller</span>
          </div>
        </div>
      </div>

      <div className="auth-form-section flex-1 flex items-center justify-center">
        <div className="login-card w-full max-w-md">
          <div className="login-header">
            <div className="flex items-center gap-3 mb-5">
              <img
                src={markLogo}
                alt="SHNOOR"
                style={{ width: '70px', height: '60px', borderRadius: '1px' }}
              />
              <div>
                <h1 className="brand-logo text-primary text-xl md:text-2xl font-semibold mb-1 tracking-tight leading-tight">
                  SHNOOR International
                </h1>
                <p className="text-xs md:text-sm text-slate-500 font-medium tracking-[0.18em] uppercase">
                  Learning Platform
                </p>
              </div>
            </div>
            <p className="brand-subtitle text-sm md:text-base mt-1">
              Sign in to your account.
            </p>
          </div>

          {error && <div className="error-message"> {error}</div>}

          <form onSubmit={handleLogin} className="login-form">
            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <label style={{ marginBottom: 0 }}>Password</label>
                <Link to="/forgot-password" style={{ fontSize: '0.85rem', color: 'var(--color-primary)', fontWeight: 600 }}>Forgot Password?</Link>
              </div>
              <div className="password-wrapper">
                <input type={showPassword ? "text" : "password"} placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                <button type="button" className="password-toggle-icon" onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            <div className="checkbox-group">
              <input type="checkbox" id="rememberMe" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} />
              <label htmlFor="rememberMe">Remember me on this device</label>
            </div>

            <button type="submit" className="login-btn" disabled={loading}>
              {loading ? "Checking Status..." : <><FaSignInAlt /> Sign In</>}
            </button>

            <div className="divider"><span>OR CONTINUE WITH</span></div>

            <button type="button" className="login-btn google-btn" onClick={handleGoogleSignIn} disabled={loading}>
              <FaGoogle style={{ color: '#EA4335' }} /> Google
            </button>
          </form>

          <div className="login-footer">
            <p>Don't have an account? <Link to="/register" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>Sign up</Link></p>
          </div>
        </div>
      </div>
    </div>
  );
};
export default Login;