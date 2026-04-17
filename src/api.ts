import { getPreferenceValues } from "@raycast/api";

const BASE_URL = "https://frogeater.rywalker.com/api";

interface Preferences {
  apiKey: string;
  email: string;
}

function getAuth(): string {
  const { apiKey, email } = getPreferenceValues<Preferences>();
  return `Bearer ${apiKey}:${email}`;
}

export interface Todo {
  id: string;
  title: string;
  completed: boolean;
  list_id: string;
  impact: number;
  due_date: string | null;
  notes: string | null;
  description: string | null;
  last_touched_at: string;
  times_snoozed: number;
  created_at: string;
  completed_at: string | null;
  recurrence_days: number | null;
}

export interface FrogTodo extends Todo {
  frog_score: number;
  dread_score: number;
}

export interface TodoList {
  id: string;
  name: string;
  scoring_enabled?: boolean;
}

async function apiFetch(path: string, options?: RequestInit) {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      Authorization: getAuth(),
      ...options?.headers,
    },
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`API error ${res.status}: ${body}`);
  }
  return res.json();
}

export async function fetchLists(): Promise<TodoList[]> {
  const data = await apiFetch("/lists");
  return data.lists;
}

export async function fetchTodos(): Promise<Todo[]> {
  const data = await apiFetch("/todos");
  return data.todos;
}

export async function fetchFrogs(limit = 10): Promise<FrogTodo[]> {
  const data = await apiFetch(`/frogs?limit=${limit}`);
  return data.frogs;
}

export async function addTodo(
  title: string,
  listId: string,
  opts?: { description?: string; impact?: number; due_date?: string; recurrence_days?: number | null }
): Promise<Todo> {
  const body: Record<string, unknown> = { title, list_id: listId };
  if (opts?.description) body.description = opts.description;
  if (opts?.impact) body.impact = opts.impact;
  if (opts?.due_date) body.due_date = opts.due_date;
  if (opts?.recurrence_days !== undefined && opts.recurrence_days !== null) body.recurrence_days = opts.recurrence_days;
  const data = await apiFetch("/todos", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return data.todo;
}

export async function completeTodo(id: string): Promise<void> {
  await apiFetch(`/todos/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ completed: true, completed_at: new Date().toISOString() }),
  });
}

export async function deleteTodo(id: string): Promise<void> {
  await apiFetch(`/todos/${id}`, { method: "DELETE" });
}
