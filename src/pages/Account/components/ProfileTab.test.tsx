import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import '../../../i18n';
import ProfileTab from './ProfileTab';
import type { User } from 'firebase/auth';
import { uploadBytes } from 'firebase/storage';
import type { IUserProfile } from '../../../types';

vi.mock('../../../firebase', () => ({
  storage: {},
}));

vi.mock('firebase/storage', () => ({
  ref: vi.fn(),
  uploadBytes: vi.fn(),
  getDownloadURL: vi.fn().mockResolvedValue('https://example.com/avatar.png'),
}));

const mockToastError = vi.fn();
vi.mock('react-toastify', () => ({
  toast: {
    error: (...args: unknown[]) => mockToastError(...args),
  },
}));

const user = { email: 'user@example.com' } as User;

describe('ProfileTab', () => {
  it('pre-fills the form with the current profile values', () => {
    const profile: IUserProfile = { displayName: 'Alice', phone: '+380501234567' };
    render(<ProfileTab user={user} profile={profile} updateProfile={vi.fn()} />);

    expect(screen.getByLabelText('Display Name')).toHaveValue('Alice');
    expect(screen.getByLabelText('Phone')).toHaveValue('+380501234567');
    expect(screen.getByLabelText('Email')).toHaveValue('user@example.com');
  });

  it('resets the form when the profile loads asynchronously', () => {
    const profile: IUserProfile = {};
    const { rerender } = render(<ProfileTab user={user} profile={profile} updateProfile={vi.fn()} />);

    expect(screen.getByLabelText('Display Name')).toHaveValue('');

    rerender(
      <ProfileTab user={user} profile={{ displayName: 'Bob', phone: '+380671112233' }} updateProfile={vi.fn()} />,
    );

    expect(screen.getByLabelText('Display Name')).toHaveValue('Bob');
    expect(screen.getByLabelText('Phone')).toHaveValue('+380671112233');
  });

  it('shows a validation error for a too-short display name', async () => {
    render(<ProfileTab user={user} profile={{}} updateProfile={vi.fn()} />);

    await userEvent.type(screen.getByLabelText('Display Name'), 'A');
    await userEvent.click(screen.getByRole('button', { name: 'Save Changes' }));

    expect(await screen.findByText('Display name must be at least 2 characters')).toBeInTheDocument();
  });

  it('saves valid changes via updateProfile', async () => {
    const updateProfile = vi.fn().mockResolvedValue(undefined);
    const profile: IUserProfile = {
      displayName: 'Alice',
      phone: '+380501234567',
      avatarUrl: 'https://example.com/old.png',
    };
    render(<ProfileTab user={user} profile={profile} updateProfile={updateProfile} />);

    await userEvent.clear(screen.getByLabelText('Display Name'));
    await userEvent.type(screen.getByLabelText('Display Name'), 'Alice Updated');
    await userEvent.click(screen.getByRole('button', { name: 'Save Changes' }));

    await waitFor(() => {
      expect(updateProfile).toHaveBeenCalledWith({
        displayName: 'Alice Updated',
        phone: '+380501234567',
        avatarUrl: 'https://example.com/old.png',
      });
    });
  });

  it('re-enables the button and shows an error when the avatar upload fails', async () => {
    // jsdom has no URL.createObjectURL, and the avatar preview needs it.
    URL.createObjectURL = vi.fn(() => 'blob:preview');
    vi.mocked(uploadBytes).mockRejectedValueOnce(new Error('storage/unauthorized'));
    const updateProfile = vi.fn().mockResolvedValue(undefined);
    const { container } = render(
      <ProfileTab user={user} profile={{ displayName: 'Alice' }} updateProfile={updateProfile} />,
    );

    // The file input is hidden and has no label, so it is found by type.
    const fileInput = container.querySelector<HTMLInputElement>('input[type="file"]')!;
    await userEvent.upload(fileInput, new File(['x'], 'avatar.png', { type: 'image/png' }));
    await userEvent.click(screen.getByRole('button', { name: 'Save Changes' }));

    expect(await screen.findByRole('button', { name: 'Save Changes' })).toBeEnabled();
    expect(mockToastError).toHaveBeenCalledWith('Something went wrong. Please try again.');
    // Saving the profile with the old avatar would make the user think the new one was saved.
    expect(updateProfile).not.toHaveBeenCalled();
  });
});
