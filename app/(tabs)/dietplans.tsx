import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Dimensions,
  Animated,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Location from "expo-location";
import { Calendar } from "react-native-calendars";
import * as Notifications from "expo-notifications";
import { BarChart } from "react-native-chart-kit";
import { CameraView, useCameraPermissions } from "expo-camera";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Utensils,
  Droplets,
  Activity,
  TrendingDown,
  Camera,
  Cloud,
  ChevronRight,
  Sparkles,
  Calendar as CalendarIcon,
  Heart,
  Flame,
  Sun,
  Moon,
  Wind,
  X,
} from "lucide-react-native";
import Svg, { Circle, Line } from "react-native-svg";

const screenWidth = Dimensions.get("window").width;

const MandalaSvg = () => (
  <Svg width="200" height="200" viewBox="0 0 100 100" style={styles.mandala}>
    <Circle cx="50" cy="50" r="45" fill="none" stroke="white" strokeWidth="0.5" opacity="0.3" />
    <Circle cx="50" cy="50" r="35" fill="none" stroke="white" strokeWidth="0.5" opacity="0.3" />
    <Circle cx="50" cy="50" r="25" fill="none" stroke="white" strokeWidth="0.5" opacity="0.3" />
    <Circle cx="50" cy="50" r="15" fill="none" stroke="white" strokeWidth="0.5" opacity="0.3" />
    {[...Array(12)].map((_, i) => {
      const angle = (i * Math.PI) / 6;
      return (
        <Line
          key={i}
          x1="50"
          y1="50"
          x2={50 + 45 * Math.cos(angle)}
          y2={50 + 45 * Math.sin(angle)}
          stroke="white"
          strokeWidth="0.5"
          opacity="0.3"
        />
      );
    })}
  </Svg>
);

// --- Helpers ---
function getWeatherType(weatherText: string) {
  const match = weatherText.match(/[-+]?\d+/);
  const temp = match ? parseInt(match[0], 10) : 25;
  if (temp < 18) return "Cold";
  if (temp > 30) return "Hot";
  return "Mild";
}

function getBaseMealOptions(dosha: string, weatherType: string) {
  const meals: any = {
    Breakfast: ["Warm porridge", "Herbal tea", "Ghee on toast", "Oats with milk", "Smoothie bowl"],
    Lunch: ["Steamed veggies", "Rice + dal", "Cucumber salad", "Lentil soup", "Quinoa salad"],
    Snack: ["Fruits", "Nuts", "Spiced herbal tea", "Yogurt", "Energy bars"],
    Dinner: ["Soup", "Light khichdi", "Warm milk", "Steamed veggies", "Grilled vegetables"],
  };
  if (dosha === "Vata") {
    meals.Breakfast.push("Warm oats");
    meals.Dinner.push("Ghee rice");
  }
  if (dosha === "Pitta") {
    meals.Lunch.push("Cooling cucumber salad");
    meals.Snack.push("Coconut water");
  }
  if (dosha === "Kapha") {
    meals.Snack.push("Spiced tea");
    meals.Dinner.push("Light soup");
  }
  if (weatherType === "Cold") meals.Dinner.push("Hot soup");
  if (weatherType === "Hot") meals.Lunch.push("Buttermilk");
  return meals;
}

function getRotatedMeals(mealOptions: any, date: string) {
  const dayIndex = new Date(date).getDate();
  const rotated: any = {};
  Object.keys(mealOptions).forEach((meal) => {
    const options = mealOptions[meal];
    const index = dayIndex % options.length;
    rotated[meal] = [options[index], options[(index + 1) % options.length]];
  });
  return rotated;
}

function adjustMealForFeedback(mealPlan: any, feedback: any) {
  const updatedPlan = { ...mealPlan };
  if (feedback?.digestive) updatedPlan.Dinner.push("Herbal tea for digestion");
  if (feedback?.craving) updatedPlan.Snack.push("Healthy alternative: nuts/fruits");
  if (feedback?.energyLow) updatedPlan.Snack.push("Protein shake or boiled eggs");
  return updatedPlan;
}

