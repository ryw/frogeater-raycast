import { ActionPanel, Action, Form, showToast, Toast, popToRoot } from "@raycast/api";
import { useState, useEffect } from "react";
import { addTodo, fetchLists, TodoList } from "./api";

const LIST_ORDER = [
  "Tembo",
  "Personal",
  "House",
  "Family",
  "Shopping",
  "Routine",
  "Dining",
  "Media",
  "Claw",
];

const IMPACT_OPTIONS = [
  { value: "1", title: "⭐ Minimal — Nice to have" },
  { value: "2", title: "⭐⭐ Low — Minor impact" },
  { value: "3", title: "⭐⭐⭐ Medium — Moderate impact" },
  { value: "4", title: "⭐⭐⭐⭐ High — Significant impact" },
  { value: "5", title: "⭐⭐⭐⭐⭐ Critical — Major consequences" },
];

const RECURRENCE_OPTIONS = [
  { value: "none", title: "Does not repeat" },
  { value: "1", title: "Daily" },
  { value: "2", title: "Every 2 days" },
  { value: "3", title: "Every 3 days" },
  { value: "monday", title: "Every Monday" },
  { value: "friday", title: "Every Friday" },
  { value: "7", title: "Weekly" },
  { value: "14", title: "Every 2 weeks" },
  { value: "30", title: "Monthly" },
  { value: "90", title: "Every 3 months" },
  { value: "365", title: "Yearly" },
];

export default function AddTodo() {
  const [lists, setLists] = useState<TodoList[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchLists()
      .then((l) => {
        const sorted = l.sort((a, b) => {
          const ai = LIST_ORDER.indexOf(a.name);
          const bi = LIST_ORDER.indexOf(b.name);
          return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi);
        });
        setLists(sorted);
      })
      .catch(() => showToast({ style: Toast.Style.Failure, title: "Failed to load lists" }))
      .finally(() => setIsLoading(false));
  }, []);

  async function handleSubmit(values: {
    title: string;
    listId: string;
    description: string;
    impact: string;
    dueDate: Date | null;
    recurrence: string;
  }) {
    if (!values.title.trim()) {
      showToast({ style: Toast.Style.Failure, title: "Title is required" });
      return;
    }

    let recurrenceDays: number | null = null;
    if (values.recurrence && values.recurrence !== "none") {
      if (values.recurrence === "monday") {
        recurrenceDays = -102;
      } else if (values.recurrence === "friday") {
        recurrenceDays = -106;
      } else {
        recurrenceDays = parseInt(values.recurrence);
      }
    }

    try {
      await addTodo(values.title.trim(), values.listId, {
        description: values.description?.trim() || undefined,
        impact: parseInt(values.impact) || 3,
        due_date: values.dueDate ? values.dueDate.toISOString().split("T")[0] : undefined,
        recurrence_days: recurrenceDays,
      });
      showToast({ style: Toast.Style.Success, title: "Todo added!", message: values.title });
      popToRoot();
    } catch {
      showToast({ style: Toast.Style.Failure, title: "Failed to add todo" });
    }
  }

  return (
    <Form
      isLoading={isLoading}
      actions={
        <ActionPanel>
          <Action.SubmitForm title="Add Todo" onSubmit={handleSubmit} />
        </ActionPanel>
      }
    >
            <Form.Dropdown id="listId" title="List" defaultValue={lists[0]?.id}>
        {lists.map((list) => (
          <Form.Dropdown.Item key={list.id} value={list.id} title={list.name} />
        ))}
      </Form.Dropdown>
      <Form.TextField id="title" title="Title" placeholder="What needs to be done?" autoFocus />
      <Form.TextField id="description" title="Description" placeholder="Optional description..." />
      <Form.Dropdown id="impact" title="Impact" defaultValue="3">
        {IMPACT_OPTIONS.map((opt) => (
          <Form.Dropdown.Item key={opt.value} value={opt.value} title={opt.title} />
        ))}
      </Form.Dropdown>
      <Form.DatePicker id="dueDate" title="Due Date" type={Form.DatePicker.Type.Date} />
      <Form.Dropdown id="recurrence" title="Recurrence" defaultValue="none">
        {RECURRENCE_OPTIONS.map((opt) => (
          <Form.Dropdown.Item key={opt.value} value={opt.value} title={opt.title} />
        ))}
      </Form.Dropdown>
    </Form>
  );
}
