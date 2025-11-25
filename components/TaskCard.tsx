import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Task, TaskStatus } from "../src/context/TaskContext";

type Props = {
  task: Task;
  onToggle: (status: TaskStatus) => void;
  onDelete: () => void;
};

export const TaskCard = ({ task, onToggle, onDelete }: Props) => {
  const nextStatus: TaskStatus =
    task.status === "completed" ? "pending" : "completed";

  return (
    <View style={[styles.card, task.status === "completed" && styles.completed]}>
      <View style={styles.content}>
        <Text style={styles.title}>{task.title}</Text>
        {task.description ? (
          <Text style={styles.description}>{task.description}</Text>
        ) : null}
        {task.dueDate ? (
          <Text style={styles.meta}>Due {task.dueDate}</Text>
        ) : null}
      </View>
      <View style={styles.actions}>
        <TouchableOpacity
          onPress={() => onToggle(nextStatus)}
          style={[
            styles.actionButton,
            nextStatus === "completed" ? styles.complete : styles.reopen,
          ]}
        >
          <Text style={styles.actionLabel}>
            {nextStatus === "completed" ? "Done" : "Undo"}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onDelete} style={styles.deleteButton}>
          <Text style={styles.actionLabel}>Del</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#1d1d1d",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    gap: 12,
  },
  completed: {
    opacity: 0.6,
  },
  content: {
    flex: 1,
    gap: 4,
  },
  title: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  description: {
    color: "#b0b0b0",
    fontSize: 14,
  },
  meta: {
    color: "#888",
    fontSize: 12,
  },
  actions: {
    justifyContent: "space-between",
    alignItems: "flex-end",
    gap: 8,
  },
  actionButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  complete: {
    backgroundColor: "#3cb179",
  },
  reopen: {
    backgroundColor: "#ffad1f",
  },
  deleteButton: {
    backgroundColor: "#f25c54",
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
  },
  actionLabel: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
});