function getLifestyleTips(dosha: string, weatherType: string) {
  const tips: string[] = [];
  if (dosha === "Vata") tips.push("Gentle yoga and warm herbal tea");
  if (dosha === "Pitta") tips.push("Cooling pranayama, avoid hot foods");
  if (dosha === "Kapha") tips.push("Light cardio to boost energy");
  if (weatherType === "Cold") tips.push("Wear warm clothes, drink hot beverages");
  if (weatherType === "Hot") tips.push("Stay hydrated, avoid heavy meals");
  return tips;
}

function getSuggestions(type: string, dosha: string) {
  const suggestions: string[] = [];
  if (type === "craving") {
    if (dosha === "Vata") suggestions.push("Warm porridge, dates, herbal tea");
    if (dosha === "Pitta") suggestions.push("Cucumber slices, coconut water, yogurt");
    if (dosha === "Kapha") suggestions.push("Spiced tea, roasted nuts, fresh fruit");
  }
  if (type === "digestive") suggestions.push("Herbal tea, warm water, light soup");
  if (type === "energyLow") suggestions.push("Protein shake, nuts, boiled eggs, smoothie");
  return suggestions;
}

async function scheduleBedtimeReminder(hour: number = 22) {
  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== "granted") return;
  await Notifications.scheduleNotificationAsync({
    content: { title: "Time to Sleep", body: "Ensure 7–8 hours of rest tonight!" },
    trigger: { hour, minute: 0, repeats: true },
  });
}

function getWeeklySummary(feedbackLogs: any, weekStartDate: string) {
  const summary = { cravings: 0, digestive: 0, energyLow: 0, menstrual: 0 };
  for (let i = 0; i < 7; i++) {
    const d = new Date(weekStartDate);
    d.setDate(d.getDate() + i);
    const dateStr = d.toISOString().split("T")[0];
    const log = feedbackLogs[dateStr];
    if (!log) continue;
    if (log.craving) summary.cravings++;
    if (log.digestive) summary.digestive++;
    if (log.energyLow) summary.energyLow++;
    if (log.menstrual) summary.menstrual++;
  }
  return summary;
}

const getMealIcon = (mealName: string) => {
  switch (mealName) {
    case 'Breakfast': return Sun;
    case 'Lunch': return Flame;
    case 'Snack': return Heart;
    case 'Dinner': return Moon;
    default: return Utensils;
  }
};

const getMealColor = (mealName: string) => {
  switch (mealName) {
    case 'Breakfast': return '#d4722b';
    case 'Lunch': return '#6b8e23';
    case 'Snack': return '#9d7548';
    case 'Dinner': return '#8b5a3c';
    default: return '#6c412f';
  }
};

