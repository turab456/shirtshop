import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ChevronLeft, Eye, EyeOff, Lock, Mail, Phone, User } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import styles from './AuthPage.module.css';

export function AuthPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTarget = searchParams.get('redirect') || '/account';
  const { login, register } = useAuth();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreedTerms, setAgreedTerms] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [forgotNotice, setForgotNotice] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setForgotNotice('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setForgotNotice('');

    if (mode === 'register') {
      if (password.length < 6) {
        setError('Password must be at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      if (!agreedTerms) {
        setError('Please agree to the Terms of Service and Privacy Policy.');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register({ fullName, email, phone, password });
      }
      navigate(redirectTarget);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.shell}>
        {/* Top Editorial Banner */}
        <div className={styles.banner}>
          <Link to="/" className={styles.backBtn} aria-label="Back to shop">
            <ChevronLeft size={20} strokeWidth={1.8} />
          </Link>

          <div className={styles.bannerText}>
            <span className={styles.brandMark}>THE SHIRT SHOP</span>
            <p className={styles.tagline}>Style. Tailored.</p>
          </div>

          <img
            src="/assets/products/burgundy-polo-front.png"
            alt=""
            aria-hidden="true"
            className={styles.bannerImg}
          />
        </div>

        {/* Rounded White Form Sheet */}
        <div className={styles.sheet}>
          <div className={styles.headingBlock}>
            <h1 className={styles.title}>
              {mode === 'login' ? 'Welcome back!' : 'Create your account'}
            </h1>
            <p className={styles.subtitle}>
              {mode === 'login'
                ? 'Log in to continue to THE SHIRT SHOP.'
                : 'Join THE SHIRT SHOP and discover your style.'}
            </p>
          </div>

          <form className={styles.form} onSubmit={handleSubmit}>
            {mode === 'register' && (
              <>
                <div className={styles.inputBox}>
                  <User size={16} strokeWidth={1.7} className={styles.leadIcon} />
                  <input
                    type="text"
                    className={styles.input}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Full Name"
                    aria-label="Full Name"
                    required
                  />
                </div>

                <div className={styles.inputBox}>
                  <Phone size={16} strokeWidth={1.7} className={styles.leadIcon} />
                  <input
                    type="tel"
                    className={styles.input}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Mobile Number"
                    aria-label="Mobile Number"
                  />
                </div>
              </>
            )}

            <div className={styles.inputBox}>
              <Mail size={16} strokeWidth={1.7} className={styles.leadIcon} />
              <input
                type="email"
                className={styles.input}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                aria-label="Email Address"
                required
              />
            </div>

            <div className={styles.inputBox}>
              <Lock size={16} strokeWidth={1.7} className={styles.leadIcon} />
              <input
                type={showPassword ? 'text' : 'password'}
                className={styles.input}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                aria-label="Password"
                required
              />
              <button
                type="button"
                className={styles.eyeBtn}
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <EyeOff size={16} strokeWidth={1.7} />
                ) : (
                  <Eye size={16} strokeWidth={1.7} />
                )}
              </button>
            </div>

            {mode === 'register' && (
              <>
                <div className={styles.inputBox}>
                  <Lock size={16} strokeWidth={1.7} className={styles.leadIcon} />
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    className={styles.input}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm Password"
                    aria-label="Confirm Password"
                    required
                  />
                  <button
                    type="button"
                    className={styles.eyeBtn}
                    onClick={() => setShowConfirm((prev) => !prev)}
                    aria-label={
                      showConfirm ? 'Hide confirm password' : 'Show confirm password'
                    }
                  >
                    {showConfirm ? (
                      <EyeOff size={16} strokeWidth={1.7} />
                    ) : (
                      <Eye size={16} strokeWidth={1.7} />
                    )}
                  </button>
                </div>

                <label className={styles.termsRow}>
                  <input
                    type="checkbox"
                    checked={agreedTerms}
                    onChange={(e) => setAgreedTerms(e.target.checked)}
                  />
                  <span>
                    I agree to the{' '}
                    <Link to="/terms" className={styles.accentLink}>
                      Terms of Service
                    </Link>{' '}
                    and{' '}
                    <Link to="/privacy-policy" className={styles.accentLink}>
                      Privacy Policy
                    </Link>
                    .
                  </span>
                </label>
              </>
            )}

            {mode === 'login' && (
              <div className={styles.forgotRow}>
                <button
                  type="button"
                  className={styles.forgotBtn}
                  onClick={() =>
                    setForgotNotice(
                      'Please contact support or ask an admin to reset your password.'
                    )
                  }
                >
                  Forgot password?
                </button>
              </div>
            )}

            {forgotNotice && <p className={styles.notice}>{forgotNotice}</p>}
            {error && <p className={styles.error}>{error}</p>}

            <button type="submit" className={styles.submitBtn} disabled={submitting}>
              {submitting
                ? 'Please wait...'
                : mode === 'login'
                ? 'Log In'
                : 'Sign Up'}
            </button>
          </form>

          <p className={styles.switchRow}>
            {mode === 'login' ? (
              <>
                Don&apos;t have an account?{' '}
                <button
                  type="button"
                  className={styles.switchBtn}
                  onClick={() => switchMode('register')}
                >
                  Sign Up
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  className={styles.switchBtn}
                  onClick={() => switchMode('login')}
                >
                  Log In
                </button>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
