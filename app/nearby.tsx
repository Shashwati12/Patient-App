import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Location from 'expo-location';
import { MapPin, Navigation, Phone, Clock, Star } from 'lucide-react-native';

const nearbyHospitals = [
  {
    id: 1,
    name: 'Ayurveda Medical Center',
    specialty: 'Complete Ayurvedic Care',
    distance: '0.8 km',
    rating: 4.5,
    address: 'MG Road, Sector 14',
    phone: '+91 98765 43210',
    openHours: '8:00 AM - 8:00 PM',
    services: ['Panchakarma', 'General Consultation', 'Herbal Pharmacy']
  },
  {
    id: 2,
    name: 'Wellness Ayurveda Hospital',
    specialty: 'Specialized Treatments',
    distance: '1.2 km',
    rating: 4.7,
    address: 'Green Valley, Sector 22',
    phone: '+91 98765 43211',
    openHours: '24/7 Emergency',
    services: ['Emergency Care', 'Detox Programs', 'Women\'s Health']
  },
  {
    id: 3,
    name: 'Traditional Healing Center',
    specialty: 'Ancient Therapies',
    distance: '2.1 km',
    rating: 4.3,
    address: 'Old City, Heritage Lane',
    phone: '+91 98765 43212',
    openHours: '9:00 AM - 6:00 PM',
    services: ['Marma Therapy', 'Meditation', 'Yoga Therapy']
  }
];

