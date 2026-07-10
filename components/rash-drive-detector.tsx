import { useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRashDriveDetection } from "@/hooks/use-deviceMotion";

export default function RashDriveDetector() {
  const insets = useSafeAreaInsets();
  const {
    available,
    currentAcceleration,
    currentTurnRate,
    suddenAcceleration,
    harshBraking,
    sharpTurns,
    zigZag,
    speedChanges,
    riskLabel,
    riskColor,
    riskScore,
    lastEvent,
    reset,
  } = useRashDriveDetection();

  const statusText = useMemo(() => {
    if (available === null) return "Checking sensor access...";
    if (!available) return "Device motion is not available on this device.";
    if (riskScore >= 65) return "Drive carefully and avoid sudden moves.";
    if (riskScore >= 30) return "Maintain a steady speed and smooth turns.";
    return "Good job — the drive is stable.";
  }, [available, riskScore]);

  return (
    <View style={[styles.container, { paddingTop: insets.top + 16 }]}> 
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Safe Drive</Text>
          <Text style={styles.subtitle}>Rash driving detection and coaching.</Text>
        </View>
        <View style={[styles.badge, { backgroundColor: riskColor }]}> 
          <MaterialCommunityIcons name="steering" size={22} color="#fff" />
          <Text style={styles.badgeText}>{riskLabel}</Text>
        </View>
      </View>

      <View style={styles.card}> 
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Live safety score</Text>
          <Text style={styles.cardValue}>{riskScore}</Text>
        </View>
        <Text style={styles.cardSubtitle}>{statusText}</Text>

        <View style={styles.sensorRow}>
          <View style={styles.sensorTile}>
            <Text style={styles.sensorLabel}>Accel</Text>
            <Text style={styles.sensorValue}>{currentAcceleration.toFixed(1)} m/s²</Text>
          </View>
          <View style={styles.sensorTile}>
            <Text style={styles.sensorLabel}>Turn rate</Text>
            <Text style={styles.sensorValue}>{currentTurnRate.toFixed(1)} °/s</Text>
          </View>
        </View>
      </View>

      <View style={styles.grid}> 
        <View style={styles.metricCard}>
          <Text style={styles.metricTitle}>Sudden acceleration</Text>
          <Text style={styles.metricValue}>{suddenAcceleration}</Text>
          <Text style={styles.metricHint}>Fast throttle changes</Text>
        </View>
        <View style={styles.metricCard}>
          <Text style={styles.metricTitle}>Harsh braking</Text>
          <Text style={styles.metricValue}>{harshBraking}</Text>
          <Text style={styles.metricHint}>Rapid deceleration</Text>
        </View>
        <View style={styles.metricCard}>
          <Text style={styles.metricTitle}>Sharp turns</Text>
          <Text style={styles.metricValue}>{sharpTurns}</Text>
          <Text style={styles.metricHint}>High steering force</Text>
        </View>
        <View style={styles.metricCard}>
          <Text style={styles.metricTitle}>Zig-zag</Text>
          <Text style={styles.metricValue}>{zigZag}</Text>
          <Text style={styles.metricHint}>Lateral swerving</Text>
        </View>
        <View style={styles.metricCard}>
          <Text style={styles.metricTitle}>Speed changes</Text>
          <Text style={styles.metricValue}>{speedChanges}</Text>
          <Text style={styles.metricHint}>Frequent pace shifts</Text>
        </View>
      </View>

      <View style={styles.footer}> 
        <Text style={styles.sectionTitle}>How it works</Text>
        <Text style={styles.sectionText}>
          This app monitors acceleration and rotation motion in real time to detect sudden acceleration, harsh braking, sharp turns, zig-zag driving, and rapid speed changes.
        </Text>
        <Text style={styles.lastEvent}>Last event: {lastEvent}</Text>
      </View>

      <Pressable style={styles.resetButton} onPress={reset}>
        <Text style={styles.resetButtonText}>Reset data</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0B132A",
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 18,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 32,
    fontWeight: "800",
  },
  subtitle: {
    color: "#B8C1EC",
    fontSize: 15,
    marginTop: 6,
    maxWidth: 260,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 16,
    gap: 8,
  },
  badgeText: {
    color: "#FFFFFF",
    fontWeight: "700",
    marginLeft: 6,
  },
  card: {
    backgroundColor: "rgba(255,255,255,0.05)",
    borderColor: "rgba(255,255,255,0.12)",
    borderWidth: 1,
    borderRadius: 24,
    padding: 20,
    marginBottom: 18,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  cardTitle: {
    color: "#E6EFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  cardValue: {
    color: "#FFFFFF",
    fontSize: 36,
    fontWeight: "800",
  },
  cardSubtitle: {
    color: "#BEC9FF",
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  sensorRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  sensorTile: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderRadius: 18,
    paddingVertical: 18,
    paddingHorizontal: 16,
  },
  sensorLabel: {
    color: "#A8B4F3",
    fontSize: 13,
    marginBottom: 8,
  },
  sensorValue: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 12,
  },
  metricCard: {
    width: "48%",
    backgroundColor: "rgba(255,255,255,0.05)",
    borderRadius: 22,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  metricTitle: {
    color: "#B8C1EC",
    fontSize: 13,
    marginBottom: 10,
  },
  metricValue: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "800",
  },
  metricHint: {
    color: "#8F9AE4",
    fontSize: 12,
    marginTop: 8,
  },
  footer: {
    marginTop: 4,
    paddingVertical: 20,
    paddingHorizontal: 18,
    backgroundColor: "rgba(255,255,255,0.03)",
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  sectionTitle: {
    color: "#E6EFFF",
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 8,
  },
  sectionText: {
    color: "#BCC7FF",
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  lastEvent: {
    color: "#9FB7FF",
    fontSize: 13,
  },
  resetButton: {
    marginTop: 16,
    alignSelf: "center",
    backgroundColor: "#3B62FF",
    borderRadius: 20,
    paddingVertical: 14,
    paddingHorizontal: 30,
  },
  resetButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 15,
  },
});
