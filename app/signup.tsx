import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  ArrowLeft,
  User,
  Mail,
  Lock,
  Phone,
  MapPin,
  Activity,
  Heart,
} from "lucide-react-native";

export default function SignupScreen() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [goal, setGoal] = useState("");
  const [lifestyle, setLifestyle] = useState("");

  const [isLoading, setIsLoading] = useState(false);

  const handleSignup = async () => {
    if (!name || !email || !password) {
      Alert.alert("Error", "Please fill in all required fields");
      return;
    }

    setIsLoading(true);
    try {
      const existingUser = await AsyncStorage.getItem(`user_${email}`);
      if (existingUser) {
        Alert.alert("Error", "User already exists with this email");
        setIsLoading(false);
        return;
      }

      const userData = {
        name,
        email,
        password,
        age,
        gender,
        phone,
        location,
        height,
        weight,
        goal,
        lifestyle,
        createdAt: new Date().toISOString(),
      };

      await AsyncStorage.setItem(`user_${email}`, JSON.stringify(userData));
      await AsyncStorage.setItem("userToken", email);
      await AsyncStorage.setItem("currentUser", JSON.stringify(userData));

      router.replace("/survey"); // move to survey after signup
    } catch (error) {
      Alert.alert("Error", "Signup failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <LinearGradient colors={["#f2e8df", "#e6ccb2"]} style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <ArrowLeft size={24} color="#6c412f" />
        </TouchableOpacity>
        <Text style={styles.title}>Create Account</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.form}>
          {/* Basic Info */}
          <View style={styles.inputContainer}>
            <User size={20} color="#6c412f" />
            <TextInput
              style={styles.input}
              placeholder="Full Name"
              value={name}
              onChangeText={setName}
              placeholderTextColor="#a0856b"
            />
          </View>

          <View style={styles.inputContainer}>
            <Mail size={20} color="#6c412f" />
            <TextInput
              style={styles.input}
              placeholder="Email"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholderTextColor="#a0856b"
            />
          </View>

          <View style={styles.inputContainer}>
            <Lock size={20} color="#6c412f" />
            <TextInput
              style={styles.input}
              placeholder="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              placeholderTextColor="#a0856b"
            />
          </View>

          {/* Patient Extra Info */}
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Age"
              value={age}
              onChangeText={setAge}
              keyboardType="numeric"
              placeholderTextColor="#a0856b"
            />
          </View>

          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Gender (Male/Female/Other)"
              value={gender}
              onChangeText={setGender}
              placeholderTextColor="#a0856b"
            />
          </View>

          <View style={styles.inputContainer}>
            <Phone size={20} color="#6c412f" />
            <TextInput
              style={styles.input}
              placeholder="Phone Number"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              placeholderTextColor="#a0856b"
            />
          </View>

          <View style={styles.inputContainer}>
            <MapPin size={20} color="#6c412f" />
            <TextInput
              style={styles.input}
              placeholder="Location"
              value={location}
              onChangeText={setLocation}
              placeholderTextColor="#a0856b"
            />
          </View>

          <View style={styles.inputContainer}>
            <Activity size={20} color="#6c412f" />
            <TextInput
              style={styles.input}
              placeholder="Height (cm)"
              value={height}
              onChangeText={setHeight}
              keyboardType="numeric"
              placeholderTextColor="#a0856b"
            />
          </View>

          <View style={styles.inputContainer}>
            <Activity size={20} color="#6c412f" />
            <TextInput
              style={styles.input}
              placeholder="Weight (kg)"
              value={weight}
              onChangeText={setWeight}
              keyboardType="numeric"
              placeholderTextColor="#a0856b"
            />
          </View>

          <View style={styles.inputContainer}>
            <Heart size={20} color="#6c412f" />
            <TextInput
              style={styles.input}
              placeholder="Health Goal (e.g., Weight Loss, Fitness, Wellness)"
              value={goal}
              onChangeText={setGoal}
              placeholderTextColor="#a0856b"
            />
          </View>

          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Lifestyle (Sedentary/Active/etc.)"
              value={lifestyle}
              onChangeText={setLifestyle}
              placeholderTextColor="#a0856b"
            />
          </View>

          {/* Submit */}
          <TouchableOpacity
            style={[styles.signupButton, isLoading && styles.buttonDisabled]}
            onPress={handleSignup}
            disabled={isLoading}
          >
            <Text style={styles.signupButtonText}>
              {isLoading ? "Creating Account..." : "Create Account"}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 24, paddingTop: 60 },
  header: { flexDirection: "row", alignItems: "center", marginBottom: 20 },
  title: { fontSize: 28, fontWeight: "bold", color: "#6c412f", marginLeft: 16 },
  form: { gap: 16, paddingBottom: 40 },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    gap: 12,
  },
  input: { flex: 1, fontSize: 16, color: "#6c412f" },
  signupButton: {
    backgroundColor: "#6c412f",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 16,
  },
  buttonDisabled: { opacity: 0.7 },
  signupButtonText: { color: "#f2e8df", fontSize: 18, fontWeight: "600" },
});
