export interface AuthSession {
  accessToken: string;
  userId: string;
  email: string;
  role: string;
}

const SESSION_KEY = 'synmedix_auth_session';
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const authService = {
  getSession(): AuthSession | null {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as AuthSession;
    } catch {
      return null;
    }
  },

  async signIn(email: string, password: string): Promise<{ ok: boolean; error?: string; session?: AuthSession }> {
    if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
      return { ok: false, error: 'Supabase Auth environment variables are not configured.' };
    }
    try {
      const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: SUPABASE_ANON_KEY,
        },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        return { ok: false, error: 'Invalid credentials or authentication failed.' };
      }
      const data = await res.json();
      const session: AuthSession = {
        accessToken: data.access_token,
        userId: data.user?.id ?? '',
        email: data.user?.email ?? email,
        role: data.user?.user_metadata?.role ?? 'Viewer',
      };
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      return { ok: true, session };
    } catch {
      return { ok: false, error: 'Unable to reach Supabase authentication service.' };
    }
  },

  signOut(): void {
    localStorage.removeItem(SESSION_KEY);
  },

  getAuthHeaders(): Record<string, string> {
    const session = this.getSession();
    if (!session?.accessToken) return {};
    return { Authorization: `Bearer ${session.accessToken}` };
  },
};
