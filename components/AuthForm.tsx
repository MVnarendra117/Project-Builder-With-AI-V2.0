
import React, { useState } from 'react';
import { Mail, Lock, LogIn, UserPlus, ArrowLeft, Loader2, ShieldCheck, AlertCircle } from 'lucide-react';
import { auth } from '../services/firebaseService';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword 
} from "firebase/auth";

interface AuthFormProps {
  onBack: () => void;
  onSuccess: (email: string) => void;
}

const AuthForm: React.FC<AuthFormProps> = ({ onBack, onSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validation
    if (!isLogin) {
      if (password.length < 6) {
        setError("Password must be at least 6 characters long.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
    }

    setIsLoading(true);
    
    try {
      if (isLogin) {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        onSuccess(userCredential.user.email || email);
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        onSuccess(userCredential.user.email || email);
      }
    } catch (err: any) {
      console.error("Auth Error:", err);
      let message = "Authentication failed.";
      if (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') message = "Invalid email or password.";
      if (err.code === 'auth/wrong-password') message = "Incorrect password.";
      if (err.code === 'auth/email-already-in-use') message = "Email already in use.";
      if (err.code === 'auth/weak-password') message = "Password is too weak.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-view animate-fade-in">
      <button className="auth-back-btn" onClick={onBack}>
        <ArrowLeft size={20} />
        <span>Back</span>
      </button>

      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo">
            <ShieldCheck size={32} color="white" />
          </div>
          <h2>{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
          <p>{isLogin ? 'Enter your credentials to access your projects' : 'Join DevArchitect to start building better systems'}</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {error && (
            <div className="auth-error-msg" style={{ 
              background: 'rgba(239, 68, 68, 0.1)', 
              color: '#f87171', 
              padding: '0.75rem', 
              borderRadius: '8px', 
              fontSize: '0.85rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              marginBottom: '0.5rem'
            }}>
              <AlertCircle size={16} />
              {error}
            </div>
          )}

          {!isLogin && (
            <div className="auth-input-group">
              <div className="auth-input-wrapper">
                <UserPlus size={18} className="auth-input-icon" />
                <input type="text" placeholder="Full Name" required />
              </div>
            </div>
          )}

          <div className="auth-input-group">
            <div className="auth-input-wrapper">
              <Mail size={18} className="auth-input-icon" />
              <input 
                type="email" 
                placeholder="Email Address" 
                required 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="auth-input-group">
            <div className="auth-input-wrapper">
              <Lock size={18} className="auth-input-icon" />
              <input 
                type="password" 
                placeholder="Password (Min 6 chars)" 
                required 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          {!isLogin && (
            <div className="auth-input-group">
              <div className="auth-input-wrapper">
                <Lock size={18} className="auth-input-icon" />
                <input 
                  type="password" 
                  placeholder="Confirm Password" 
                  required 
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            </div>
          )}

          <button type="submit" className="auth-submit-btn" disabled={isLoading}>
            {isLoading ? (
              <Loader2 className="animate-spin" size={20} />
            ) : (
              <>{isLogin ? <LogIn size={20} /> : <UserPlus size={20} />}{isLogin ? 'Login' : 'Sign Up'}</>
            )}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            {isLogin ? "Don't have an account?" : "Already have an account?"}
            <button 
              type="button" 
              className="auth-toggle-btn" 
              onClick={() => {
                setIsLogin(!isLogin);
                setError(null);
                setConfirmPassword('');
              }}
            >
              {isLogin ? 'Sign Up' : 'Login'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthForm;
