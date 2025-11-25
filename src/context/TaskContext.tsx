import {
  PropsWithChildren,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  Timestamp,
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "./AuthContext";

export type TaskStatus = "pending" | "completed";

export type Task = {
  id: string;
  title: string;
  description?: string;
  dueDate?: string;
  status: TaskStatus;
  createdAt: Date;
  completedAt?: Date;
};

type TaskContextValue = {
  tasks: Task[];
  loading: boolean;
  addTask: (payload: {
    title: string;
    description?: string;
    dueDate?: string;
  }) => Promise<void>;
  toggleTaskStatus: (taskId: string, nextStatus: TaskStatus) => Promise<void>;
  deleteTask: (taskId: string) => Promise<void>;
};

const TaskContext = createContext<TaskContextValue | undefined>(undefined);

const parseFirestoreDate = (value?: Timestamp) =>
  value ? value.toDate() : undefined;

export const TaskProvider = ({ children }: PropsWithChildren) => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) {
      setTasks([]);
      return;
    }

    setLoading(true);
    const taskCollection = collection(db, "users", user.uid, "tasks");
    const q = query(taskCollection, orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const nextTasks: Task[] = snapshot.docs.map((document) => {
        const data = document.data();
        return {
          id: document.id,
          title: data.title,
          description: data.description,
          dueDate: data.dueDate,
          status: data.status,
          createdAt: parseFirestoreDate(data.createdAt) ?? new Date(),
          completedAt: parseFirestoreDate(data.completedAt),
        };
      });
      setTasks(nextTasks);
      setLoading(false);
    });

    return unsubscribe;
  }, [user]);

  const addTask: TaskContextValue["addTask"] = async (payload) => {
    if (!user) return;

    const collectionRef = collection(db, "users", user.uid, "tasks");
    await addDoc(collectionRef, {
      ...payload,
      status: "pending" satisfies TaskStatus,
      createdAt: serverTimestamp(),
    });
  };

  const toggleTaskStatus: TaskContextValue["toggleTaskStatus"] = async (
    taskId,
    nextStatus,
  ) => {
    if (!user) return;
    const docRef = doc(db, "users", user.uid, "tasks", taskId);
    await updateDoc(docRef, {
      status: nextStatus,
      completedAt: nextStatus === "completed" ? serverTimestamp() : null,
    });
  };

  const deleteTask: TaskContextValue["deleteTask"] = async (taskId) => {
    if (!user) return;
    const docRef = doc(db, "users", user.uid, "tasks", taskId);
    await deleteDoc(docRef);
  };

  const value = useMemo(
    () => ({
      tasks,
      loading,
      addTask,
      toggleTaskStatus,
      deleteTask,
    }),
    [tasks, loading],
  );

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
};

export const useTasks = () => {
  const ctx = useContext(TaskContext);
  if (!ctx) {
    throw new Error("useTasks must be used within TaskProvider");
  }
  return ctx;
};

