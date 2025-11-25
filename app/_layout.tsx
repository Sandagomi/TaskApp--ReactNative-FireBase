import { Stack } from "expo-router";
import { AuthProvider } from "../src/context/AuthContext";
import { TaskProvider } from "../src/context/TaskContext";

export default function RootLayout() {
  return (
    <AuthProvider>
      <TaskProvider>
        <Stack screenOptions={{ headerShown: false }} />
      </TaskProvider>
    </AuthProvider>
  );
}
