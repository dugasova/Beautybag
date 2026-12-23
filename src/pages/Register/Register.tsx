import { useState } from 'react';
import './Register.css';
import Form from '../../components/Form/Form';
import type { FormSchema } from '../../components/Form/Form';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { auth, db } from '../../firebase';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { FirebaseError } from 'firebase/app';
import { doc, setDoc } from 'firebase/firestore';
import { toast } from 'react-toastify';

// Firebase messages are English and technical ("Firebase: Error (auth/...)"), so codes map to translation keys.
const REGISTER_ERRORS: Record<string, string> = {
  'auth/email-already-in-use': 'register.errors.emailInUse',
  'auth/weak-password': 'register.errors.weakPassword',
  'auth/network-request-failed': 'register.errors.network',
};

const getErrorKey = (err: unknown) =>
  (err instanceof FirebaseError && REGISTER_ERRORS[err.code]) || 'register.errors.generic';

export default function Register() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  // A translation key, translated on render, so the message follows a language switch.
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (data: FormSchema) => {
    setLoading(true);
    setError(null);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, data.email, data.password);
      const user = userCredential.user;

      // Store a profile record in Firestore
      await setDoc(doc(db, 'users', user.uid), {
        email: user.email,
        createdAt: new Date().toISOString(),
        role: 'customer',
      });

      toast.success(t('register.success'));
      navigate('/');
    } catch (err: unknown) {
      const errorKey = getErrorKey(err);
      toast.error(t(errorKey));
      setError(errorKey);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      <div className="container">
        <h1 className="register-title">{t('register.title')}</h1>
        <p className="register-subtitle">{t('register.subtitle')}</p>

        {error && (
          <p className="error-message" style={{ color: 'red', textAlign: 'center', marginBottom: '1rem' }}>
            {t(error)}
          </p>
        )}

        <Form onSubmit={onSubmit} submitText={t('register.form.submit')} isLoading={loading} />
        <p className="register-subtitle">
          {t('register.form.redirectLink')}{' '}
          <Link to="/login" className="register-link">
            {t('register.form.logInLink')}
          </Link>
        </p>
      </div>
    </div>
  );
}
