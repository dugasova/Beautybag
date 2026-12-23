import { useState } from 'react';
import './Login.css';
import Form from '../../components/Form/Form';
import type { FormSchema } from '../../components/Form/Form';
import { useTranslation } from 'react-i18next';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { auth } from '../../firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { toast } from 'react-toastify';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const redirectTo = (location.state as { prevPath?: string })?.prevPath || '/';
  const [loading, setLoading] = useState(false);
  // A translation key, translated on render, so the message follows a language switch.
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (data: FormSchema) => {
    setLoading(true);
    setError(null);
    try {
      await signInWithEmailAndPassword(auth, data.email, data.password);
      toast.success(t('login.success'));
      navigate(redirectTo, { replace: true });
    } catch {
      // Firebase answers a wrong email and a wrong password with the same code (auth/invalid-credential),
      // so that the response does not reveal which emails are registered. One message covers both.
      toast.error(t('login.errors.invalidCredentials'));
      setError('login.errors.invalidCredentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="container">
        <h1 className="login-title">{t('login.title')}</h1>
        <p className="login-subtitle">{t('login.subtitle')}</p>

        {error && (
          <p className="error-message" style={{ color: 'red', textAlign: 'center', marginBottom: '1rem' }}>
            {t(error)}
          </p>
        )}

        <Form onSubmit={onSubmit} submitText={t('login.form.submit')} isLoading={loading} />
        <p className="login-subtitle">
          {t('login.form.redirectLink')}{' '}
          <Link to="/register" className="login-link">
            {t('login.form.signUpLink')}
          </Link>
        </p>
      </div>
    </div>
  );
}
