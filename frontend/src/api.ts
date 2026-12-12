import type { FormState, HousePhoto, Metadata, Prediction } from "./types";

export const API_URL = (import.meta.env.VITE_API_URL as string | undefined) ?? "http://localhost:8000";

export class ApiError extends Error {
  offline: boolean;
  fields: Record<string, string>;
  constructor(message: string, offline = false, fields: Record<string, string> = {}) {
    super(message);
    this.offline = offline;
    this.fields = fields;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, { headers: { "Content-Type": "application/json" }, ...init });
  } catch (e) {
    if ((e as Error).name === "AbortError") throw e;
    throw new ApiError("The valuation service is unreachable.", true);
  }
  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    const fields: Record<string, string> = {};
    try {
      const body = await res.json();
      const d = body.detail;
      if (typeof d === "string") msg = d;
      else if (d && typeof d === "object" && typeof d.detail === "string") msg = d.detail;
      for (const er of body.errors ?? d?.errors ?? []) fields[er.field] = er.message;
      const first = Object.values(fields)[0];
      if (first) msg = first;
    } catch { /* ignore */ }
    throw new ApiError(msg, false, fields);
  }
  return res.json() as Promise<T>;
}

export const getMetadata = () => request<Metadata>("/metadata");

export const getHousePhoto = (offset = 0, signal?: AbortSignal) =>
  request<HousePhoto>(`/api/house-photo?offset=${offset}`, { signal });

export const predict = (form: FormState, signal?: AbortSignal) =>
  request<Prediction>("/predict", { method: "POST", body: JSON.stringify(form), signal });
