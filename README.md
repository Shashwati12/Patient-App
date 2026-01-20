# 🪷 Ayur – Patient Wellness App (React Native + Expo)

Ayur is a patient-centric Ayurvedic wellness application built using React Native with Expo.
The app helps users understand their Prakriti (Dosha), follow personalized diet & lifestyle plans, consult practitioners, and engage with a wellness community — all through a modern, mobile-first experience.

## 🚀 Features
### 🏠 Personalized Dashboard

- Time-based greeting and wellness guidance

- Displays Prakriti (Vata / Pitta / Kapha) profile with scores

- Daily Ayurvedic recommendations based on:

- Dosha constitution

- Time of day

- User feedback (cravings, digestion, energy levels)

- Location awareness using Expo Location

### 🥗 Diet & Lifestyle Planner

- Dosha-aware daily meal plans

- Weather-adaptive food suggestions

- Lifestyle tips based on user constitution

- Weekly insights and feedback analysis

- Calendar view for meal planning

- Visual summaries using charts

### 💬 AI-Inspired Wellness Chat

- Conversational Ayurvedic assistant UI

- Quick suggestion prompts (dosha, digestion, routines)

- Simulated bot responses following Ayurvedic principles

- Clean chat UX with timestamps and auto-scroll

### 📅 Appointments & Consultations

- View upcoming appointments

- Support for virtual and in-person consultations

- Quick actions to find nearby clinics

- List of top Ayurvedic practitioners

### 🌐 Community & Social Feed

- Ayurveda-focused social feed

- Create posts with text and images

- Like, comment, and share posts

- Infinite scrolling feed

- Community guidelines and connect options

- Separate tabs for Feed and Connect

### 👤 User Profile & Health Records

- Personal profile management

- Dosha summary and vitals

- Simulated IoT data (steps, sleep, heart rate)

- Privacy controls (DND, EHR consent)

- Secure logout flow

- Persistent user data using AsyncStorage

## 🧠 Tech Stack
### Frontend

- React Native

- Expo

- TypeScript

- Expo Router

### UI & Styling

- React Native StyleSheet

- lucide-react-native for icons

- react-native-svg for mandala illustrations

### Device & Native APIs

- Expo Location

- Expo Image Picker

- Expo Camera

- Expo Notifications

### Storage & State

- AsyncStorage for persistence

- React Hooks (useState, useEffect, useRef)

## 📁 Project Structure
app/
 ├── (tabs)/
 │   ├── dashboard.tsx
 │   ├── diet-plan.tsx
 │   ├── chat.tsx
 │   ├── appointments.tsx
 │   ├── community.tsx
 │   └── profile.tsx
 ├── auth/
 │   ├── login.tsx
 │   └── survey.tsx
 ├── _layout.tsx
 └── index.tsx

## ⚙️ Installation & Setup
### 1️⃣ Clone the repository
```bash
git clone https://github.com/your-username/ayur-patient-app.git
cd ayur-patient-app
```

### 2️⃣ Install dependencies
```bash
npm install
```

### 3️⃣ Start the Expo server
```bash
npx expo start
```

### 4️⃣ Run on device

- Scan QR code using Expo Go

- Or run on Android/iOS emulator

## 🔐 Authentication & Persistence

User authentication simulated using AsyncStorage

Prakriti survey results stored locally

User preferences persist across app restarts

Secure logout clears all stored data

## 📱 Design Philosophy

- Mobile-first UI

- Ayurvedic color palette (earthy tones)

- Accessibility-friendly spacing & typography

- Clean component separation

- Cross-platform consistency (Android + iOS)

## 🧪 Testing Strategy

- Manual testing across Android & iOS

- Component-level validation

- Defensive UI states (loading, empty states)

- Error handling for permissions and APIs

## 🛠 Best Practices Followed

- Functional components with hooks

- No unsupported CSS properties (e.g., avoided gap)

- Reusable UI patterns

- Clear separation of logic and presentation

- Type-safe data models

- Graceful permission handling

## 🚧 Future Enhancements

- Backend integration (Node.js / Firebase)

- Real AI assistant integration

- Push notifications for reminders

- Practitioner chat & video calls

- Health report uploads

- Wearable device integration
