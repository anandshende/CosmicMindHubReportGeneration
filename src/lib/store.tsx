import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

/**
 * Mock data layer for the Cosmic Mind Hub prototype.
 * Everything here is browser-local and simulated. Replacing these functions
 * with real backend calls is the only change needed later.
 */

export interface User {
  id: string;
  phone: string;
  name: string;
  gender?: string;
  dob?: string;
  tob?: string;
  pob?: string;
}

export interface BirthDetails {
  name: string;
  gender: string;
  dob: string;
  tob: string;
  pob: string;
  focus?: string;
}

export interface FamilyMember extends BirthDetails {
  id: string;
  relation: string;
}

/** True when we already know everything needed to generate a report. */
export const hasBirthDetails = (p?: Partial<BirthDetails> | User | null) =>
  Boolean(p && p.name && p.dob && p.tob && p.pob);

export const userToBirthDetails = (u: User): BirthDetails => ({
  name: u.name,
  gender: u.gender ?? "",
  dob: u.dob ?? "",
  tob: u.tob ?? "",
  pob: u.pob ?? "",
});


export interface Report {
  id: string;
  slug: string;
  title: string;
  subject: string;
  status: "generating" | "ready";
  createdAt: number;
  whatsappSent: boolean;
  details: BirthDetails;
}

export interface SessionRequest {
  id: string;
  slug: string;
  title: string;
  topic: string;
  notes: string;
  date: string;
  slot1: string;
  slot2: string;
  mode: "call" | "video";
  status: "pending" | "approved";
  createdAt: number;
}

export interface CartItem {
  id: string;
  slug: string;
}

interface State {
  user: User | null;
  cart: CartItem[];
  reports: Report[];
  family: FamilyMember[];
  sessions: SessionRequest[];
}

const STORAGE_KEY = "cmh_state_v1";

const uid = () => Math.random().toString(36).slice(2, 10);

const seedSessions = (): SessionRequest[] => [
  {
    id: uid(),
    slug: "one-on-one-session",
    title: "One-on-One Session with Amit",
    topic: "Career transition clarity",
    notes: "Deciding between two offers, feeling stuck for months.",
    date: new Date(Date.now() + 4 * 864e5).toISOString().slice(0, 10),
    slot1: "18:00",
    slot2: "20:00",
    mode: "video",
    status: "approved",
    createdAt: Date.now() - 3 * 864e5,
  },
];

const emptyState: State = {
  user: null,
  cart: [],
  reports: [],
  family: [],
  sessions: [],
};

interface StoreValue extends State {
  hydrated: boolean;
  login: (phone: string) => void;
  updateProfile: (patch: Partial<Omit<User, "id" | "phone">>) => void;
  logout: () => void;
  addToCart: (slug: string) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  addFamilyMember: (member: Omit<FamilyMember, "id">) => void;
  removeFamilyMember: (id: string) => void;
  generateReport: (slug: string, title: string, details: BirthDetails) => string;
  requestSession: (input: Omit<SessionRequest, "id" | "status" | "createdAt">) => void;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(emptyState);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setState({ ...emptyState, ...(JSON.parse(raw) as State) });
    } catch {
      /* ignore corrupted state */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state, hydrated]);

  const login = useCallback((phone: string) => {
    setState((s) => ({
      ...s,
      user: s.user ?? { id: uid(), phone, name: "" },
      sessions: s.sessions.length ? s.sessions : seedSessions(),
    }));
  }, []);

  const updateProfile = useCallback(
    (patch: Partial<Omit<User, "id" | "phone">>) => {
      setState((s) => (s.user ? { ...s, user: { ...s.user, ...patch } } : s));
    },
    [],
  );

  const logout = useCallback(() => {
    setState((s) => ({ ...s, user: null, cart: [] }));
  }, []);

  const addToCart = useCallback((slug: string) => {
    setState((s) => ({ ...s, cart: [...s.cart, { id: uid(), slug }] }));
  }, []);

  const removeFromCart = useCallback((id: string) => {
    setState((s) => ({ ...s, cart: s.cart.filter((c) => c.id !== id) }));
  }, []);

  const clearCart = useCallback(() => setState((s) => ({ ...s, cart: [] })), []);

  const addFamilyMember = useCallback((member: Omit<FamilyMember, "id">) => {
    setState((s) => ({ ...s, family: [...s.family, { ...member, id: uid() }] }));
  }, []);

  const removeFamilyMember = useCallback((id: string) => {
    setState((s) => ({ ...s, family: s.family.filter((m) => m.id !== id) }));
  }, []);

  const generateReport = useCallback(
    (slug: string, title: string, details: BirthDetails) => {
      const id = uid();
      setState((s) => ({
        ...s,
        reports: [
          {
            id,
            slug,
            title,
            subject: details.name,
            status: "generating",
            createdAt: Date.now(),
            whatsappSent: false,
            details,
          },
          ...s.reports,
        ],
      }));
      // Simulated generation + WhatsApp delivery.
      window.setTimeout(() => {
        setState((s) => ({
          ...s,
          reports: s.reports.map((r) =>
            r.id === id ? { ...r, status: "ready", whatsappSent: true } : r,
          ),
        }));
      }, 4000);
      return id;
    },
    [],
  );

  const requestSession = useCallback(
    (input: Omit<SessionRequest, "id" | "status" | "createdAt">) => {
      setState((s) => ({
        ...s,
        sessions: [
          { ...input, id: uid(), status: "pending", createdAt: Date.now() },
          ...s.sessions,
        ],
      }));
    },
    [],
  );

  const value = useMemo<StoreValue>(
    () => ({
      ...state,
      hydrated,
      login,
      updateProfile,
      logout,
      addToCart,
      removeFromCart,
      clearCart,
      addFamilyMember,
      removeFamilyMember,
      generateReport,
      requestSession,
    }),
    [
      state,
      hydrated,
      login,
      updateProfile,
      logout,
      addToCart,
      removeFromCart,
      clearCart,
      addFamilyMember,
      removeFamilyMember,
      generateReport,
      requestSession,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
