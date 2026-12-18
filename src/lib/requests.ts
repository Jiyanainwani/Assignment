import { randomUUID } from "node:crypto";

export type Role = "Creator" | "Reviewer";
export type Status = "Draft" | "Submitted" | "Approved" | "Rejected" | "Cancelled";
export type RequestItem = { id: string; title: string; description: string; status: Status; createdBy: string; createdAt: string; updatedAt: string };

const globalStore = globalThis as typeof globalThis & { requestStore?: RequestItem[] };
const requests = globalStore.requestStore ?? (globalStore.requestStore = []);

export function listRequests(userId: string, role: Role) {
  return requests.filter((item) => role === "Reviewer" || item.createdBy === userId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
export function getRequest(id: string) { return requests.find((item) => item.id === id); }
export function createRequest(title: string, description: string, createdBy: string) {
  const now = new Date().toISOString();
  const item: RequestItem = { id: randomUUID(), title, description, status: "Draft", createdBy, createdAt: now, updatedAt: now };
  requests.push(item);
  return item;
}

const transitions: Record<Status, Partial<Record<"submit" | "approve" | "reject" | "cancel", Status>>> = {
  Draft: { submit: "Submitted", cancel: "Cancelled" },
  Submitted: { approve: "Approved", reject: "Rejected", cancel: "Cancelled" },
  Approved: {}, Rejected: {}, Cancelled: {},
};
export function transitionRequest(item: RequestItem, action: string, userId: string, role: Role) {
  const allowedRole = action === "approve" || action === "reject" ? "Reviewer" : "Creator";
  if (role !== allowedRole) return { error: `${action} requires the ${allowedRole} role.`, status: 403 } as const;
  if (allowedRole === "Creator" && item.createdBy !== userId) return { error: "You can only manage requests you created.", status: 403 } as const;
  const next = transitions[item.status]?.[action as keyof typeof transitions[Status]];
  if (!next) return { error: `Cannot ${action} a request in ${item.status} status.`, status: 409 } as const;
  item.status = next;
  item.updatedAt = new Date().toISOString();
  return { item } as const;
}
