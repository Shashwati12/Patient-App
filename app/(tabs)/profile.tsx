import { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  User,
  Settings,
  Heart,
  Shield,
  Moon,
  LogOut,
  ChevronRight,
  Activity,
  Calendar,
  Watch,
  Flame,
  Droplet,
  TrendingUp,
  Bell,
} from "lucide-react-native";
import Svg, { Circle, Line } from 'react-native-svg';

const MandalaSvg = ({ size = 180 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 100 100" style={styles.mandala}>
    <Circle cx="50" cy="50" r="40" fill="none" stroke="white" strokeWidth="0.5" opacity="0.3" />
    <Circle cx="50" cy="50" r="30" fill="none" stroke="white" strokeWidth="0.5" opacity="0.3" />
    <Circle cx="50" cy="50" r="20" fill="none" stroke="white" strokeWidth="0.5" opacity="0.3" />
    {[...Array(8)].map((_, i) => {
      const angle = (i * Math.PI) / 4;
      return (
        <Line
          key={i}
          x1="50"
          y1="50"
          x2={50 + 40 * Math.cos(angle)}
          y2={50 + 40 * Math.sin(angle)}
          stroke="white"
          strokeWidth="0.5"
          opacity="0.3"
        />
      );
    })}
  </Svg>
);

interface UserProfile {
  name: string;
  email: string;
  age?: number;
  gender?: string;
  weight?: number;
  height?: number;
  profession?: string;
  sleepHours?: number;
  healthConditions?: string[];
}

interface DoshaProfile {
  dominant: string;
  scores: { vata: number; pitta: number; kapha: number };
  description: string;
}

export default function ProfileScreen() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [doshaProfile, setDoshaProfile] = useState<DoshaProfile | null>(null);
  const [dndEnabled, setDndEnabled] = useState(false);
  const [ehrConsent, setEhrConsent] = useState(false);
  const [iotData, setIotData] = useState({
    steps: 8560,
    calories: 540,
    heartRate: 78,
    sleep: 6.5,
    connected: true,
  });

  useEffect(() => {
    loadUserData();
    const interval = setInterval(() => {
      setIotData((prev) => ({
        ...prev,
        steps: prev.steps + Math.floor(Math.random() * 5),
        heartRate: 70 + Math.floor(Math.random() * 20),
      }));
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const loadUserData = async () => {
    try {
      const userStr = await AsyncStorage.getItem("currentUser");
      const doshaStr = await AsyncStorage.getItem("doshaProfile");
      const dndSetting = await AsyncStorage.getItem("dndEnabled");
      const ehrSetting = await AsyncStorage.getItem("ehrConsent");

      if (userStr) setUser(JSON.parse(userStr));
      if (doshaStr) setDoshaProfile(JSON.parse(doshaStr));
      if (dndSetting) setDndEnabled(dndSetting === "true");
      if (ehrSetting) setEhrConsent(ehrSetting === "true");
    } catch (error) {
      console.error("Failed to load user data:", error);
    }
  };

  const handleDndToggle = async (value: boolean) => {
    setDndEnabled(value);
    await AsyncStorage.setItem("dndEnabled", value.toString());
  };

  const handleEhrToggle = async (value: boolean) => {
    setEhrConsent(value);
    await AsyncStorage.setItem("ehrConsent", value.toString());
  };

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          await AsyncStorage.multiRemove([
            "userToken",
            "currentUser",
            "surveyCompleted",
            "doshaProfile",
          ]);
          Alert.alert("Success", "You have been logged out");
        },
      },
    ]);
  };

  const getDoshaColor = (dosha: string) => {
    switch (dosha) {
      case "Vata": return "#87ceeb";
      case "Pitta": return "#ff6347";
      case "Kapha": return "#98fb98";
      default: return "#87ceeb";
    }
  };

  const getRecommendation = () => {
    if (!doshaProfile) return "Complete the survey to get Ayurvedic advice.";
    if (doshaProfile.dominant === "Vata" && iotData.sleep < 7)
      return "Vata imbalance detected: Try calming evening rituals for better sleep.";
    if (doshaProfile.dominant === "Pitta" && iotData.heartRate > 90)
      return "Pitta high: Practice cooling breathwork to balance energy.";
    if (doshaProfile.dominant === "Kapha" && iotData.steps < 5000)
      return "Kapha rising: Increase physical activity to stay energized.";
    return "You're doing well today! Maintain balance with mindful habits.";
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header Section */}
        <View style={styles.headerSection}>
          <MandalaSvg size={180} />
          
          <View style={styles.headerContent}>
            <View style={styles.headerTop}>
              <View>
                <Text style={styles.headerSubtitle}>प्रोफ़ाइल</Text>
                <Text style={styles.headerTitle}>Profile</Text>
              </View>
              <TouchableOpacity style={styles.settingsIconButton}>
                <Settings size={20} color="#b8956a" strokeWidth={2} />
              </TouchableOpacity>
            </View>

            {/* User Info in Header */}
            <View style={styles.userHeaderCard}>
              <View style={styles.userAvatar}>
                <Text style={styles.userAvatarText}>
                  {user?.name?.charAt(0)?.toUpperCase() || "U"}
                </Text>
              </View>
              <View style={styles.userHeaderInfo}>
                <Text style={styles.userHeaderName}>{user?.name || "Guest User"}</Text>
                <Text style={styles.userHeaderEmail}>{user?.email || "No email"}</Text>
                {doshaProfile && (
                  <View style={[styles.doshaHeaderTag, { backgroundColor: getDoshaColor(doshaProfile.dominant) + '30' }]}>
                    <Text style={[styles.doshaHeaderText, { color: getDoshaColor(doshaProfile.dominant) }]}>
                      {doshaProfile.dominant} Prakriti
                    </Text>
                  </View>
                )}
              </View>
            </View>
          </View>
        </View>

        {/* Main Content */}
        <View style={styles.mainContent}>
          {/* Today's Stats Card */}
          <View style={styles.statsCard}>
            <View style={styles.statsHeader}>
              <TrendingUp size={20} color="#6c412f" strokeWidth={2} />
              <Text style={styles.statsTitle}>Today's Vitals</Text>
            </View>
            <View style={styles.statsGrid}>
              {[
                { icon: Activity, value: iotData.steps, label: 'Steps', color: '#6b8e23', bg: '#f0f8e8' },
                { icon: Heart, value: iotData.heartRate, label: 'BPM', color: '#ff6347', bg: '#fff0ed' },
                { icon: Moon, value: iotData.sleep, label: 'Hours', color: '#8b5a3c', bg: '#f5f0eb' },
                { icon: Flame, value: iotData.calories, label: 'kcal', color: '#d4722b', bg: '#fff4e6' }
              ].map((stat, i) => (
                <View key={i} style={styles.statItem}>
                  <View style={[styles.statIcon, { backgroundColor: stat.bg }]}>
                    <stat.icon size={20} color={stat.color} strokeWidth={2} />
                  </View>
                  <Text style={[styles.statValue, { color: stat.color }]}>{stat.value}</Text>
                  <Text style={styles.statLabel}>{stat.label}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Wellness Tip Card */}
          <View style={styles.tipCard}>
            <View style={styles.tipHeader}>
              <View style={styles.tipIconContainer}>
                <Droplet size={18} color="#6c412f" strokeWidth={2} />
              </View>
              <Text style={styles.tipTitle}>आज की सलाह</Text>
            </View>
            <Text style={styles.tipText}>{getRecommendation()}</Text>
          </View>

          {/* Device Connection */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Connected Devices</Text>
            <TouchableOpacity style={styles.menuItem} activeOpacity={0.7}>
              <View style={styles.menuItemLeft}>
                <View style={[styles.menuIcon, { backgroundColor: '#f0f8e8' }]}>
                  <Watch size={20} color="#6b8e23" strokeWidth={2} />
                </View>
                <View style={styles.menuItemText}>
                  <Text style={styles.menuItemTitle}>
                    {iotData.connected ? "Fitbit Connected" : "Connect Device"}
                  </Text>
                  <Text style={styles.menuItemSubtitle}>
                    {iotData.connected ? "Syncing data..." : "Tap to connect"}
                  </Text>
                </View>
              </View>
              <ChevronRight size={18} color="#8b5a42" />
            </TouchableOpacity>
          </View>

          {/* Personal Information */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Personal Information</Text>
            <View style={styles.menuCard}>
              {[
                { icon: User, label: 'Age', value: user?.age ? `${user.age} years` : 'Not set', color: '#6b8e23' },
                { icon: User, label: 'Gender', value: user?.gender || 'Not set', color: '#d4722b' },
                { icon: Activity, label: 'Weight', value: user?.weight ? `${user.weight} kg` : 'Not set', color: '#8b5a3c' },
                { icon: Activity, label: 'Height', value: user?.height ? `${user.height} cm` : 'Not set', color: '#6b8e23' },
                { icon: User, label: 'Profession', value: user?.profession || 'Not set', color: '#d4722b' },
                { icon: Moon, label: 'Sleep Hours', value: user?.sleepHours ? `${user.sleepHours} hours` : 'Not set', color: '#8b5a3c' }
              ].map((item, i) => (
                <TouchableOpacity key={i} style={styles.infoItem} activeOpacity={0.7}>
                  <View style={styles.infoItemLeft}>
                    <View style={[styles.infoIcon, { backgroundColor: item.color + '20' }]}>
                      <item.icon size={18} color={item.color} strokeWidth={2} />
                    </View>
                    <Text style={styles.infoLabel}>{item.label}</Text>
                  </View>
                  <View style={styles.infoItemRight}>
                    <Text style={styles.infoValue}>{item.value}</Text>
                    <ChevronRight size={16} color="#8b5a42" />
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Health Information */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Health Records</Text>
            <View style={styles.menuCard}>
              <TouchableOpacity style={styles.infoItem} activeOpacity={0.7}>
                <View style={styles.infoItemLeft}>
                  <View style={[styles.infoIcon, { backgroundColor: '#fff0ed' }]}>
                    <Heart size={18} color="#ff6347" strokeWidth={2} />
                  </View>
                  <Text style={styles.infoLabel}>Health Conditions</Text>
                </View>
                <View style={styles.infoItemRight}>
                  <Text style={styles.infoValue}>
                    {user?.healthConditions?.length ? `${user.healthConditions.length} conditions` : 'None'}
                  </Text>
                  <ChevronRight size={16} color="#8b5a42" />
                </View>
              </TouchableOpacity>
              <TouchableOpacity style={styles.infoItem} activeOpacity={0.7}>
                <View style={styles.infoItemLeft}>
                  <View style={[styles.infoIcon, { backgroundColor: '#f9f6f2' }]}>
                    <Calendar size={18} color="#9d7548" strokeWidth={2} />
                  </View>
                  <Text style={styles.infoLabel}>Prakriti Report</Text>
                </View>
                <View style={styles.infoItemRight}>
                  <Text style={styles.infoValue}>View Analysis</Text>
                  <ChevronRight size={16} color="#8b5a42" />
                </View>
              </TouchableOpacity>
            </View>
          </View>

          {/* Privacy Settings */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Privacy & Settings</Text>
            <View style={styles.menuCard}>
              <View style={styles.toggleItem}>
                <View style={styles.toggleLeft}>
                  <View style={[styles.toggleIcon, { backgroundColor: '#f5f0eb' }]}>
                    <Bell size={18} color="#8b5a3c" strokeWidth={2} />
                  </View>
                  <View style={styles.toggleText}>
                    <Text style={styles.toggleTitle}>Do Not Disturb</Text>
                    <Text style={styles.toggleDesc}>Limit notifications during quiet hours</Text>
                  </View>
                </View>
                <Switch
                  value={dndEnabled}
                  onValueChange={handleDndToggle}
                  trackColor={{ false: "#e6ccb2", true: "#6c412f" }}
                  thumbColor="#ffffff"
                />
              </View>
              <View style={styles.toggleItem}>
                <View style={styles.toggleLeft}>
                  <View style={[styles.toggleIcon, { backgroundColor: '#f0f8e8' }]}>
                    <Shield size={18} color="#6b8e23" strokeWidth={2} />
                  </View>
                  <View style={styles.toggleText}>
                    <Text style={styles.toggleTitle}>EHR Consent</Text>
                    <Text style={styles.toggleDesc}>Share records with providers</Text>
                  </View>
                </View>
                <Switch
                  value={ehrConsent}
                  onValueChange={handleEhrToggle}
                  trackColor={{ false: "#e6ccb2", true: "#6c412f" }}
                  thumbColor="#ffffff"
                />
              </View>
            </View>
          </View>

          {/* Logout Button */}
          <TouchableOpacity style={styles.logoutCard} onPress={handleLogout} activeOpacity={0.8}>
            <LogOut size={20} color="#dc3545" strokeWidth={2} />
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f2e8df',
  },
  mandala: {
    position: 'absolute',
    top: -30,
    right: -40,
  },
  headerSection: {
    backgroundColor: '#6c412f',
    paddingTop: 60,
    paddingBottom: 40,
    position: 'relative',
    overflow: 'hidden',
  },
  headerContent: {
    paddingHorizontal: 24,
    zIndex: 1,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#e6ccb2',
    marginBottom: 4,
    fontWeight: '500',
  },
  headerTitle: {
    fontSize: 36,
    fontWeight: 'bold',
    color: 'white',
    letterSpacing: -0.5,
  },
  settingsIconButton: {
    width: 40,
    height: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userHeaderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  userAvatar: {
    width: 70,
    height: 70,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  userAvatarText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
  },
  userHeaderInfo: {
    flex: 1,
  },
  userHeaderName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
  },
  userHeaderEmail: {
    fontSize: 14,
    color: '#e6ccb2',
    marginBottom: 8,
  },
  doshaHeaderTag: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  doshaHeaderText: {
    fontSize: 13,
    fontWeight: '600',
  },
  mainContent: {
    marginTop: -20,
    paddingHorizontal: 24,
    paddingBottom: 100,
    zIndex: 2,
  },
  statsCard: {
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
  statsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#6c412f',
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 11,
    color: '#8b5a42',
  },
  tipCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 18,
    marginBottom: 20,
    shadowColor: '#6c412f',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 4,
    borderLeftWidth: 4,
    borderLeftColor: '#6b8e23',
  },
  tipHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  tipIconContainer: {
    width: 32,
    height: 32,
    backgroundColor: '#f0f8e8',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#6c412f',
  },
  tipText: {
    fontSize: 14,
    color: '#6c412f',
    lineHeight: 20,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#6c412f',
    marginBottom: 12,
  },
  menuItem: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#6c412f',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  menuIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuItemText: {
    flex: 1,
  },
  menuItemTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#6c412f',
    marginBottom: 2,
  },
  menuItemSubtitle: {
    fontSize: 13,
    color: '#8b5a42',
  },
  menuCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#6c412f',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
  },
  infoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f9f6f2',
  },
  infoItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  infoIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoLabel: {
    fontSize: 15,
    fontWeight: '500',
    color: '#6c412f',
  },
  infoItemRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  infoValue: {
    fontSize: 14,
    color: '#8b5a42',
  },
  toggleItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f9f6f2',
  },
  toggleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  toggleIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleText: {
    flex: 1,
  },
  toggleTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#6c412f',
    marginBottom: 2,
  },
  toggleDesc: {
    fontSize: 12,
    color: '#8b5a42',
    lineHeight: 16,
  },
  logoutCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    shadowColor: '#6c412f',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
    borderWidth: 1.5,
    borderColor: '#fee',
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#dc3545',
  },
});