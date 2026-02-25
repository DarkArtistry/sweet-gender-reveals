import { auth } from "./firebase";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "/api";

async function getAuthHeaders(): Promise<Record<string, string>> {
  const user = auth.currentUser;
  if (!user) return {};
  const token = await user.getIdToken();
  return { Authorization: `Bearer ${token}` };
}

async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const authHeaders = await getAuthHeaders();
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...authHeaders,
      ...options.headers,
    },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(
      body.error || `Request failed (${res.status})`,
      res.status,
      body
    );
  }

  return res.json();
}

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public body?: unknown
  ) {
    super(message);
    this.name = "ApiError";
  }
}

// --- Types ---

export interface CupcakePublic {
  shortCode: string;
  recipientName: string;
  senderName: string;
  customMessage: string;
  isRevealed: boolean;
  gender?: "pink" | "blue";
  revealedAt?: string;
  scheduledRevealAt?: string;
  designId?: string;
  qrCodeUrl?: string;
}

export interface CupcakeOwned extends CupcakePublic {
  recipientEmail?: string;
  paymentStatus: string;
  createdAt: string;
}

export interface CreateCupcakeRequest {
  gender: "pink" | "blue";
  recipientName: string;
  senderName: string;
  customMessage?: string;
  emailSubject?: string;
  recipientEmail?: string;
  scheduledRevealAt?: string;
  designId?: string;
}

export interface CreateCupcakeResponse {
  checkoutUrl: string;
  shortCode: string;
  demoMode?: boolean;
}

export interface RevealResponse {
  gender: "pink" | "blue";
  recipientName: string;
  senderName: string;
  customMessage: string;
}

// --- API Methods ---

export async function createCupcake(
  data: CreateCupcakeRequest
): Promise<CreateCupcakeResponse> {
  return apiFetch("/createCupcake", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function getCupcake(shortCode: string): Promise<CupcakePublic> {
  return apiFetch(`/getCupcake/${shortCode}`);
}

export async function revealCupcake(
  shortCode: string
): Promise<RevealResponse> {
  return apiFetch(`/revealCupcake/${shortCode}`, { method: "POST" });
}

export async function getUserCupcakes(): Promise<CupcakeOwned[]> {
  return apiFetch("/getUserCupcakes");
}

export async function updateCupcake(
  shortCode: string,
  data: Partial<
    Pick<
      CreateCupcakeRequest,
      "customMessage" | "recipientEmail" | "scheduledRevealAt"
    >
  >
): Promise<{ success: boolean }> {
  return apiFetch(`/updateCupcake/${shortCode}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}
