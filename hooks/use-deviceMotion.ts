import { useEffect, useRef, useState } from "react";
import { DeviceMotion } from "expo-sensors";

const UPDATE_INTERVAL_MS = 100;
const SUDDEN_ACCELERATION_DELTA = 3.5;
const HARSH_BRAKING_DELTA = -4.0;
const SHARP_TURN_RATE = 45;
const ZIGZAG_CHECK_THRESHOLD = 2.0;
const SPEED_CHANGE_DELTA = 2.3;
const EVENT_WINDOW_MS = 10_000;

export function useRashDriveDetection() {
  const [available, setAvailable] = useState<boolean | null>(null);
  const [currentAcceleration, setCurrentAcceleration] = useState(0);
  const [currentTurnRate, setCurrentTurnRate] = useState(0);
  const [suddenAcceleration, setSuddenAcceleration] = useState(0);
  const [harshBraking, setHarshBraking] = useState(0);
  const [sharpTurns, setSharpTurns] = useState(0);
  const [zigZag, setZigZag] = useState(0);
  const [speedChanges, setSpeedChanges] = useState(0);
  const [riskLabel, setRiskLabel] = useState("Ready to monitor");
  const [riskColor, setRiskColor] = useState("#2EC27A");
  const [riskScore, setRiskScore] = useState(0);
  const [lastEvent, setLastEvent] = useState("Waiting for motion data...");

  const previousSample = useRef<{ total: number; x: number; time: number } | null>(null);
  const lastLateralSign = useRef(0);
  const suddenHistory = useRef<number[]>([]);
  const brakingHistory = useRef<number[]>([]);
  const turnHistory = useRef<number[]>([]);
  const zigzagHistory = useRef<number[]>([]);
  const speedHistory = useRef<number[]>([]);

  const prune = (history: number[]) => {
    const now = Date.now();
    return history.filter((timestamp) => now - timestamp < EVENT_WINDOW_MS);
  };

  const reset = () => {
    suddenHistory.current = [];
    brakingHistory.current = [];
    turnHistory.current = [];
    zigzagHistory.current = [];
    speedHistory.current = [];
    setCurrentAcceleration(0);
    setCurrentTurnRate(0);
    setSuddenAcceleration(0);
    setHarshBraking(0);
    setSharpTurns(0);
    setZigZag(0);
    setSpeedChanges(0);
    setRiskLabel("Ready to monitor");
    setRiskColor("#2EC27A");
    setRiskScore(0);
    setLastEvent("Reset and ready to detect.");
    previousSample.current = null;
    lastLateralSign.current = 0;
  };

  useEffect(() => {
    let subscription: { remove: () => void } | undefined;

    void (async () => {
      const isAvailable = await DeviceMotion.isAvailableAsync();
      setAvailable(isAvailable);
      if (!isAvailable) return;

      await DeviceMotion.requestPermissionsAsync();
      DeviceMotion.setUpdateInterval(UPDATE_INTERVAL_MS);

      subscription = DeviceMotion.addListener((motion) => {
        const acceleration = motion.acceleration;
        const rotationRate = motion.rotationRate;
        if (!acceleration) return;

        const x = acceleration.x ?? 0;
        const y = acceleration.y ?? 0;
        const z = acceleration.z ?? 0;
        const totalAcceleration = Math.hypot(x, y, z);
        const now = Date.now();

        setCurrentAcceleration(totalAcceleration);
        setCurrentTurnRate(Math.abs(rotationRate?.gamma ?? 0));

        const previous = previousSample.current;
        if (previous) {
          const delta = totalAcceleration - previous.total;

          if (delta > SUDDEN_ACCELERATION_DELTA) {
            suddenHistory.current = prune([...suddenHistory.current, now]);
            setSuddenAcceleration(suddenHistory.current.length);
            setLastEvent("Sudden acceleration detected.");
          }

          if (delta < HARSH_BRAKING_DELTA) {
            brakingHistory.current = prune([...brakingHistory.current, now]);
            setHarshBraking(brakingHistory.current.length);
            setLastEvent("Harsh braking detected.");
          }

          if (Math.abs(rotationRate?.gamma ?? 0) > SHARP_TURN_RATE) {
            turnHistory.current = prune([...turnHistory.current, now]);
            setSharpTurns(turnHistory.current.length);
            setLastEvent("Sharp turn detected.");
          }

          const lateralSign = Math.sign(x);
          if (
            Math.abs(x) > ZIGZAG_CHECK_THRESHOLD &&
            lateralSign !== 0 &&
            lastLateralSign.current !== 0 &&
            lateralSign !== lastLateralSign.current
          ) {
            zigzagHistory.current = prune([...zigzagHistory.current, now]);
            setZigZag(zigzagHistory.current.length);
            setLastEvent("Zig-zag driving pattern detected.");
          }
          lastLateralSign.current = lateralSign;

          if (Math.abs(delta) > SPEED_CHANGE_DELTA) {
            speedHistory.current = prune([...speedHistory.current, now]);
            setSpeedChanges(speedHistory.current.length);
            setLastEvent("Frequent speed change detected.");
          }

          suddenHistory.current = prune(suddenHistory.current);
          brakingHistory.current = prune(brakingHistory.current);
          turnHistory.current = prune(turnHistory.current);
          zigzagHistory.current = prune(zigzagHistory.current);
          speedHistory.current = prune(speedHistory.current);

          const score = Math.min(
            100,
            suddenHistory.current.length * 18 +
              brakingHistory.current.length * 18 +
              turnHistory.current.length * 14 +
              zigzagHistory.current.length * 18 +
              speedHistory.current.length * 12,
          );
          setRiskScore(score);

          if (score >= 65) {
            setRiskLabel("High Risk");
            setRiskColor("#F34F4F");
          } else if (score >= 30) {
            setRiskLabel("Moderate Risk");
            setRiskColor("#F5A623");
          } else {
            setRiskLabel("Safe Drive");
            setRiskColor("#2EC27A");
          }
        }

        previousSample.current = { total: totalAcceleration, x, time: now };
      });
    })();

    return () => subscription?.remove();
  }, []);

  return {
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
  };
}
