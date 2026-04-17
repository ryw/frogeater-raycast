import { ActionPanel, Action, List, Icon, Color, showToast, Toast, confirmAlert } from "@raycast/api";
import { useState, useEffect, useCallback } from "react";
import { fetchTodos, fetchLists, completeTodo, deleteTodo, Todo, TodoList } from "./api";

export default function ViewTodos() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [lists, setLists] = useState<TodoList[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedList, setSelectedList] = useState<string>("all");

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [t, l] = await Promise.all([fetchTodos(), fetchLists()]);
      setTodos(t.filter((todo) => !todo.completed));
      setLists(l);
    } catch {
      showToast({ style: Toast.Style.Failure, title: "Failed to load todos" });
    }
    setIsLoading(false);
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const listMap = new Map(lists.map((l) => [l.id, l.name]));
  const filtered = selectedList === "all" ? todos : todos.filter((t) => t.list_id === selectedList);

  async function handleComplete(todo: Todo) {
    try {
      await completeTodo(todo.id);
      showToast({ style: Toast.Style.Success, title: "Completed!", message: todo.title });
      loadData();
    } catch {
      showToast({ style: Toast.Style.Failure, title: "Failed to complete" });
    }
  }

  async function handleDelete(todo: Todo) {
    if (await confirmAlert({ title: "Delete todo?", message: todo.title })) {
      try {
        await deleteTodo(todo.id);
        showToast({ style: Toast.Style.Success, title: "Deleted" });
        loadData();
      } catch {
        showToast({ style: Toast.Style.Failure, title: "Failed to delete" });
      }
    }
  }

  return (
    <List
      isLoading={isLoading}
      searchBarPlaceholder="Filter todos..."
      searchBarAccessory={
        <List.Dropdown tooltip="Filter by list" value={selectedList} onChange={setSelectedList}>
          <List.Dropdown.Item title="All Lists" value="all" />
          {lists.map((list) => (
            <List.Dropdown.Item key={list.id} title={list.name} value={list.id} />
          ))}
        </List.Dropdown>
      }
    >
      {filtered.map((todo) => (
        <List.Item
          key={todo.id}
          title={todo.title}
          subtitle={listMap.get(todo.list_id) || ""}
          accessories={[
            todo.impact > 3 ? { icon: { source: Icon.ExclamationMark, tintColor: Color.Red }, tooltip: `Impact: ${todo.impact}` } : {},
            todo.due_date ? { date: new Date(todo.due_date), tooltip: "Due date" } : {},
          ]}
          actions={
            <ActionPanel>
              <Action title="Complete" icon={Icon.Checkmark} onAction={() => handleComplete(todo)} />
              <Action title="Delete" icon={Icon.Trash} style={Action.Style.Destructive} onAction={() => handleDelete(todo)} />
              <Action title="Refresh" icon={Icon.ArrowClockwise} onAction={loadData} shortcut={{ modifiers: ["cmd"], key: "r" }} />
            </ActionPanel>
          }
        />
      ))}
    </List>
  );
}
