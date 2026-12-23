import { renderHook, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AuthContextProvider, UserAuth } from './AuthContext';

vi.mock('../firebase', () => ({ auth: {}, db: {} }));

const mockCreateUser = vi.fn();
const mockSignIn = vi.fn();
vi.mock('firebase/auth', () => ({
  // The provider renders nothing until the first auth state arrives, so report "signed out" at once.
  onAuthStateChanged: (_auth: unknown, cb: (user: null) => void) => {
    cb(null);
    return () => {};
  },
  createUserWithEmailAndPassword: (...args: unknown[]) => mockCreateUser(...args),
  signInWithEmailAndPassword: (...args: unknown[]) => mockSignIn(...args),
  signOut: vi.fn(),
}));

vi.mock('firebase/firestore', () => ({
  serverTimestamp: () => 'SERVER_TIME',
}));

const mockUpdateUserData = vi.fn();
vi.mock('../services/dbService', () => ({
  dbService: { updateUserData: (...args: unknown[]) => mockUpdateUserData(...args) },
}));

const renderAuth = async () => {
  const { result } = renderHook(() => UserAuth(), { wrapper: AuthContextProvider });
  await waitFor(() => expect(result.current).not.toBeNull());
  return result.current;
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

describe('AuthContext', () => {
  describe('signUp', () => {
    it('creates the account and writes the profile to users/{email}', async () => {
      // Firebase returns the normalized address: the document is keyed by it, not by what was typed.
      const credential = { user: { uid: 'uid-1', email: 'new@example.com' } };
      mockCreateUser.mockResolvedValue(credential);
      mockUpdateUserData.mockResolvedValue(undefined);
      const { signUp } = await renderAuth();

      const result = await signUp('New@Example.com', 'secret1');

      expect(mockCreateUser).toHaveBeenCalledWith({}, 'New@Example.com', 'secret1');
      expect(mockUpdateUserData).toHaveBeenCalledWith('new@example.com', {
        email: 'new@example.com',
        createdAt: 'SERVER_TIME',
        role: 'customer',
        wishList: [],
      });
      expect(result).toBe(credential);
    });

    it('falls back to the typed email when Firebase returns none', async () => {
      mockCreateUser.mockResolvedValue({ user: { uid: 'uid-1', email: null } });
      mockUpdateUserData.mockResolvedValue(undefined);
      const { signUp } = await renderAuth();

      await signUp('new@example.com', 'secret1');

      expect(mockUpdateUserData).toHaveBeenCalledWith(
        'new@example.com',
        expect.objectContaining({ email: 'new@example.com' }),
      );
    });

    it('still succeeds when the profile write fails, because the account already exists', async () => {
      const credential = { user: { uid: 'uid-1', email: 'new@example.com' } };
      mockCreateUser.mockResolvedValue(credential);
      mockUpdateUserData.mockRejectedValue(new Error('offline'));
      const { signUp } = await renderAuth();

      await expect(signUp('new@example.com', 'secret1')).resolves.toBe(credential);
      expect(console.error).toHaveBeenCalled();
    });

    it('passes account creation errors on to the caller and writes no profile', async () => {
      const error = new Error('auth/email-already-in-use');
      mockCreateUser.mockRejectedValue(error);
      const { signUp } = await renderAuth();

      await expect(signUp('new@example.com', 'secret1')).rejects.toBe(error);
      expect(mockUpdateUserData).not.toHaveBeenCalled();
    });
  });

  describe('logIn', () => {
    it('signs in with the email and password', async () => {
      const credential = { user: { email: 'user@example.com' } };
      mockSignIn.mockResolvedValue(credential);
      const { logIn } = await renderAuth();

      await expect(logIn('user@example.com', 'secret1')).resolves.toBe(credential);
      expect(mockSignIn).toHaveBeenCalledWith({}, 'user@example.com', 'secret1');
    });
  });

  it('throws when used outside the provider', () => {
    expect(() => renderHook(() => UserAuth())).toThrow('UserAuth must be used within an AuthContextProvider');
  });
});
