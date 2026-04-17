import { ActionPanel, Action, List, Icon, Color, showToast, Toast } from "@raycast/api";
import { useState, useEffect, useCallback } from "react";
import { fetchFrogs, fetchLists, completeTodo, FrogTodo, TodoList } from "./api";

export default function TopFrogs() {
  const [frogs, setFrogs] = useState<FrogTodo[]>([]);
  const [lists, setLists] = useState<TodoList[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [f, l] = await Promise.all([fetchFrogs(10), fetchLists()]);
      setFrogs(f);
      setLists(l);
    } catch (e) {
      showToast({ style: Toast.Style.Failure, title: "Failed to load frogs", message: String(e) });
    }
    setIsLoading(false);
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const listMap = new Map(lists.map((l) => [l.id, l.name]));

  async function handleComplete(frog: FrogTodo) {
    try {
      await completeTodo(frog.id);
      showToast({ style: Toast.Style.Success, title: "🐸 Frog eaten!", message: frog.title });
      loadData();
    } catch {
      showToast({ style: Toast.Style.Failure, title: "Failed to complete" });
    }
  }

  return (
    <List isLoading={isLoading} searchBarPlaceholder="Your most dreaded tasks...">
      {frogs.map((frog, i) => (
        <List.Item
          key={frog.id}
          title={`${i + 1}. ${frog.title}`}
          subtitle={listMap.get(frog.list_id) || ""}
          accessories={[
            { text: `🐸 ${Math.round(frog.frog_score)}`, tooltip: "Frog Score" },
            { text: `⚡ ${frog.impact}`, tooltip: "Impact" },
            frog.times_snoozed > 0
              ? { text: `💤 ${frog.times_snoozed}`, tooltip: `Snoozed ${frog.times_snoozed}x` }
              : {},
          ]}
          actions={
            <ActionPanel>
              <Action title="Eat This Frog!" icon={Icon.Checkmark} onAction={() => handleComplete(frog)} />
              <Action title="Refresh" icon={Icon.ArrowClockwise} onAction={loadData} shortcut={{ modifiers: ["cmd"], key: "r" }} />
            </ActionPanel>
          }
        />
      ))}
    </List>
  );
}
