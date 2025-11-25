import { StyleSheet, Text, View } from "react-native";
import { ProgressStat } from "../src/hooks/useProgressStats";

type Props = {
  stats: ProgressStat;
};

const windowLabel: Record<ProgressStat["window"], string> = {
  daily: "Today",
  weekly: "This Week",
  monthly: "This Month",
};

export const ProgressSummary = ({ stats }: Props) => {
  return (
    <View style={styles.card}>
      <Text style={styles.window}>{windowLabel[stats.window]}</Text>
      <Text style={styles.metric}>
        {stats.completed}/{stats.total} completed
      </Text>
      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressFill,
            { width: `${stats.completionRate}%` },
          ]}
        />
      </View>
      <Text style={styles.subtle}>{stats.completionRate}% completion</Text>
      {stats.streak > 0 ? (
        <Text style={styles.streak}>🔥 {stats.streak} day streak</Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: "#111111",
    borderRadius: 18,
    padding: 16,
    gap: 8,
  },
  window: {
    color: "#a0a0a0",
    fontSize: 14,
  },
  metric: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
  progressTrack: {
    height: 6,
    backgroundColor: "#2b2b2b",
    borderRadius: 999,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#5be49b",
  },
  subtle: {
    color: "#a0a0a0",
    fontSize: 12,
  },
  streak: {
    color: "#ffb347",
    fontWeight: "600",
  },
});

