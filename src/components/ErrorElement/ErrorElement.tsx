import './ErrorElement.css';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function ErrorElement() {
  const { t } = useTranslation();
  return (
    <div className="error-page">
      <div className="error-container">
        <h1 className="error-title">404</h1>
        <h2 className="error-subtitle">{t('notFound.title')}</h2>
        <p className="error-text">{t('notFound.text')}</p>
        <Link to="/" className="error-home-btn">
          {t('notFound.backToHome')}
        </Link>
      </div>
    </div>
  );
}
