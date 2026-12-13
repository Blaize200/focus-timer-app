//for imporing react and react native components
import React, { useState, useEffect, useRef } from "react";

//for importing react native components
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  StatusBar,
  Alert,
  TextInput,
  ScrollView,
  Animated,
  Vibration,
  Platform,
} from "react-native";

//for importing react native svg components to create a circular timer
import Svg, { Circle } from "react-native-svg";

//for importing async storage to store session history
import AsyncStorage from "@react-native-async-storage/async-storage";

//for importing uuid to generate unique ids for each session
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

//for importing uuid to generate unique ids for each session
const focusPresets = [25, 10, 5];

// Main App component 
export default function App() {
  //for animating the timer circle when the timer is running
  const circleProgress = useRef(new Animated.Value(1)).current;

  // Prevent the same timer from saving multiple completed sessions
  const completionHandled = useRef(false);

  //for creating a circular timer
  const radius = 88;
  const circumference = 2 * Math.PI * radius;

  const strokeDashoffset = circleProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [circumference, 0],
  });

  // State to manage custom duration inputs
  const [customHours, setCustomHours] = useState("");
  const [customMinutes, setCustomMinutes] = useState("");

  //comstant to reset the timer
  const resetTimer = () => {
    setIsRunning(false);
    setTimeLeft(initialDuration);
    setSessionStartTime(null);
    completionHandled.current = false;
  };

  // Function to clear session history
  const clearHistory = async () => {
    await AsyncStorage.removeItem("sessions");
    setSessions([]);
  };

  // Session tracking state
  const [sessionStartTime, setSessionStartTime] = useState(null);

  // Timer state
  const [initialDuration, setInitialDuration] = useState(25 * 60);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [selectedDuration, setSelectedDuration] = useState(25);
  const [isRunning, setIsRunning] = useState(false);

  // Timer history state
  const [sessions, setSessions] = useState([]);
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    const loadSessions = async () => {
      try {
        // Load saved sessions from AsyncStorage
        const savedSessions = await AsyncStorage.getItem("sessions");

        if (savedSessions !== null) {
          setSessions(JSON.parse(savedSessions));
        }
      } catch (error) {
        console.log("Error loading sessions:", error);
      } finally {
        setHistoryLoaded(true);
      }
    };

    loadSessions();
  }, []);

  // Function to save a new session to AsyncStorage
  const saveSession = async (newSession) => {
    try {
      const updatedSessions = [newSession, ...sessions];

      await AsyncStorage.setItem("sessions", JSON.stringify(updatedSessions));

      setSessions(updatedSessions);
    } catch (error) {
      console.log("Error saving session:", error);
    }
  };
  // Function to delete a specific session from AsyncStorage
  const deleteSession = async (sessionId) => {
  const confirmDelete = async () => {
    try {
      const updatedSessions = sessions.filter(
        (session) => session.id !== sessionId
      );

      await AsyncStorage.setItem(
        "sessions",
        JSON.stringify(updatedSessions)
      );

      setSessions(updatedSessions);
    } catch (error) {
      console.log("Error deleting session:", error);
    }
  };

  if (Platform.OS === 'web') {
    const confirmed = window.confirm(
      "Are you sure you want to delete this session?"
    );

    if (confirmed) {
      await confirmDelete();
    }
  } else {
    Alert.alert(
      "Delete Session",
      "Are you sure you want to delete this session?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: confirmDelete,
        },
      ]
    );
  }
};

// Function to play a sound when the session is completed
const playCompletionSound = () => {
  if (Platform.OS !== "web") return;

  try {
    const AudioContext =
      window.AudioContext || window.webkitAudioContext;

    if (!AudioContext) return;

    const audioContext = new AudioContext();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(
      880,
      audioContext.currentTime
    );

    gainNode.gain.setValueAtTime(
      0.3,
      audioContext.currentTime
    );

    oscillator.start();

    oscillator.stop(audioContext.currentTime + 0.6);

    oscillator.onended = () => {
      audioContext.close();
    };
  } catch (error) {
    console.log("Browser sound error:", error);
  }
};


  // Function to complete the current session and save it to AsyncStorage
  
