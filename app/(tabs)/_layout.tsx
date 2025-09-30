import { View, StyleSheet } from "react-native";
import { Tabs } from "expo-router";
import { Home, User, Calendar, MessageCircle, Leaf } from "lucide-react-native";
import FloatingChatbot from "../FloatingChatbot";

export default function TabLayout() {
  return (
    <View style={{ flex: 1 }}>
      {/* Tabs Navigator */}
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: "#f2e8df",
            borderTopColor: "#e6ccb2",
            borderTopWidth: 1,
            height: 80,
            paddingBottom: 10,
            paddingTop: 10,
          },
          tabBarActiveTintColor: "#6c412f",
          tabBarInactiveTintColor: "#a0856b",
        }}
      >
        <Tabs.Screen
          name="dashboard"
          options={{
            title: "Dashboard",
            tabBarIcon: ({ size, color }) => <Home size={size} color={color} />,
          }}
        />
        <Tabs.Screen
          name="social"
          options={{
            title: "Social",
            tabBarIcon: ({ size, color }) => (
              <MessageCircle size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="dietplans"
          options={{
            title: "Diet Plan",
            tabBarIcon: ({ size, color }) => <Leaf size={size} color={color} />,
          }}
        />
        <Tabs.Screen
          name="appointments"
          options={{
            title: "Appointments",
            tabBarIcon: ({ size, color }) => (
              <Calendar size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: "Profile",
            tabBarIcon: ({ size, color }) => <User size={size} color={color} />,
          }}
        />
      </Tabs>
      <FloatingChatbot />
    </View>
  );
}
