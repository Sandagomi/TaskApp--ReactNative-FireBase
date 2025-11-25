import { useState } from "react";
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { TaskCard } from "../components/TaskCard";
import { TaskModal } from "../components/TaskModal";
import { ProgressSummary } from "../components/ProgressSummary";
import { useAuth } from "../src/context/AuthContext";
import { TaskStatus, useTasks } from "../src/context/TaskContext";
import { useProgressStats } from "../src/hooks/useProgressStats";
import { isFirebaseConfigured } from "../src/firebase/config";

const AuthenticationScreen = () => {
  const { login, register, resetPassword } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleSubmit = async () => {
    setLoading(true);
    setMessage(null);
    try {
      if (mode === "login") {
        await login(email.trim(), password);
      } else {
        await register({
          email: email.trim(),
          password,
          displayName: displayName.trim() || email.split("@")[0],
        });
      }
    } catch (error) {
      setMessage((error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    if (!email) {
      setMessage("Enter your email first");
      return;
    }
    try {
      await resetPassword(email.trim());
      setMessage("Password reset email sent");
    } catch (error) {
      setMessage((error as Error).message);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.authContainer}>
        <Text style={styles.appTitle}>Task Momentum</Text>
        <Text style={styles.subtitle}>
          Stay consistent with daily, weekly, and monthly wins.
        </Text>
        {mode === "register" ? (
          <TextInput
            placeholder="Name"
            placeholderTextColor="#777"
            style={styles.input}
            value={displayName}
            onChangeText={setDisplayName}
          />
        ) : null}
        <TextInput
          placeholder="Email"
          placeholderTextColor="#777"
          keyboardType="email-address"
          autoCapitalize="none"
          style={styles.input}
          value={email}
          onChangeText={setEmail}
        />
        <TextInput
          placeholder="Password"
          placeholderTextColor="#777"
          secureTextEntry
          style={styles.input}
          value={password}
          onChangeText={setPassword}
        />
        {message ? <Text style={styles.error}>{message}</Text> : null}
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={handleSubmit}
          disabled={loading}
        >
          <Text style={styles.primaryButtonLabel}>
            {loading ? "Please wait..." : mode === "login" ? "Log in" : "Sign up"}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setMode(mode === "login" ? "register" : "login")}>
          <Text style={styles.link}>
            {mode === "login"
              ? "Need an account? Create one"
              : "Already have an account? Log in"}
          </Text>
        </TouchableOpacity>
        {mode === "login" ? (
          <TouchableOpacity onPress={handleReset}>
            <Text style={styles.link}>Forgot password?</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </SafeAreaView>
  );
};

const DashboardScreen = () => {
  const { user, logout } = useAuth();
  const { tasks, loading, addTask, toggleTaskStatus, deleteTask } = useTasks();
  const stats = useProgressStats(tasks);
  const [filter, setFilter] = useState<"all" | TaskStatus>("all");
  const [modalVisible, setModalVisible] = useState(false);

  const filteredTasks =
    filter === "all"
      ? tasks
      : tasks.filter((task) => task.status === filter);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <View>
          <Text style={styles.welcome}>Welcome back,</Text>
          <Text style={styles.username}>
            {user?.displayName || user?.email}
          </Text>
        </View>
        <TouchableOpacity onPress={logout} style={styles.logoutButton}>
          <Text style={styles.logoutLabel}>Log out</Text>
        </TouchableOpacity>
      </View>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        <View style={styles.progressRow}>
          {stats.map((stat) => (
            <ProgressSummary stats={stat} key={stat.window} />
          ))}
        </View>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Your Tasks</Text>
          <View style={styles.filterRow}>
            {(["all", "pending", "completed"] as const).map((label) => (
              <TouchableOpacity
                key={label}
                onPress={() => setFilter(label)}
                style={[
                  styles.filterChip,
                  filter === label && styles.activeFilterChip,
                ]}
              >
                <Text
                  style={[
                    styles.filterLabel,
                    filter === label && styles.activeFilterLabel,
                  ]}
                >
                  {label === "all" ? "All" : label === "pending" ? "Open" : "Done"}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        {loading ? (
          <ActivityIndicator color="#5be49b" />
        ) : filteredTasks.length ? (
          filteredTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onToggle={(status) => toggleTaskStatus(task.id, status)}
              onDelete={() => deleteTask(task.id)}
            />
          ))
        ) : (
          <Text style={styles.emptyState}>No tasks yet. Let’s add one!</Text>
        )}
      </ScrollView>
      <TouchableOpacity
        style={styles.fab}
        onPress={() => setModalVisible(true)}
      >
        <Text style={styles.fabLabel}>＋</Text>
      </TouchableOpacity>
      <TaskModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSubmit={addTask}
      />
    </SafeAreaView>
  );
};

const ConfigErrorScreen = () => {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.authContainer}>
        <Text style={styles.appTitle}>Task Momentum</Text>
        <Text style={styles.error}>
          ⚠️ Firebase configuration missing
        </Text>
        <Text style={styles.subtitle}>
          Please configure your Firebase credentials:
        </Text>
        <Text style={styles.configSteps}>
          1. Create a Firebase project at console.firebase.google.com{'\n'}
          2. Enable Authentication (Email/Password){'\n'}
          3. Enable Cloud Firestore{'\n'}
          4. Get your web app config from Project Settings{'\n'}
          5. Update the .env file with your credentials{'\n'}
          6. Restart the Expo server
        </Text>
        <Text style={styles.subtitle}>
          See README.md for detailed instructions.
        </Text>
      </View>
    </SafeAreaView>
  );
};

export default function Index() {
  if (!isFirebaseConfigured()) {
    return <ConfigErrorScreen />;
  }

  const { user, loading } = useAuth();

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <ActivityIndicator size="large" color="#5be49b" />
      </SafeAreaView>
    );
  }

  return user ? <DashboardScreen /> : <AuthenticationScreen />;
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#050505",
    paddingHorizontal: 20,
  },
  authContainer: {
    flex: 1,
    justifyContent: "center",
    gap: 14,
  },
  appTitle: {
    color: "#fff",
    fontSize: 32,
    fontWeight: "700",
  },
  subtitle: {
    color: "#c7c7c7",
    marginBottom: 12,
  },
  input: {
    backgroundColor: "#111",
    borderRadius: 12,
    padding: 14,
    color: "#fff",
    borderWidth: 1,
    borderColor: "#1f1f1f",
  },
  primaryButton: {
    backgroundColor: "#5be49b",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 6,
  },
  primaryButtonLabel: {
    color: "#050505",
    fontWeight: "700",
    fontSize: 16,
  },
  link: {
    color: "#5be49b",
    textAlign: "center",
    marginTop: 4,
  },
  error: {
    color: "#ff6b6b",
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 12,
  },
  configSteps: {
    color: "#aaa",
    fontSize: 14,
    lineHeight: 22,
    marginTop: 12,
    marginBottom: 12,
  },
  header: {
    marginTop: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  welcome: {
    color: "#a2a2a2",
  },
  username: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "600",
  },
  logoutButton: {
    borderWidth: 1,
    borderColor: "#333",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  logoutLabel: {
    color: "#fff",
  },
  scroll: {
    marginTop: 20,
  },
  progressRow: {
    flexDirection: "row",
    gap: 12,
  },
  sectionHeader: {
    marginTop: 24,
    marginBottom: 12,
  },
  sectionTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 12,
  },
  filterRow: {
    flexDirection: "row",
    gap: 8,
  },
  filterChip: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#333",
  },
  activeFilterChip: {
    backgroundColor: "#5be49b",
    borderColor: "#5be49b",
  },
  filterLabel: {
    color: "#bbb",
    fontWeight: "600",
  },
  activeFilterLabel: {
    color: "#050505",
  },
  emptyState: {
    color: "#777",
    textAlign: "center",
    marginTop: 20,
  },
  fab: {
    position: "absolute",
    right: 24,
    bottom: 40,
    backgroundColor: "#5be49b",
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  fabLabel: {
    fontSize: 28,
    color: "#050505",
    lineHeight: 32,
  },
});