const completeSession = async () => {
  // Stop duplicate completion attempts immediately
  if (completionHandled.current) return;

  completionHandled.current = true;

  // Android vibration and web sound notification for session completion
  if (Platform.OS === "web") {
  playCompletionSound();
} else {
  Vibration.vibrate([0, 600, 200, 600, 200, 600]);
}

  const newSession = {
    id: Date.now().toString(),
    plannedMinutes: selectedDuration,
    actualSeconds: initialDuration,
    status: "completed",
    date: new Date().toISOString(),
  };

  await saveSession(newSession);

  setIsRunning(false);
  setSessionStartTime(null);

  // Browser completion alert
  if (Platform.OS === "web") {
    window.alert("Focus session completed! Great work!");
  } else {
    Alert.alert("Session Completed", "Great work! Your focus session is complete.");
  }
};


  // Function to select a focus duration
  const selectDuration = (minutes) => {
    if (isRunning) return;

    const durationInSeconds = minutes * 60;

    setSelectedDuration(minutes);
    setInitialDuration(durationInSeconds);
    setTimeLeft(durationInSeconds);
    setSessionStartTime(null);
  };

  //for applying custom duration entered by the user
  // Function to apply custom duration in hours and minutes
  const applyCustomDuration = () => {
    const hours = customHours.trim() === "" ? 0 : Number(customHours);
    const minutes = customMinutes.trim() === "" ? 0 : Number(customMinutes);

    if (
      !Number.isInteger(hours) ||
      !Number.isInteger(minutes) ||
      hours < 0 ||
      hours > 24 ||
      minutes < 0 ||
      minutes > 59 ||
      (hours === 0 && minutes === 0) ||
      (hours === 24 && minutes > 0)
    ) {
      Alert.alert(
        "Invalid Duration",
        "Enter a duration between 1 minute and 24 hours.",
      );
      return;
    }

    const totalMinutes = hours * 60 + minutes;

    selectDuration(totalMinutes);

    setCustomHours("");
    setCustomMinutes("");
  };
  // Function to start the focus session
  const startSession = () => {
    if (timeLeft === 0) {
      setTimeLeft(initialDuration);
    }

    if (sessionStartTime === null) {
      setSessionStartTime(Date.now());
    }

    setIsRunning(true);
  };

  // Countdown logic
  
  // Countdown logic
  useEffect(() => {
    if (!isRunning) return;

    const timer = setInterval(() => {
      setTimeLeft((previousTime) => {
        if (previousTime <= 0) {
          return 0;
        }

        return previousTime - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isRunning]);

  // Detect when the timer reaches zero
  useEffect(() => {
    if (isRunning && timeLeft === 0 && !completionHandled.current) {
      completeSession();
    }
  }, [isRunning, timeLeft]);


  //for animating the timer circle when the timer is running
  useEffect(() => {
    const progress = initialDuration > 0 ? timeLeft / initialDuration : 0;

    Animated.timing(circleProgress, {
      toValue: progress,
      duration: 1000,
      useNativeDriver: false,
    }).start();
  }, [timeLeft, initialDuration]);

  // Function to clear all session history from AsyncStorage
  
const clearAllHistory = async () => {
  const confirmClear = async () => {
    try {
      await AsyncStorage.removeItem("sessions");
      setSessions([]);
    } catch (error) {
      console.log("Error clearing history:", error);
    }
  };

  if (Platform.OS === 'web') {
    const confirmed = window.confirm(
      "Are you sure you want to delete all your saved sessions?"
    );

    if (confirmed) {
      await confirmClear();
    }
  } else {
    Alert.alert(
      "Clear All History",
      "Are you sure you want to delete all your saved sessions?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete All",
          style: "destructive",
          onPress: confirmClear,
        },
      ]
    );
  }
};


  // Convert seconds into minutes and seconds
  // Convert seconds into hours, minutes and seconds
  const hours = Math.floor(timeLeft / 3600);

  const minutes = Math.floor((timeLeft % 3600) / 60);

  const seconds = timeLeft % 60;

  // Format timer as HH:MM:SS
  const formattedTime = `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

  // Function to display duration in hours and minutes
  const formatDuration = (totalMinutes) => {
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    const parts = [];

    if (hours > 0) {
      parts.push(`${hours} ${hours === 1 ? "hour" : "hours"}`);
    }

    if (minutes > 0) {
      parts.push(`${minutes} ${minutes === 1 ? "minute" : "minutes"}`);
    }

    return parts.length > 0 ? parts.join(" ") : "0 minutes";
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {showHistory ? (
        <>
          <Text style={styles.heading}>SESSION HISTORY</Text>

          <Pressable
            onPress={() => setShowHistory(false)}
            style={styles.historyButton}
          >
            <Text style={styles.historyText}>BACK TO TIMER</Text>
          </Pressable>

          {sessions.length === 0 ? (
            <Text style={styles.historyText}>No sessions completed yet.</Text>
          ) : (
            <>
              {sessions.map((session) => (
                <View key={session.id} style={styles.sessionCard}>
                  <Text style={styles.historyText}>
                    Status: {session.status}
                  </Text>

                  <Text style={styles.historyText}>
                    Planned: {formatDuration(session.plannedMinutes)}
                  </Text>

                  <Text style={styles.historyText}>
                    Focused:{" "}
                    {formatDuration(Math.floor(session.actualSeconds / 60))}
                  </Text>
                  <Pressable
                    style={styles.deleteButton}
                    onPress={() => deleteSession(session.id)}
                  >
                    <Text style={styles.deleteText}>DELETE SESSION</Text>
                  </Pressable>
                </View>
              ))}

              <Pressable
                style={styles.deleteAllButton}
                onPress={clearAllHistory}
              >
                <Text style={styles.deleteText}>CLEAR ALL HISTORY</Text>
              </Pressable>
            </>
          )}
        </>
      ) : (
        <>
          <StatusBar barStyle="light-content" />

          <Text style={styles.heading}>FOCUS TIMER</Text>

          <Text style={styles.subtitle}>Stay focused. Achieve more.</Text>

          <View style={styles.durationContainer}>
            {focusPresets.map((minutes) => (
              <Pressable
                key={minutes}
                style={[
                  styles.durationButton,
                  selectedDuration === minutes && styles.selectedDurationButton,
                ]}
                onPress={() => selectDuration(minutes)}
              >
                <Text style={styles.durationText}>{minutes} MIN</Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.customDurationContainer}>
            <Text style={styles.customDurationLabel}>OR SET YOUR OWN TIME</Text>

            <View style={styles.customInputRow}>
              <View style={styles.customInputGroup}>
                <Text style={styles.customInputLabel}>HOURS</Text>

                <TextInput
                  style={styles.customDurationInput}
                  placeholder="00"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="number-pad"
                  value={customHours}
                  onChangeText={setCustomHours}
                  maxLength={2}
                />
              </View>

              <Text style={styles.timeSeparator}>:</Text>

              <View style={styles.customInputGroup}>
                <Text style={styles.customInputLabel}>MINUTES</Text>

                <TextInput
                  style={styles.customDurationInput}
                  placeholder="00"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="number-pad"
                  value={customMinutes}
                  onChangeText={setCustomMinutes}
                  maxLength={2}
                />
              </View>
            </View>

            <Pressable
              style={styles.customDurationButton}
              onPress={applyCustomDuration}
            >
              <Text style={styles.buttonText}>SET DURATION</Text>
            </Pressable>
          </View>

          <View style={styles.timerCircle}>
            <Svg width={190} height={190} style={{ position: "absolute" }}>
              {/* Background ring */}
              <Circle
                cx={95}
                cy={95}
                r={radius}
                stroke="#334155"
                strokeWidth={6}
                fill="none"
              />

              {/* Animated blue progress ring */}
              <AnimatedCircle
                cx={95}
                cy={95}
                r={radius}
                stroke="#3B82F6"
                strokeWidth={6}
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                rotation="-90"
                origin="95, 95"
              />
            </Svg>

            <Text style={styles.timer}>{formattedTime}</Text>

            <Text style={styles.timerLabel}>
              {timeLeft === 0
                ? "Session completed"
                : isRunning
                  ? "Stay focused"
                  : "Ready to focus"}
            </Text>
          </View>

          <View style={styles.actionRow}>
            <Pressable style={styles.resetIconButton} onPress={resetTimer}>
              <Text style={styles.resetIconText}>↻</Text>
            </Pressable>

            <Pressable
              style={[
                styles.startButton,
                isRunning && styles.pauseButton,
                timeLeft === 0 && styles.disabledButton,
              ]}
              onPress={() => {
                if (isRunning) {
                  setIsRunning(false);
                } else {
                  startSession();
                }
              }}
              disabled={timeLeft === 0}
            >
              <Text style={styles.buttonText}>
                {isRunning ? "PAUSE" : "START FOCUS"}
              </Text>
            </Pressable>
          </View>

          <Pressable
            style={styles.historyButton}
            onPress={() => setShowHistory(true)}
          >
            <Text style={styles.historyText}>VIEW HISTORY</Text>
          </Pressable>
        </>
      )}
    </ScrollView>
  );
}

// Application styling
const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#101827",
    alignItems: "center",
    justifyContent: "flex-start",
    padding: 24,
    paddingTop: 35,
  },

  actionRow: {
    alignSelf: "stretch",
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 5,
  },

  resetIconButton: {
    width: 55,
    height: 58,
    flexShrink: 0,
    borderRadius: 15,
    backgroundColor: "#172338",
    borderWidth: 1,
    borderColor: "#334155",
    alignItems: "center",
    justifyContent: "center",
  },

  startButton: {
    flex: 1,
    minWidth: 0,
    height: 58,
    backgroundColor: "#2563EB",
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },

  heading: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "bold",
    letterSpacing: 3,
  },

  subtitle: {
    color: "#94A3B8",
    fontSize: 15,
    marginTop: 10,
  },

  timerCircle: {
    width: 190,
    height: 190,
    borderRadius: 95,
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 25,
  },

  timer: {
    color: "#FFFFFF",
    fontSize: 32,
    fontWeight: "bold",
  },

  timerLabel: {
    color: "#94A3B8",
    fontSize: 14,
    marginTop: 8,
  },

  pauseButton: {
    backgroundColor: "#26364F",
    borderWidth: 1,
    borderColor: "#475569",
    elevation: 0,
  },

  disabledButton: {
    opacity: 0.45,
  },

  resetButton: {
    width: "100%",
    padding: 18,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#475569",
    backgroundColor: "#172338",
    alignItems: "center",
    marginTop: 15,
  },

  buttonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 16,
  },

  historyButton: {
    width: "100%",
    padding: 18,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#475569",
    alignItems: "center",
    marginTop: 15,
  },

  historyText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },

  durationContainer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 12,
    marginVertical: 15,
  },

  durationButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: "#3B82F6",
    borderRadius: 12,
  },

  selectedDurationButton: {
    backgroundColor: "#3B82F6",
  },

  durationText: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },
  sessionCard: {
    width: "100%",
    padding: 20,
    borderRadius: 18,
    backgroundColor: "#172338",
    borderWidth: 1,
    borderColor: "#334155",
    alignItems: "stretch",
    marginTop: 16,
  },
  sessionInfo: {
    alignItems: "flex-start",
    width: "100%",
  },

  sessionDate: {
    color: "#94A3B8",
    fontSize: 12,
    marginTop: 10,
  },

  deleteButton: {
    marginTop: 16,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 10,
    backgroundColor: "#26364F",
    borderWidth: 1,
    borderColor: "#475569",
    alignItems: "center",
    alignSelf: "center",
    width: "75%",
  },

  deleteAllButton: {
    marginTop: 20,
    marginBottom: 25,
    paddingVertical: 15,
    paddingHorizontal: 25,
    borderRadius: 12,
    backgroundColor: "#1E3A5F",
    borderWidth: 1,
    borderColor: "#3B82F6",
    alignItems: "center",
  },

  deleteText: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },

  customDurationContainer: {
    width: "100%",
    alignItems: "center",
    marginBottom: 10,
  },

  customDurationLabel: {
    color: "#9CA3AF",
    fontSize: 12,
    fontWeight: "bold",
    marginBottom: 10,
  },

  customDurationInput: {
    width: "100%",
    backgroundColor: "#1E293B",
    color: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#3B82F6",
    borderRadius: 10,
    padding: 14,
    textAlign: "center",
    fontSize: 16,
    marginBottom: 12,
  },

  customDurationButton: {
    backgroundColor: "#2563EB",
    padding: 14,
    borderRadius: 10,
    width: "100%",
    alignItems: "center",
  },

  customInputRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    gap: 15,
    marginBottom: 15,
  },

  customInputGroup: {
    flex: 1,
    alignItems: "center",
  },

  customInputLabel: {
    color: "#9CA3AF",
    fontSize: 12,
    fontWeight: "bold",
    marginBottom: 8,
  },

  timeSeparator: {
    color: "#FFFFFF",
    fontSize: 25,
    fontWeight: "bold",
    marginTop: 20,
  },
});