export default function NearbyScreen() {
  const [userLocation, setUserLocation] = useState<string>('');
  const [isLocationLoading, setIsLocationLoading] = useState(true);

  useEffect(() => {
    getCurrentLocation();
  }, []);

  const getCurrentLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert(
          'Location Access Needed',
          'Please enable location access to find nearby healthcare facilities.',
          [{ text: 'OK' }]
        );
        setIsLocationLoading(false);
        return;
      }

      const locationData = await Location.getCurrentPositionAsync({});
      const address = await Location.reverseGeocodeAsync({
        latitude: locationData.coords.latitude,
        longitude: locationData.coords.longitude,
      });

      if (address[0]) {
        setUserLocation(`${address[0].district}, ${address[0].city}`);
      }
    } catch (error) {
      console.error('Location error:', error);
      Alert.alert('Error', 'Unable to get current location');
    } finally {
      setIsLocationLoading(false);
    }
  };

  const handleNavigation = (hospital: any) => {
    Alert.alert(
      'Navigate to Hospital',
      `Open maps to navigate to ${hospital.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Open Maps', onPress: () => {
          // In a real app, this would open the device's maps app
          Alert.alert('Navigation', `Opening maps for ${hospital.name}`);
        }}
      ]
    );
  };

  const handleCall = (phone: string) => {
    Alert.alert(
      'Call Hospital',
      `Call ${phone}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Call', onPress: () => {
          // In a real app, this would initiate a phone call
          Alert.alert('Calling', `Dialing ${phone}`);
        }}
      ]
    );
  };

  const renderHospital = (hospital: any) => (
    <View key={hospital.id} style={styles.hospitalCard}>
      <View style={styles.hospitalHeader}>
        <View style={styles.hospitalInfo}>
          <Text style={styles.hospitalName}>{hospital.name}</Text>
          <Text style={styles.specialty}>{hospital.specialty}</Text>
          <View style={styles.locationInfo}>
            <MapPin size={14} color="#8b6f47" />
            <Text style={styles.distance}>{hospital.distance} away</Text>
          </View>
        </View>
        <View style={styles.ratingContainer}>
          <Star size={16} color="#FFD700" fill="#FFD700" />
          <Text style={styles.rating}>{hospital.rating}</Text>
        </View>
      </View>

      <View style={styles.hospitalDetails}>
        <Text style={styles.address}>{hospital.address}</Text>
        <View style={styles.hoursContainer}>
          <Clock size={14} color="#6c412f" />
          <Text style={styles.hours}>{hospital.openHours}</Text>
        </View>
      </View>

      <View style={styles.servicesContainer}>
        <Text style={styles.servicesTitle}>Services:</Text>
        <View style={styles.servicesList}>
          {hospital.services.map((service: string, index: number) => (
            <View key={index} style={styles.serviceTag}>
              <Text style={styles.serviceText}>{service}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.hospitalActions}>
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => handleCall(hospital.phone)}
        >
          <Phone size={16} color="#6c412f" />
          <Text style={styles.actionButtonText}>Call</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.actionButton, styles.navigationButton]}
          onPress={() => handleNavigation(hospital)}
        >
          <Navigation size={16} color="#f2e8df" />
          <Text style={[styles.actionButtonText, styles.navigationButtonText]}>Navigate</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <LinearGradient colors={['#f2e8df', '#e6ccb2']} style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Nearby Healthcare</Text>
          <TouchableOpacity onPress={getCurrentLocation} style={styles.locationButton}>
            <MapPin size={20} color="#6c412f" />
          </TouchableOpacity>
        </View>

        {/* Current Location */}
        <View style={styles.locationCard}>
          <Text style={styles.locationTitle}>Your Location</Text>
          {isLocationLoading ? (
            <Text style={styles.locationText}>Getting location...</Text>
          ) : (
            <Text style={styles.locationText}>
              {userLocation || 'Location not available'}
            </Text>
          )}
        </View>

        {/* Filter Options */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtersContainer}>
          <TouchableOpacity style={[styles.filterButton, styles.activeFilter]}>
            <Text style={[styles.filterText, styles.activeFilterText]}>All</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.filterButton}>
            <Text style={styles.filterText}>Hospitals</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.filterButton}>
            <Text style={styles.filterText}>Clinics</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.filterButton}>
            <Text style={styles.filterText}>Pharmacies</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.filterButton}>
            <Text style={styles.filterText}>Emergency</Text>
          </TouchableOpacity>
        </ScrollView>

        {/* Hospitals List */}
        <View style={styles.hospitalsList}>
          <Text style={styles.sectionTitle}>Ayurvedic Healthcare Centers</Text>
          {nearbyHospitals.map(renderHospital)}
        </View>

        {/* Emergency Banner */}
        <View style={styles.emergencyBanner}>
          <Text style={styles.emergencyTitle}>Emergency Services</Text>
          <Text style={styles.emergencyText}>24/7 Ayurvedic emergency care available</Text>
          <TouchableOpacity style={styles.emergencyButton}>
            <Text style={styles.emergencyButtonText}>Call Emergency: 102</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 60,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#6c412f',
  },
  locationButton: {
    padding: 8,
  },
  locationCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    marginHorizontal: 24,
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: '#6c412f',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  locationTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6c412f',
    marginBottom: 4,
  },
  locationText: {
    fontSize: 16,
    color: '#8b6f47',
  },
  filtersContainer: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  filterButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 12,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  activeFilter: {
    backgroundColor: '#6c412f',
    borderColor: '#6c412f',
  },
  filterText: {
    fontSize: 14,
    color: '#6c412f',
    fontWeight: '500',
  },
  activeFilterText: {
    color: '#f2e8df',
  },
  hospitalsList: {
    paddingBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#6c412f',
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  hospitalCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    marginHorizontal: 24,
    marginBottom: 16,
    padding: 16,
    borderRadius: 16,
    shadowColor: '#6c412f',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  hospitalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  hospitalInfo: {
    flex: 1,
  },
  hospitalName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6c412f',
    marginBottom: 4,
  },
  specialty: {
    fontSize: 14,
    color: '#8b6f47',
    marginBottom: 6,
  },
  locationInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  distance: {
    fontSize: 12,
    color: '#8b6f47',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  rating: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6c412f',
  },
  hospitalDetails: {
    marginBottom: 12,
  },
  address: {
    fontSize: 14,
    color: '#6c412f',
    marginBottom: 6,
  },
  hoursContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  hours: {
    fontSize: 14,
    color: '#8b6f47',
  },
  servicesContainer: {
    marginBottom: 16,
  },
  servicesTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6c412f',
    marginBottom: 8,
  },
  servicesList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  serviceTag: {
    backgroundColor: 'rgba(108, 65, 47, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  serviceText: {
    fontSize: 12,
    color: '#6c412f',
  },
  hospitalActions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#6c412f',
    gap: 6,
  },
  navigationButton: {
    backgroundColor: '#6c412f',
    borderColor: '#6c412f',
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6c412f',
  },
  navigationButtonText: {
    color: '#f2e8df',
  },
  emergencyBanner: {
    backgroundColor: 'rgba(220, 53, 69, 0.1)',
    marginHorizontal: 24,
    marginBottom: 100,
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
  },
  emergencyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#dc3545',
    marginBottom: 8,
  },
  emergencyText: {
    fontSize: 14,
    color: '#6c412f',
    textAlign: 'center',
    marginBottom: 16,
  },
  emergencyButton: {
    backgroundColor: '#dc3545',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  emergencyButtonText: {
    fontSize: 14,
    color: 'white',
    fontWeight: '600',
  },
});