// --- Main Component ---
const DietPlanScreen = () => {
  const [user, setUser] = useState<any>(null);
  const [weatherText, setWeatherText] = useState("Loading...");
  const [mealPlan, setMealPlan] = useState<any>({});
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [feedbackDates, setFeedbackDates] = useState<any>({});
  const [feedbackLogs, setFeedbackLogs] = useState<any>({});
  const [modalVisible, setModalVisible] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [suggestionType, setSuggestionType] = useState("");
  const [cameraModalVisible, setCameraModalVisible] = useState(false);
  const cameraRef = useRef<CameraView>(null);
  const [weekStartDate, setWeekStartDate] = useState(new Date().toISOString().split("T")[0]);
  const [showMenstrualPhase, setShowMenstrualPhase] = useState(false);
  const [calendarVisible, setCalendarVisible] = useState(false);

  useEffect(() => {
    (async () => {
      const storedUser = await AsyncStorage.getItem("currentUser");
      if (storedUser) setUser(JSON.parse(storedUser));
    })();
  }, []);

  useEffect(() => {
    (async () => {
      const logs = JSON.parse((await AsyncStorage.getItem("feedbackLogs")) || "{}");
      setFeedbackLogs(logs);
      const marks: any = {};
      Object.keys(logs).forEach(
        (date) => (marks[date] = { marked: true, dotColor: "#6b8e23" })
      );
      setFeedbackDates(marks);
    })();
  }, []);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setWeatherText("Permission denied");
        return;
      }
      const loc = await Location.getCurrentPositionAsync({});
      try {
        const res = await fetch(
          `https://wttr.in/${loc.coords.latitude},${loc.coords.longitude}?format=%C+%t`
        );
        const data = await res.text();
        setWeatherText(data);
      } catch {
        setWeatherText("Weather fetch failed");
      }
    })();
  }, []);

  useEffect(() => {
    if (!user) return;
    const weatherType = getWeatherType(weatherText);
    const baseOptions = getBaseMealOptions(user.dosha || "Vata", weatherType);
    const rotated = getRotatedMeals(baseOptions, selectedDate);
    const adjusted = adjustMealForFeedback(rotated, feedbackLogs[selectedDate]);
    setMealPlan(adjusted);
  }, [user, weatherText, selectedDate, feedbackLogs]);

  useEffect(() => {
    scheduleBedtimeReminder();
  }, []);

  if (!user) return <Text style={{ margin: 20, color: '#6c412f' }}>Loading user...</Text>;

  const lifestyleTips = getLifestyleTips(user.dosha, getWeatherType(weatherText));
  const weeklySummary = getWeeklySummary(feedbackLogs, weekStartDate);

  const logFeedback = async (type: string) => {
    const logs = { ...feedbackLogs };
    if (!logs[selectedDate]) logs[selectedDate] = {};
    logs[selectedDate][type] = "toggled";
    await AsyncStorage.setItem("feedbackLogs", JSON.stringify(logs));
    setFeedbackLogs(logs);
    setFeedbackDates({
      ...feedbackDates,
      [selectedDate]: { marked: true, dotColor: "#6b8e23" },
    });

    if (type === "menstrual") setShowMenstrualPhase(true);

    const suggs = getSuggestions(type, user.dosha);
    setSuggestions(suggs);
    setSuggestionType(type);
    setModalVisible(true);
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header Section */}
        <View style={styles.headerSection}>
          <MandalaSvg />
          
          <View style={styles.headerContent}>
            <View style={styles.headerRow}>
              <Utensils size={24} color="#b8956a" strokeWidth={2} />
              <Text style={styles.headerSubtitle}>आहार योजना</Text>
            </View>
            
            <Text style={styles.headerTitle}>Your Meal Plan</Text>
            
            <View style={styles.weatherBadge}>
              <Cloud size={16} color="#e6ccb2" />
              <Text style={styles.weatherText}>{weatherText}</Text>
            </View>
          </View>
        </View>

        {/* Main Content */}
        <View style={styles.mainContent}>
          {/* Date Selector */}
          <TouchableOpacity 
            style={styles.dateCard}
            onPress={() => setCalendarVisible(true)}
            activeOpacity={0.7}
          >
            <View style={styles.dateIconContainer}>
              <CalendarIcon size={24} color="#6b8e23" strokeWidth={2} />
            </View>
            <View style={styles.dateInfo}>
              <Text style={styles.dateLabel}>Selected Date</Text>
              <Text style={styles.dateValue}>{formatDate(selectedDate)}</Text>
            </View>
            <ChevronRight size={20} color="#8b5a42" />
          </TouchableOpacity>

          {showMenstrualPhase && (
            <View style={styles.phaseCard}>
              <View style={styles.phaseIconContainer}>
                <Heart size={20} color="#d4722b" />
              </View>
              <Text style={styles.phaseText}>Cycle Phase: Menstrual</Text>
            </View>
          )}

          <TouchableOpacity 
                style={[styles.phaseCard, styles.cameraButton]}
                onPress={() => setCameraModalVisible(true)}
                activeOpacity={0.7}
              >
                <Camera size={20} color="#8b5a3c" strokeWidth={2} />
                <Text style={styles.feedbackLabel}>Scan Food</Text>
              </TouchableOpacity>

          {/* Meal Plan Cards */}
          <View style={styles.mealsSection}>
            <Text style={styles.sectionTitle}>Today's Meals</Text>
            {Object.keys(mealPlan).map((meal) => {
              const MealIcon = getMealIcon(meal);
              const mealColor = getMealColor(meal);
              
              return (
                <View key={meal} style={styles.mealCard}>
                  <View style={styles.mealHeader}>
                    <View style={[styles.mealIconContainer, { backgroundColor: mealColor + '20' }]}>
                      <MealIcon size={24} color={mealColor} strokeWidth={2} />
                    </View>
                    <Text style={[styles.mealTitle, { color: mealColor }]}>{meal}</Text>
                  </View>
                  <View style={styles.mealItems}>
                    {mealPlan[meal].map((item: string, idx: number) => (
                      <View key={idx} style={styles.mealItemRow}>
                        <View style={[styles.itemDot, { backgroundColor: mealColor }]} />
                        <Text style={styles.mealItem}>{item}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              );
            })}
          </View>

          {/* Lifestyle Tips */}
          <View style={styles.tipsCard}>
            <View style={styles.cardHeaderRow}>
              <View style={styles.tipsIconContainer}>
                <Sparkles size={20} color="#9d7548" />
              </View>
              <Text style={styles.cardTitle}>Lifestyle Tips</Text>
            </View>
            {lifestyleTips.map((tip, idx) => (
              <View key={idx} style={styles.tipRow}>
                <View style={styles.tipDot} />
                <Text style={styles.tipText}>{tip}</Text>
              </View>
            ))}
          </View>

          {/* Feedback Actions */}
          <View style={styles.feedbackCard}>
            <View style={styles.cardHeaderRow}>
              <View style={styles.feedbackIconContainer}>
                <Activity size={20} color="#6b8e23" />
              </View>
              <Text style={styles.cardTitle}>Log Your Feedback</Text>
            </View>
            <View style={styles.feedbackGrid}>
              <TouchableOpacity 
                style={styles.feedbackButton}
                onPress={() => logFeedback("menstrual")}
                activeOpacity={0.7}
              >
                <Heart size={20} color="#d4722b" strokeWidth={2} />
                <Text style={styles.feedbackLabel}>Menstrual</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.feedbackButton}
                onPress={() => logFeedback("craving")}
                activeOpacity={0.7}
              >
                <Flame size={20} color="#ff6b6b" strokeWidth={2} />
                <Text style={styles.feedbackLabel}>Craving</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.feedbackButton}
                onPress={() => logFeedback("digestive")}
                activeOpacity={0.7}
              >
                <Droplets size={20} color="#4ecdc4" strokeWidth={2} />
                <Text style={styles.feedbackLabel}>Bloating</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.feedbackButton}
                onPress={() => logFeedback("energyLow")}
                activeOpacity={0.7}
              >
                <TrendingDown size={20} color="#ffa502" strokeWidth={2} />
                <Text style={styles.feedbackLabel}>Low Energy</Text>
              </TouchableOpacity>
              
            </View>
          </View>

          {/* Weekly Summary */}
          <View style={styles.summaryCard}>
            <Text style={styles.cardTitle}>Weekly Summary</Text>
            <View style={styles.chartContainer}>
              <BarChart
                data={{
                  labels: ["Cravings", "Bloating", "Low Energy", "Menstrual"],
                  datasets: [{ data: [weeklySummary.cravings, weeklySummary.digestive, weeklySummary.energyLow, weeklySummary.menstrual] }],
                }}
                width={screenWidth - 80}
                height={200}
                yAxisLabel=""
                chartConfig={{
                  backgroundGradientFrom: "#fff",
                  backgroundGradientTo: "#fff",
                  decimalPlaces: 0,
                  color: (opacity = 1) => `rgba(107,142,35, ${opacity})`,
                  labelColor: (opacity = 1) => `rgba(108,65,47, ${opacity})`,
                  barPercentage: 0.6,
                }}
                style={styles.chart}
              />
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Calendar Modal */}
      <Modal visible={calendarVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.calendarModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Date</Text>
              <TouchableOpacity onPress={() => setCalendarVisible(false)}>
                <X size={24} color="#6c412f" />
              </TouchableOpacity>
            </View>
            <Calendar
              onDayPress={(day) => {
                setSelectedDate(day.dateString);
                setCalendarVisible(false);
              }}
              markedDates={{
                [selectedDate]: { selected: true, selectedColor: "#6c412f" },
                ...feedbackDates,
              }}
              theme={{
                selectedDayBackgroundColor: '#6c412f',
                todayTextColor: '#6b8e23',
                arrowColor: '#6c412f',
              }}
            />
          </View>
        </View>
      </Modal>

      {/* Suggestions Modal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.suggestionModal}>
            <View style={styles.suggestionHeader}>
              <View style={styles.suggestionIconContainer}>
                <Sparkles size={24} color="#6b8e23" />
              </View>
              <Text style={styles.suggestionTitle}>Personalized Suggestions</Text>
            </View>
            
            <Text style={styles.suggestionSubtitle}>
              Based on your {suggestionType} feedback
            </Text>
            
            <View style={styles.suggestionsContent}>
              {suggestions.map((s, i) => (
                <View key={i} style={styles.suggestionItem}>
                  <View style={styles.suggestionBullet} />
                  <Text style={styles.suggestionText}>{s}</Text>
                </View>
              ))}
            </View>
            
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setModalVisible(false)}
              activeOpacity={0.7}
            >
              <Text style={styles.closeButtonText}>Got it!</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Camera Modal */}
      <Modal visible={cameraModalVisible} animationType="slide">
        <View style={styles.cameraContainer}>
          <CameraView style={styles.camera} ref={cameraRef} />
          <View style={styles.cameraControls}>
            <TouchableOpacity
              style={styles.cameraButton}
              onPress={() => setCameraModalVisible(false)}
              activeOpacity={0.7}
            >
              <X size={24} color="white" />
              <Text style={styles.cameraButtonText}>Close</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.cameraButton, styles.scanButton]}
              onPress={() =>
                alert("Fake Nutrient Info:\nCalories: 250\nProtein: 10g\nFat: 5g\nCarbs: 40g")
              }
              activeOpacity={0.7}
            >
              <Camera size={24} color="white" />
              <Text style={styles.cameraButtonText}>Scan</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default DietPlanScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f2e8df',
  },
  headerSection: {
    backgroundColor: '#6c412f',
    paddingTop: 60,
    paddingBottom: 100,
    position: 'relative',
    overflow: 'hidden',
  },
  mandala: {
    position: 'absolute',
    top: -50,
    right: -50,
    opacity: 0.1,
  },
  headerContent: {
    paddingHorizontal: 24,
    zIndex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#e6ccb2',
    fontWeight: '500',
  },
  headerTitle: {
    fontSize: 36,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 12,
    letterSpacing: -0.5,
  },
  weatherBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  weatherText: {
    fontSize: 14,
    color: '#e6ccb2',
    fontWeight: '500',
  },
  mainContent: {
    marginTop: -70,
    paddingHorizontal: 24,
    paddingBottom: 100,
    zIndex: 2,
  },
  dateCard: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#6c412f',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 4,
  },
  dateIconContainer: {
    width: 48,
    height: 48,
    backgroundColor: '#f0f8e8',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  dateInfo: {
    flex: 1,
  },
  dateLabel: {
    fontSize: 13,
    color: '#8b5a42',
    marginBottom: 4,
    fontWeight: '500',
  },
  dateValue: {
    fontSize: 16,
    color: '#6c412f',
    fontWeight: 'bold',
  },
  phaseCard: {
    backgroundColor: '#fff4e6',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#d4722b',
  },
  phaseIconContainer: {
    width: 40,
    height: 40,
    backgroundColor: 'white',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  phaseText: {
    fontSize: 15,
    color: '#6c412f',
    fontWeight: '600',
  },
  mealsSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#6c412f',
    marginBottom: 16,
  },
  mealCard: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#6c412f',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 4,
  },
  mealHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  mealIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mealTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  mealItems: {
    gap: 10,
  },
  mealItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  itemDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  mealItem: {
    fontSize: 15,
    color: '#6c412f',
    flex: 1,
    lineHeight: 22,
  },
  tipsCard: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 24,
    marginBottom: 20,
    shadowColor: '#6c412f',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 4,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
  },
  tipsIconContainer: {
    width: 40,
    height: 40,
    backgroundColor: '#f9f6f2',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#6c412f',
  },
  tipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  tipDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#9d7548',
  },
  tipText: {
    fontSize: 15,
    color: '#6c412f',
    flex: 1,
    lineHeight: 22,
  },
  feedbackCard: {
    backgroundColor: 'white',
    borderRadius: 24,
    padding: 24,
    marginBottom: 20,
    shadowColor: '#6c412f',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 4,
  },
  feedbackIconContainer: {
    width: 40,
    height: 40,
    backgroundColor: '#f0f8e8',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  feedbackGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  feedbackButton: {
    backgroundColor: '#f9f6f2',
    borderRadius: 16,
    padding: 16,
    width: '48%',
    alignItems: 'center',
    gap: 8,
  },
  cameraButton: {
    width: '100%',
  },
  feedbackLabel: {
    fontSize: 13,
    color: '#6c412f',
    fontWeight: '600',
  },
  summaryCard: {
    backgroundColor: 'white',
    borderRadius: 24,
    padding: 24,
    shadowColor: '#6c412f',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 4,
  },
  chartContainer: {
    marginTop: 16,
    alignItems: 'center',
  },
  chart: {
    borderRadius: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  calendarModal: {
    backgroundColor: 'white',
    borderRadius: 24,
    padding: 24,
    width: '100%',
    maxWidth: 400,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#6c412f',
  },
  suggestionModal: {
    backgroundColor: 'white',
    borderRadius: 24,
    padding: 28,
    width: '100%',
    maxWidth: 400,
  },
  suggestionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  suggestionIconContainer: {
    width: 48,
    height: 48,
    backgroundColor: '#f0f8e8',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  suggestionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#6c412f',
    flex: 1,
  },
  suggestionSubtitle: {
    fontSize: 14,
    color: '#8b5a42',
    marginBottom: 20,
    fontStyle: 'italic',
  },
  suggestionsContent: {
    gap: 14,
    marginBottom: 24,
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: '#f9f6f2',
    borderRadius: 12,
    padding: 16,
  },
  suggestionBullet: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#6b8e23',
    marginTop: 6,
  },
  suggestionText: {
    fontSize: 15,
    color: '#6c412f',
    flex: 1,
    lineHeight: 22,
  },
  closeButton: {
    backgroundColor: '#6c412f',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
  },
  closeButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  cameraContainer: {
    flex: 1,
    backgroundColor: 'black',
  },
  camera: {
    flex: 1,
  },
  cameraControls: {
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 24,
  },
  cameraButton: {
    backgroundColor: 'rgba(108, 65, 47, 0.9)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 16,
  },
  scanButton: {
    backgroundColor: 'rgba(107, 142, 35, 0.9)',
  },
  cameraButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});