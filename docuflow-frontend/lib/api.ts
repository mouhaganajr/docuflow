import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import { toast } from "sonner";

// ============================================
// 🎯 Configuration de base
// ============================================
export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080",
  headers: { "Content-Type": "application/json" },
  timeout: 15000,
});

// ============================================
// 📦 Types TypeScript
// ============================================
export interface LoginPayload {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  service?: string; // Optionnel si votre backend l'accepte
}

export interface LoginResponse {
  token: string;
  email: string;
  role: string;
  fullName?: string;
}

export interface RegisterResponse {
  token: string;
  email: string;
  role: string;
  fullName?: string;
}

export interface StoredUser {
  email: string;
  role: string;
  fullName?: string;
}

// ============================================
// 🔑 Clés de stockage (alignées avec votre code)
// ============================================
const STORAGE_KEYS = {
  TOKEN: "token",
  USER_EMAIL: "userEmail",
  USER_ROLE: "userRole",
  USER_NAME: "userName",
} as const;

// ============================================
// 🛡️ Intercepteur de requête — Attacher le JWT
// ============================================
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ============================================
// ⚠️ Intercepteur de réponse — Gestion des erreurs
// ============================================
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string }>) => {
    // Timeout
    if (error.code === "ECONNABORTED") {
      toast.error("Le serveur met trop de temps à répondre");
    }
    // Pas de réponse (serveur down)
    else if (!error.response) {
      toast.error("Impossible de contacter le serveur");
    }
    // Token expiré → déconnexion automatique
    else if (error.response.status === 401) {
      // Éviter la boucle si on est déjà sur la page d'auth
      if (typeof window !== "undefined" && !window.location.pathname.includes("/auth")) {
        toast.error("Session expirée. Veuillez vous reconnecter.");
        authApi.logout(false); // false = pas de toast supplémentaire
        window.location.href = "/auth";
      }
    }
    // Erreur serveur (500)
    else if (error.response.status >= 500) {
      toast.error("Erreur interne du serveur. Réessayez plus tard.");
    }

    return Promise.reject(error);
  }
);

// ============================================
// 🔐 API d'authentification
// ============================================
export const authApi = {
  /**
   * Connexion utilisateur
   * POST /auth/login
   */
  login: async (data: LoginPayload): Promise<LoginResponse> => {
    const res = await api.post<LoginResponse>("/auth/login", {
      email: data.email,
      password: data.password,
    });

    const { token, email, role, fullName } = res.data;

    if (token) {
      // Si "Se souvenir de moi" → localStorage (persistant)
      // Sinon → sessionStorage (effacé à la fermeture du navigateur)
      const storage = data.rememberMe ? localStorage : sessionStorage;
      storage.setItem(STORAGE_KEYS.TOKEN, token);
      storage.setItem(STORAGE_KEYS.USER_EMAIL, email);
      storage.setItem(STORAGE_KEYS.USER_ROLE, role);
      if (fullName) storage.setItem(STORAGE_KEYS.USER_NAME, fullName);

      // Toujours mettre dans localStorage pour l'interceptor Axios
      localStorage.setItem(STORAGE_KEYS.TOKEN, token);
    }

    return res.data;
  },

  /**
   * Inscription utilisateur
   * POST /auth/register
   */
  register: async (data: RegisterPayload): Promise<RegisterResponse> => {
    const res = await api.post<RegisterResponse>("/auth/register", {
      fullName: data.fullName,
      email: data.email,
      password: data.password,
      ...(data.service && { service: data.service }),
    });

    const { token, email, role, fullName } = res.data;

    if (token) {
      localStorage.setItem(STORAGE_KEYS.TOKEN, token);
      localStorage.setItem(STORAGE_KEYS.USER_EMAIL, email);
      localStorage.setItem(STORAGE_KEYS.USER_ROLE, role);
      if (fullName) localStorage.setItem(STORAGE_KEYS.USER_NAME, fullName);
    }

    return res.data;
  },

  /**
   * Déconnexion
   * @param showToast - Afficher un toast de confirmation (défaut: true)
   */
  logout: (showToast = true): void => {
    // Nettoyer les deux storages
    Object.values(STORAGE_KEYS).forEach((key) => {
      localStorage.removeItem(key);
      sessionStorage.removeItem(key);
    });

    if (showToast) {
      toast.success("Déconnexion réussie");
    }
  },

  /**
   * Récupérer l'utilisateur courant
   */
  getCurrentUser: (): StoredUser | null => {
    if (typeof window === "undefined") return null;

    const email = localStorage.getItem(STORAGE_KEYS.USER_EMAIL);
    const role = localStorage.getItem(STORAGE_KEYS.USER_ROLE);
    const fullName = localStorage.getItem(STORAGE_KEYS.USER_NAME);

    if (!email || !role) return null;

    return { email, role, fullName: fullName || undefined };
  },

  /**
   * Récupérer le token JWT
   */
  getToken: (): string | null => {
    if (typeof window === "undefined") return null;
    return localStorage.getItem(STORAGE_KEYS.TOKEN);
  },

  /**
   * Vérifier si l'utilisateur est authentifié
   */
  isAuthenticated: (): boolean => {
    return !!authApi.getToken();
  },

  /**
   * Vérifier si l'utilisateur a un rôle spécifique
   */
  hasRole: (role: string): boolean => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem(STORAGE_KEYS.USER_ROLE) === role;
  },
};