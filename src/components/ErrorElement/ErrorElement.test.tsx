import { render, screen } from '@testing-library/react';
import { afterEach, describe, it, expect } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import i18n from '../../i18n';
import ErrorElement from './ErrorElement';

// The page has a <Link>, which needs a router around it.
const renderErrorElement = () =>
  render(
    <MemoryRouter>
      <ErrorElement />
    </MemoryRouter>,
  );

describe('ErrorElement', () => {
  // The language is global i18n state: put it back so other tests do not run in Ukrainian.
  afterEach(async () => {
    await i18n.changeLanguage('en');
  });

  it('shows the not found message and a link home', () => {
    renderErrorElement();

    expect(screen.getByRole('heading', { name: '404' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Oops! Page not found' })).toBeInTheDocument();
    expect(
      screen.getByText('The page you are looking for might have been removed or is temporarily unavailable.'),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to Home' })).toHaveAttribute('href', '/');
  });

  it('is translated when the language is Ukrainian', async () => {
    await i18n.changeLanguage('uk');
    renderErrorElement();

    expect(screen.getByRole('heading', { name: 'Ой! Сторінку не знайдено' })).toBeInTheDocument();
    expect(
      screen.getByText('Сторінку, яку ви шукаєте, могли видалити, або вона тимчасово недоступна.'),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'На головну' })).toHaveAttribute('href', '/');
  });
});
