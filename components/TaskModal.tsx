import { useState } from "react";
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

type Props = {
  visible: boolean;
  onClose: () => void;
  onSubmit: (payload: {
    title: string;
    description?: string;
    dueDate?: string;
  }) => Promise<void>;
};

export const TaskModal = ({ visible, onClose, onSubmit }: Props) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async () => {
    if (!title.trim()) {
      setError("Title is required");
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim() || undefined,
        dueDate: dueDate.trim() || undefined,
      });
      setTitle("");
      setDescription("");
      setDueDate("");
      setError(null);
      onClose();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.heading}>New Task</Text>
          <TextInput
            placeholder="Title"
            placeholderTextColor="#777"
            value={title}
            onChangeText={setTitle}
            style={styles.input}
          />
          <TextInput
            placeholder="Description"
            placeholderTextColor="#777"
            value={description}
            onChangeText={setDescription}
            style={[styles.input, styles.multiline]}
            multiline
          />
          <TextInput
            placeholder="Due date (e.g. 2025-01-30)"
            placeholderTextColor="#777"
            value={dueDate}
            onChangeText={setDueDate}
            style={styles.input}
          />
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <View style={styles.row}>
            <Pressable onPress={onClose} style={[styles.button, styles.cancel]}>
              <Text style={styles.buttonText}>Close</Text>
            </Pressable>
            <Pressable
              onPress={handleSave}
              style={[styles.button, styles.primary]}
              disabled={submitting}
            >
              <Text style={styles.buttonText}>
                {submitting ? "Saving..." : "Save"}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  card: {
    width: "100%",
    backgroundColor: "#1b1b1b",
    borderRadius: 20,
    padding: 20,
    gap: 12,
  },
  heading: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
  input: {
    backgroundColor: "#101010",
    borderRadius: 12,
    padding: 12,
    color: "#fff",
    borderWidth: 1,
    borderColor: "#2a2a2a",
  },
  multiline: {
    minHeight: 80,
  },
  error: {
    color: "#ff6b6b",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  button: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
  },
  cancel: {
    borderWidth: 1,
    borderColor: "#444",
  },
  primary: {
    backgroundColor: "#3cb179",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "600",
  },
});

