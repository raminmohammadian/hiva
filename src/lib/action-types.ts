export type ActionState = {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: Record<string, string[] | undefined>;
  /** Optional payload for client-side feedback (e.g. created record id). */
  data?: Record<string, string | number | boolean | null>;
};

export const idleState: ActionState = { status: "idle" };
