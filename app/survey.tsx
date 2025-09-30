import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';

const surveyQuestions = [
  {
    id: 1,
    question: "What is your primary health concern?",
    options: ["Digestive Issues", "Weight Management", "Stress & Anxiety", "Sleep Problems", "Energy Levels", "Skin Issues"]
  },
  {
    id: 2,
    question: "How would you describe your eating habits?",
    options: ["Regular meals", "Irregular eating", "Fast food often", "Healthy home cooked", "Snacking frequently", "Skipping meals"]
  },
  {
    id: 3,
    question: "What's your typical sleep pattern?",
    options: ["Early to bed, early to rise", "Late sleeper", "Irregular sleep", "Light sleeper", "Heavy sleeper", "Frequent wake-ups"]
  },
  {
    id: 4,
    question: "How do you typically react to stress?",
    options: ["Get anxious quickly", "Become irritable", "Withdraw from others", "Overeat", "Lose appetite", "Stay calm"]
  },
  {
    id: 5,
    question: "What's your body type?",
    options: ["Thin/Lean", "Medium build", "Heavy/Large frame", "Athletic", "Varies with diet", "Broad shoulders"]
  },
  {
    id: 6,
    question: "How is your digestion?",
    options: ["Very strong", "Variable", "Weak/Slow", "Irregular", "Gas/Bloating", "Acid reflux"]
  },
  {
    id: 7,
    question: "What's your energy level like?",
    options: ["High energy bursts", "Steady energy", "Low energy", "Energy crashes", "Variable throughout day", "Need caffeine"]
  }
];

export default function SurveyScreen() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [userName, setUserName] = useState('');

  useEffect(() => {
    loadUserName();
  }, []);

  const loadUserName = async () => {
    try {
      const userStr = await AsyncStorage.getItem('currentUser');
      if (userStr) {
        const user = JSON.parse(userStr);
        setUserName(user.name);
      }
    } catch (error) {
      console.error('Failed to load user name:', error);
    }
  };

  const handleAnswer = (answer: string) => {
    setAnswers(prev => ({
      ...prev,
      [surveyQuestions[currentQuestion].id]: answer
    }));
  };

  const goNext = () => {
    if (currentQuestion < surveyQuestions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    } else {
      completeSurvey();
    }
  };

  const goBack = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(prev => prev - 1);
    }
  };

  const completeSurvey = async () => {
    try {
      // Analyze dosha based on answers
      const doshaResult = analyzeDoshaFromAnswers(answers);
      
      await AsyncStorage.setItem('surveyAnswers', JSON.stringify(answers));
      await AsyncStorage.setItem('doshaProfile', JSON.stringify(doshaResult));
      await AsyncStorage.setItem('surveyCompleted', 'true');
      
      router.replace('/(tabs)/dashboard');
    } catch (error) {
      Alert.alert('Error', 'Failed to save survey results');
    }
  };

  const analyzeDoshaFromAnswers = (answers: Record<number, string>) => {
    // Simple dosha analysis logic
    let vata = 0, pitta = 0, kapha = 0;
    
    Object.values(answers).forEach(answer => {
      if (answer.includes('anxious') || answer.includes('Irregular') || answer.includes('Variable') || answer.includes('Thin')) {
        vata++;
      } else if (answer.includes('irritable') || answer.includes('Strong') || answer.includes('Athletic') || answer.includes('Medium')) {
        pitta++;
      } else if (answer.includes('calm') || answer.includes('Heavy') || answer.includes('Slow') || answer.includes('Steady')) {
        kapha++;
      }
    });

    const dominant = vata > pitta && vata > kapha ? 'Vata' : 
                   pitta > kapha ? 'Pitta' : 'Kapha';

    return {
      dominant,
      scores: { vata, pitta, kapha },
      description: getDoshaDescription(dominant)
    };
  };

  const getDoshaDescription = (dosha: string) => {
    switch (dosha) {
      case 'Vata': return 'You are creative and energetic but may need grounding and routine.';
      case 'Pitta': return 'You are focused and determined but may need cooling and moderation.';
      case 'Kapha': return 'You are stable and nurturing but may need stimulation and movement.';
      default: return 'Balanced constitution with mixed characteristics.';
    }
  };

  const currentQuestionData = surveyQuestions[currentQuestion];
  const selectedAnswer = answers[currentQuestionData.id];
  const progress = ((currentQuestion + 1) / surveyQuestions.length) * 100;

  return (
    <LinearGradient colors={['#f2e8df', '#e6ccb2']} style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Welcome, {userName}!</Text>
        <Text style={styles.subtitle}>Let's understand your unique constitution</Text>
        
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${progress}%` }]} />
          </View>
          <Text style={styles.progressText}>{currentQuestion + 1}/{surveyQuestions.length}</Text>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.questionContainer}>
          <Text style={styles.question}>{currentQuestionData.question}</Text>
          
          <View style={styles.optionsContainer}>
            {currentQuestionData.options.map((option, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.optionButton,
                  selectedAnswer === option && styles.selectedOption
                ]}
                onPress={() => handleAnswer(option)}
              >
                <Text style={[
                  styles.optionText,
                  selectedAnswer === option && styles.selectedOptionText
                ]}>
                  {option}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>

      <View style={styles.navigationContainer}>
        <TouchableOpacity
          style={[styles.navButton, currentQuestion === 0 && styles.navButtonDisabled]}
          onPress={goBack}
          disabled={currentQuestion === 0}
        >
          <ChevronLeft size={20} color={currentQuestion === 0 ? '#a0856b' : '#6c412f'} />
          <Text style={[styles.navButtonText, currentQuestion === 0 && styles.navButtonTextDisabled]}>
            Back
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.navButton, styles.nextButton, !selectedAnswer && styles.navButtonDisabled]}
          onPress={goNext}
          disabled={!selectedAnswer}
        >
          <Text style={[styles.navButtonText, styles.nextButtonText, !selectedAnswer && styles.navButtonTextDisabled]}>
            {currentQuestion === surveyQuestions.length - 1 ? 'Complete' : 'Next'}
          </Text>
          <ChevronRight size={20} color={!selectedAnswer ? '#a0856b' : '#f2e8df'} />
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 60,
  },
  header: {
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#6c412f',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#8b6f47',
    textAlign: 'center',
    marginBottom: 24,
  },
  progressContainer: {
    alignItems: 'center',
    gap: 8,
  },
  progressBar: {
    width: '100%',
    height: 8,
    backgroundColor: 'rgba(108, 65, 47, 0.2)',
    borderRadius: 4,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#6c412f',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    color: '#8b6f47',
    fontWeight: '500',
  },
  content: {
    flex: 1,
  },
  questionContainer: {
    flex: 1,
  },
  question: {
    fontSize: 22,
    fontWeight: '600',
    color: '#6c412f',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 30,
  },
  optionsContainer: {
    gap: 12,
  },
  optionButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedOption: {
    backgroundColor: '#6c412f',
    borderColor: '#6c412f',
  },
  optionText: {
    fontSize: 16,
    color: '#6c412f',
    textAlign: 'center',
    fontWeight: '500',
  },
  selectedOptionText: {
    color: '#f2e8df',
  },
  navigationContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 24,
  },
  navButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    gap: 8,
  },
  navButtonDisabled: {
    opacity: 0.5,
  },
  nextButton: {
    backgroundColor: '#6c412f',
  },
  navButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6c412f',
  },
  nextButtonText: {
    color: '#f2e8df',
  },
  navButtonTextDisabled: {
    color: '#a0856b',
  },
});