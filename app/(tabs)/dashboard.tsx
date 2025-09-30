import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import {
  Sun,
  Leaf,
  Heart,
  Activity,
  TrendingUp,
  Clock,
  MapPin,
  Wind,
  Flame,
  Droplet,
  Sparkles,
  Moon,
  Sunrise,
  Calendar,
  ChevronRight
} from 'lucide-react-native';
import Svg, { Circle, Line } from 'react-native-svg';

interface DoshaProfile {
  dominant: string;
  scores: { vata: number; pitta: number; kapha: number };
  description: string;
}

interface User {
  name: string;
  email: string;
}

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

export default function DashboardScreen() {
  const [user, setUser] = useState<User | null>(null);
  const [doshaProfile, setDoshaProfile] = useState<DoshaProfile | null>(null);
  const [location, setLocation] = useState<string>('Fetching location...');
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isMenstrualActive, setIsMenstrualActive] = useState(false);
  const [isCravingActive, setIsCravingActive] = useState(false);

  useEffect(() => {
    loadUserData();
    getCurrentLocation();
    loadToggleStates();
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const loadUserData = async () => {
    try {
      const userStr = await AsyncStorage.getItem('currentUser');
      const doshaStr = await AsyncStorage.getItem('doshaProfile');
      if (userStr) setUser(JSON.parse(userStr));
      if (doshaStr) setDoshaProfile(JSON.parse(doshaStr));
    } catch (error) {
      console.error('Failed to load user data:', error);
    }
  };

  const loadToggleStates = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const menstrualState = await AsyncStorage.getItem(`menstrual_${today}`);
      const cravingState = await AsyncStorage.getItem(`craving_${today}`);
      setIsMenstrualActive(menstrualState === 'true');
      setIsCravingActive(cravingState === 'true');
    } catch (error) {
      console.error('Failed to load toggle states:', error);
    }
  };

  const toggleMenstrual = async () => {
    const newState = !isMenstrualActive;
    setIsMenstrualActive(newState);
    const today = new Date().toISOString().split('T')[0];
    await AsyncStorage.setItem(`menstrual_${today}`, newState.toString());
  };

  const toggleCraving = async () => {
    const newState = !isCravingActive;
    setIsCravingActive(newState);
    const today = new Date().toISOString().split('T')[0];
    await AsyncStorage.setItem(`craving_${today}`, newState.toString());
  };

  const getCurrentLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setLocation('Location access denied');
        return;
      }
      const loc = await Location.getCurrentPositionAsync({});
      const address = await Location.reverseGeocodeAsync({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });
      if (address[0]) setLocation(`${address[0].city}, ${address[0].region}`);
    } catch (err) {
      console.error(err);
      setLocation('Location unavailable');
    }
  };

  const getDoshaColor = (dosha: string) => {
    switch (dosha) {
      case 'Vata': return '#87ceeb';
      case 'Pitta': return '#ff6347';
      case 'Kapha': return '#98fb98';
      default: return '#87ceeb';
    }
  };

  const getDoshaIcon = (dosha: string) => {
    switch (dosha) {
      case 'Vata': return Wind;
      case 'Pitta': return Flame;
      case 'Kapha': return Droplet;
      default: return Wind;
    }
  };

  const getTimeGreeting = () => {
    const hour = currentTime.getHours();
    if (hour < 12) return 'शुभ प्रभात';
    if (hour < 17) return 'नमस्ते';
    return 'शुभ संध्या';
  };

  const getTimeIcon = () => {
    const hour = currentTime.getHours();
    if (hour < 12) return Sunrise;
    if (hour < 17) return Sun;
    return Moon;
  };

  const TimeIcon = getTimeIcon();
  const DoshaIcon = doshaProfile ? getDoshaIcon(doshaProfile.dominant) : Wind;

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header Section with Brown Background */}
        <View style={styles.headerSection}>
          <MandalaSvg />
          
          <View style={styles.headerContent}>
            <View style={styles.greetingRow}>
              <TimeIcon size={20} color="#b8956a" />
              <Text style={styles.greetingText}>{getTimeGreeting()}</Text>
            </View>
            
            <Text style={styles.userName}>{user?.name || 'Guest'}</Text>
            
            {/* Toggle Buttons */}
            <View style={styles.toggleContainer}>
              <TouchableOpacity 
                style={[styles.toggleButton, isMenstrualActive && styles.toggleButtonActive]}
                onPress={toggleMenstrual}
                activeOpacity={0.7}
              >
                <Heart 
                  size={16} 
                  color={isMenstrualActive ? 'white' : '#e6ccb2'} 
                  fill={isMenstrualActive ? 'white' : 'none'}
                  strokeWidth={2}
                />
                <Text style={[styles.toggleText, isMenstrualActive && styles.toggleTextActive]}>
                  Menstrual
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.toggleButton, isCravingActive && styles.toggleButtonActive]}
                onPress={toggleCraving}
                activeOpacity={0.7}
              >
                <Flame 
                  size={16} 
                  color={isCravingActive ? 'white' : '#e6ccb2'} 
                  fill={isCravingActive ? 'white' : 'none'}
                  strokeWidth={2}
                />
                <Text style={[styles.toggleText, isCravingActive && styles.toggleTextActive]}>
                  Craving
                </Text>
              </TouchableOpacity>
            </View>
            
            <View style={styles.locationRow}>
              <MapPin size={14} color="#b8956a" />
              <Text style={styles.locationText}>{location}</Text>
              <Text style={styles.timeText}>
                {currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
              </Text>
            </View>
          </View>
        </View>

        {/* Main Content */}
        <View style={styles.mainContent}>
          {/* Dosha Constitution Card */}
          {doshaProfile && (
            <View style={styles.doshaCard}>
              <View style={styles.doshaHeader}>
                <View style={[styles.doshaIconContainer, { backgroundColor: getDoshaColor(doshaProfile.dominant) + '33' }]}>
                  <DoshaIcon size={32} color={getDoshaColor(doshaProfile.dominant)} strokeWidth={2} />
                </View>
                <View style={styles.doshaInfo}>
                  <Text style={styles.doshaSubtitle}>आपका प्रकृति</Text>
                  <Text style={[styles.doshaTitle, { color: getDoshaColor(doshaProfile.dominant) }]}>
                    {doshaProfile.dominant} Prakriti
                  </Text>
                  <Text style={styles.doshaDescription}>{doshaProfile.description}</Text>
                </View>
              </View>

              <View style={styles.doshaScoresContainer}>
                {Object.entries(doshaProfile.scores).map(([dosha, score]) => {
                  const Icon = getDoshaIcon(dosha.charAt(0).toUpperCase() + dosha.slice(1));
                  const color = getDoshaColor(dosha.charAt(0).toUpperCase() + dosha.slice(1));
                  return (
                    <View key={dosha} style={styles.scoreRow}>
                      <Icon size={18} color={color} />
                      <Text style={styles.scoreName}>{dosha.charAt(0).toUpperCase() + dosha.slice(1)}</Text>
                      <View style={styles.scoreBar}>
                        <View style={[styles.scoreFill, { width: `${(score / 7) * 100}%`, backgroundColor: color }]} />
                      </View>
                      <Text style={[styles.scoreValue, { color }]}>{score}</Text>
                    </View>
                  );
                })}
              </View>
            </View>
          )}

          {/* Today's Guidance */}
          <View style={styles.guidanceCard}>
            <View style={styles.cardHeaderRow}>
              <View style={styles.guidanceIconContainer}>
                <Sparkles size={20} color="#d4722b" />
              </View>
              <Text style={styles.cardTitle}>आज का मार्गदर्शन</Text>
            </View>
            <Text style={styles.guidanceText}>
              Stay cool and hydrated. Favor sweet, bitter, and astringent tastes. Practice cooling pranayama like Sheetali breath.
            </Text>
          </View>

          {/* Quick Actions */}
          <View style={styles.actionsGrid}>
            {[
              { icon: Leaf, label: 'Meal Plan', color: '#6b8e23', bg: '#f0f8e8' },
              { icon: Heart, label: 'Track Cravings', color: '#d4722b', bg: '#fff4e6' },
              { icon: Activity, label: 'Log Feedback', color: '#8b5a3c', bg: '#f5f0eb' },
              { icon: Calendar, label: 'Grocery List', color: '#9d7548', bg: '#f9f6f2' }
            ].map((action, i) => (
              <TouchableOpacity key={i} style={styles.actionButton} activeOpacity={0.7}>
                <View style={[styles.actionIconContainer, { backgroundColor: action.bg }]}>
                  <action.icon size={24} color={action.color} strokeWidth={2} />
                </View>
                <Text style={styles.actionLabel}>{action.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Weekly Insights */}
          <View style={styles.insightsCard}>
            <View style={styles.insightsHeader}>
              <View style={styles.insightsHeaderLeft}>
                <TrendingUp size={20} color="#6b8e23" strokeWidth={2} />
                <Text style={styles.cardTitle}>This Week's Balance</Text>
              </View>
              <ChevronRight size={20} color="#8b5a42" />
            </View>

            <View style={styles.statsGrid}>
              {[
                { value: '5', label: 'Sattvic Meals', icon: Leaf, color: '#6b8e23', bg: '#f0f8e8' },
                { value: '8/10', label: 'Prana Level', icon: Activity, color: '#d4722b', bg: '#fff4e6' },
                { value: '3', label: 'Active Days', icon: Sparkles, color: '#9d7548', bg: '#f9f6f2' }
              ].map((stat, i) => (
                <View key={i} style={styles.statItem}>
                  <View style={[styles.statIconContainer, { backgroundColor: stat.bg }]}>
                    <stat.icon size={24} color={stat.color} strokeWidth={2} />
                  </View>
                  <Text style={[styles.statValue, { color: stat.color }]}>{stat.value}</Text>
                  <Text style={styles.statLabel}>{stat.label}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Time-based Recommendations */}
          <View style={styles.timeCard}>
            <View style={styles.cardHeaderRow}>
              <View style={styles.timeIconContainer}>
                <Clock size={20} color="#8b5a3c" />
              </View>
              <Text style={styles.cardTitle}>अभी के लिए</Text>
            </View>

            <View style={styles.recItem}>
              <Text style={styles.recTitle}>Next Meal</Text>
              <Text style={styles.recText}>
                Cooling coconut rice with cucumber raita and mint chutney
              </Text>
            </View>

            <View style={styles.recItem}>
              <Text style={styles.recTitle}>Suggested Practice</Text>
              <Text style={styles.recText}>
                15-minute Sheetali pranayama followed by meditation
              </Text>
            </View>
          </View>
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
  headerSection: {
    backgroundColor: '#6c412f',
    paddingTop: 60,
    paddingBottom: 120,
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
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  greetingText: {
    fontSize: 14,
    color: '#e6ccb2',
    fontWeight: '500',
  },
  userName: {
    fontSize: 36,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  toggleContainer: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  toggleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: 'rgba(230, 204, 178, 0.4)',
  },
  toggleButtonActive: {
    backgroundColor: 'rgba(212, 114, 43, 0.9)',
    borderColor: 'rgba(212, 114, 43, 0.9)',
  },
  toggleText: {
    fontSize: 13,
    color: '#e6ccb2',
    fontWeight: '600',
  },
  toggleTextActive: {
    color: 'white',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  locationText: {
    fontSize: 14,
    color: '#e6ccb2',
  },
  timeText: {
    marginLeft: 12,
    fontSize: 14,
    color: '#e6ccb2',
  },
  mainContent: {
    marginTop: -90,
    paddingHorizontal: 24,
    paddingBottom: 100,
    zIndex: 2,
  },
  doshaCard: {
    backgroundColor: 'white',
    borderRadius: 24,
    padding: 28,
    marginBottom: 20,
    shadowColor: '#6c412f',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 32,
    elevation: 8,
    borderWidth: 1,
    borderColor: '#e6ccb2',
  },
  doshaHeader: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 20,
  },
  doshaIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doshaInfo: {
    flex: 1,
  },
  doshaSubtitle: {
    fontSize: 13,
    color: '#8b5a42',
    marginBottom: 4,
    fontWeight: '500',
    letterSpacing: 0.5,
  },
  doshaTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  doshaDescription: {
    fontSize: 15,
    color: '#6c412f',
    lineHeight: 22,
  },
  doshaScoresContainer: {
    backgroundColor: '#f9f6f2',
    borderRadius: 16,
    padding: 20,
    gap: 14,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  scoreName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6c412f',
    width: 60,
    textTransform: 'capitalize',
  },
  scoreBar: {
    flex: 1,
    height: 10,
    backgroundColor: '#e6ccb2',
    borderRadius: 10,
    overflow: 'hidden',
  },
  scoreFill: {
    height: '100%',
  },
  scoreValue: {
    fontSize: 14,
    fontWeight: 'bold',
    width: 24,
    textAlign: 'right',
  },
  guidanceCard: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 24,
    marginBottom: 20,
    shadowColor: '#6c412f',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 4,
    borderLeftWidth: 4,
    borderLeftColor: '#d4722b',
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  guidanceIconContainer: {
    width: 40,
    height: 40,
    backgroundColor: '#fff4e6',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#6c412f',
  },
  guidanceText: {
    fontSize: 15,
    color: '#6c412f',
    lineHeight: 22,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 20,
  },
  actionButton: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 24,
    width: '47%',
    shadowColor: '#6c412f',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 4,
  },
  actionIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  actionLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#6c412f',
  },
  insightsCard: {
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
  insightsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  insightsHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#8b5a42',
    textAlign: 'center',
    lineHeight: 16,
  },
  timeCard: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 24,
    shadowColor: '#6c412f',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 4,
  },
  timeIconContainer: {
    width: 40,
    height: 40,
    backgroundColor: '#f5f0eb',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recItem: {
    backgroundColor: '#f9f6f2',
    borderRadius: 16,
    padding: 16,
    marginTop: 16,
  },
  recTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#8b5a42',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  recText: {
    fontSize: 15,
    color: '#6c412f',
    lineHeight: 22,
  },
});