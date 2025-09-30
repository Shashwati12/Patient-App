import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Calendar, Clock, Video, MapPin, Star, ChevronRight, Phone, User } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import Svg, { Circle, Line } from 'react-native-svg';

const MandalaSvg = ({ size = 150 }: { size?: number }) => (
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

const upcomingAppointments = [
  {
    id: 1,
    doctor: 'Dr. Anjali Sharma',
    specialty: 'Ayurvedic Physician',
    date: '15 Jan',
    time: '10:30 AM',
    type: 'Virtual',
    rating: 4.8,
    color: '#6b8e23'
  },
  {
    id: 2,
    doctor: 'Dr. Rajesh Kumar',
    specialty: 'Panchakarma Specialist',
    date: '18 Jan',
    time: '2:00 PM',
    type: 'In-person',
    rating: 4.9,
    color: '#d4722b'
  }
];

const topDieticians = [
  {
    id: 1,
    name: 'Dr. Meera Patel',
    specialty: 'Ayurvedic Nutritionist',
    experience: '12 years',
    rating: 4.9,
    price: '₹800',
    initial: 'M',
    color: '#6b8e23'
  },
  {
    id: 2,
    name: 'Dr. Vikram Singh',
    specialty: 'Metabolic Health Expert',
    experience: '8 years',
    rating: 4.7,
    price: '₹650',
    initial: 'V',
    color: '#d4722b'
  },
  {
    id: 3,
    name: 'Dr. Sita Devi',
    specialty: 'Women\'s Wellness',
    experience: '15 years',
    rating: 4.8,
    price: '₹900',
    initial: 'S',
    color: '#8b5a3c'
  }
];

export default function AppointmentsScreen() {
  const router = useRouter();

  const renderAppointment = (appointment: any) => (
    <View key={appointment.id} style={styles.appointmentCard}>
      <View style={styles.appointmentTop}>
        <View style={styles.appointmentLeft}>
          <View style={[styles.doctorAvatar, { backgroundColor: appointment.color + '20' }]}>
            <User size={24} color={appointment.color} strokeWidth={2} />
          </View>
          <View style={styles.doctorDetails}>
            <Text style={styles.doctorName}>{appointment.doctor}</Text>
            <Text style={styles.specialty}>{appointment.specialty}</Text>
            <View style={styles.ratingRow}>
              <Star size={12} color="#FFB800" fill="#FFB800" />
              <Text style={styles.ratingText}>{appointment.rating}</Text>
            </View>
          </View>
        </View>
        <View style={[
          styles.typeBadge,
          appointment.type === 'Virtual' ? styles.virtualBadge : styles.inPersonBadge
        ]}>
          <Text style={styles.typeBadgeText}>{appointment.type}</Text>
        </View>
      </View>

      <View style={styles.appointmentMid}>
        <View style={styles.timeInfoCard}>
          <Calendar size={16} color="#6c412f" strokeWidth={2} />
          <Text style={styles.timeInfoText}>{appointment.date}</Text>
        </View>
        <View style={styles.timeInfoCard}>
          <Clock size={16} color="#6c412f" strokeWidth={2} />
          <Text style={styles.timeInfoText}>{appointment.time}</Text>
        </View>
      </View>

      <View style={styles.appointmentActions}>
        <TouchableOpacity style={styles.secondaryButton}>
          <Text style={styles.secondaryButtonText}>Reschedule</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.primaryButton}>
          {appointment.type === 'Virtual' ? (
            <Video size={16} color="white" strokeWidth={2} />
          ) : (
            <MapPin size={16} color="white" strokeWidth={2} />
          )}
          <Text style={styles.primaryButtonText}>
            {appointment.type === 'Virtual' ? 'Join Call' : 'Directions'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderDietician = (dietician: any) => (
    <TouchableOpacity key={dietician.id} style={styles.dieticianCard} activeOpacity={0.7}>
      <View style={styles.dieticianTop}>
        <View style={[styles.dieticianAvatar, { backgroundColor: dietician.color + '20' }]}>
          <Text style={[styles.dieticianInitial, { color: dietician.color }]}>
            {dietician.initial}
          </Text>
        </View>
        <View style={styles.dieticianInfo}>
          <Text style={styles.dieticianName}>{dietician.name}</Text>
          <Text style={styles.dieticianSpecialty}>{dietician.specialty}</Text>
          <Text style={styles.dieticianExp}>{dietician.experience} exp</Text>
        </View>
        <View style={styles.dieticianRight}>
          <View style={styles.ratingRow}>
            <Star size={12} color="#FFB800" fill="#FFB800" />
            <Text style={styles.ratingText}>{dietician.rating}</Text>
          </View>
          <Text style={styles.priceText}>{dietician.price}</Text>
        </View>
      </View>
      <TouchableOpacity style={styles.bookButton} activeOpacity={0.8}>
        <Text style={styles.bookButtonText}>Book Consultation</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header Section */}
        <View style={styles.headerSection}>
          <MandalaSvg size={180} />
          
          <View style={styles.headerContent}>
            <View style={styles.headerTop}>
              <View>
                <Text style={styles.headerSubtitle}>परामर्श</Text>
                <Text style={styles.headerTitle}>Appointments</Text>
              </View>
              <TouchableOpacity style={styles.calendarIconButton}>
                <Calendar size={20} color="#b8956a" strokeWidth={2} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Main Content */}
        <View style={styles.mainContent}>
          {/* Quick Action Buttons */}
          <View style={styles.quickActionsGrid}>
            <TouchableOpacity style={styles.quickActionCard} activeOpacity={0.7}>
              <View style={[styles.quickActionIcon, { backgroundColor: '#f0f8e8' }]}>
                <Video size={24} color="#6b8e23" strokeWidth={2} />
              </View>
              <Text style={styles.quickActionLabel}>Virtual{'\n'}Consultation</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.quickActionCard}
              activeOpacity={0.7}
              onPress={() => router.push("/nearby")}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: '#fff4e6' }]}>
                <MapPin size={24} color="#d4722b" strokeWidth={2} />
              </View>
              <Text style={styles.quickActionLabel}>Find Nearby{'\n'}Clinics</Text>
            </TouchableOpacity>
          </View>

          {/* Upcoming Appointments */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Upcoming</Text>
              <Text style={styles.appointmentCount}>2 appointments</Text>
            </View>
            {upcomingAppointments.map(renderAppointment)}
          </View>

          {/* Top Dieticians */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Top Ayurvedic Experts</Text>
              <TouchableOpacity style={styles.viewAllButton}>
                <Text style={styles.viewAllText}>View All</Text>
                <ChevronRight size={16} color="#8b5a42" />
              </TouchableOpacity>
            </View>
            {topDieticians.map(renderDietician)}
          </View>

          {/* Emergency Help Card */}
          <View style={styles.emergencyCard}>
            <View style={styles.emergencyIconContainer}>
              <Phone size={24} color="#dc3545" strokeWidth={2} />
            </View>
            <Text style={styles.emergencyTitle}>Need Immediate Help?</Text>
            <Text style={styles.emergencyText}>
              24/7 Ayurveda helpline available for urgent consultations
            </Text>
            <TouchableOpacity style={styles.emergencyButton} activeOpacity={0.8}>
              <Text style={styles.emergencyButtonText}>Contact Now</Text>
            </TouchableOpacity>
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
  mandala: {
    position: 'absolute',
    top: -30,
    right: -40,
  },
  headerSection: {
    backgroundColor: '#6c412f',
    paddingTop: 60,
    paddingBottom: 100,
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
  calendarIconButton: {
    width: 40,
    height: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mainContent: {
    marginTop: -70,
    paddingHorizontal: 24,
    paddingBottom: 100,
    zIndex: 2,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 24,
  },
  quickActionCard: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#6c412f',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 4,
  },
  quickActionIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  quickActionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6c412f',
    textAlign: 'center',
    lineHeight: 18,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#6c412f',
  },
  appointmentCount: {
    fontSize: 14,
    color: '#8b5a42',
    fontWeight: '500',
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  viewAllText: {
    fontSize: 14,
    color: '#8b5a42',
    fontWeight: '500',
  },
  appointmentCard: {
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
  appointmentTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  appointmentLeft: {
    flexDirection: 'row',
    flex: 1,
    gap: 12,
  },
  doctorAvatar: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doctorDetails: {
    flex: 1,
  },
  doctorName: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#6c412f',
    marginBottom: 4,
  },
  specialty: {
    fontSize: 13,
    color: '#8b5a42',
    marginBottom: 6,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6c412f',
  },
  typeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  virtualBadge: {
    backgroundColor: '#6b8e23',
  },
  inPersonBadge: {
    backgroundColor: '#d4722b',
  },
  typeBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: 'white',
  },
  appointmentMid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  timeInfoCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#f9f6f2',
    padding: 12,
    borderRadius: 12,
  },
  timeInfoText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6c412f',
  },
  appointmentActions: {
    flexDirection: 'row',
    gap: 12,
  },
  secondaryButton: {
    flex: 1,
    paddingVertical: 12,
    borderWidth: 1.5,
    borderColor: '#e6ccb2',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6c412f',
  },
  primaryButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    backgroundColor: '#6c412f',
    borderRadius: 12,
    gap: 8,
  },
  primaryButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'white',
  },
  dieticianCard: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    marginBottom: 12,
    shadowColor: '#6c412f',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 4,
  },
  dieticianTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  dieticianAvatar: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  dieticianInitial: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  dieticianInfo: {
    flex: 1,
  },
  dieticianName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#6c412f',
    marginBottom: 4,
  },
  dieticianSpecialty: {
    fontSize: 13,
    color: '#8b5a42',
    marginBottom: 2,
  },
  dieticianExp: {
    fontSize: 12,
    color: '#a0856b',
  },
  dieticianRight: {
    alignItems: 'flex-end',
    gap: 6,
  },
  priceText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#6c412f',
  },
  bookButton: {
    backgroundColor: '#6c412f',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  bookButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'white',
  },
  emergencyCard: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 28,
    alignItems: 'center',
    shadowColor: '#6c412f',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 4,
    borderWidth: 2,
    borderColor: '#fee',
  },
  emergencyIconContainer: {
    width: 60,
    height: 60,
    backgroundColor: '#fee',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emergencyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#dc3545',
    marginBottom: 8,
  },
  emergencyText: {
    fontSize: 14,
    color: '#6c412f',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  emergencyButton: {
    backgroundColor: '#dc3545',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
  },
  emergencyButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: 'white',
  },
});