import React, { useState, useRef, useEffect } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { Send, Sparkles, Leaf, MessageCircle } from 'lucide-react-native';
import Svg, { Circle, Line } from 'react-native-svg';

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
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

export default function ChatScreen() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: 'नमस्ते! I\'m your Ayurvedic wellness assistant. How can I help you on your journey to better health today?',
      isUser: false,
      timestamp: new Date(),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const scrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  }, [messages]);

  const sendMessage = () => {
    if (inputText.trim()) {
      const userMessage: Message = {
        id: Date.now().toString(),
        text: inputText,
        isUser: true,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, userMessage]);
      setInputText('');

      // Simulate bot response
      setTimeout(() => {
        const botResponse: Message = {
          id: (Date.now() + 1).toString(),
          text: generateBotResponse(inputText),
          isUser: false,
          timestamp: new Date(),
        };
        setMessages(prev => [...prev, botResponse]);
      }, 1000);
    }
  };

  const generateBotResponse = (userInput: string): string => {
    const input = userInput.toLowerCase();
    
    if (input.includes('vata') || input.includes('dosha type')) {
      return 'Vata dosha is associated with air and space elements. People with Vata constitution tend to be creative, energetic, and quick-thinking. For balance, focus on warm, grounding foods, regular routines, and calming practices like gentle yoga and meditation.';
    }
    if (input.includes('pitta')) {
      return 'Pitta dosha combines fire and water elements. Pitta types are often ambitious and focused. To maintain balance, favor cooling foods like cucumber and coconut, avoid excessive heat, and practice cooling pranayama like Sheetali breath.';
    }
    if (input.includes('kapha')) {
      return 'Kapha dosha embodies earth and water elements. Kapha individuals are typically calm and nurturing. Balance Kapha with light, warming foods, regular exercise, and energizing practices. Avoid heavy, oily foods and maintain an active lifestyle.';
    }
    if (input.includes('digestion') || input.includes('improve digestion')) {
      return 'For better digestion, I recommend: drinking warm water with lemon in the morning, eating at regular times, avoiding cold drinks with meals, incorporating ginger and cumin in cooking, and practicing mindful eating. Also, a short walk after meals aids digestion significantly.';
    }
    if (input.includes('morning routine') || input.includes('routine')) {
      return 'An ideal Ayurvedic morning routine includes: waking before sunrise, tongue scraping, oil pulling, drinking warm water, self-massage with oil (abhyanga), yoga or light exercise, meditation, and a wholesome breakfast suited to your dosha. Start with 2-3 practices and gradually build.';
    }
    if (input.includes('food') || input.includes('suggest foods')) {
      return 'For Vata: warm, cooked foods like soups, stews, ghee, sweet potatoes, and warm milk. For Pitta: cooling foods like cucumbers, coconut, mint, sweet fruits, and leafy greens. For Kapha: light, warming foods like ginger, legumes, leafy vegetables, and spices. What\'s your dosha type?';
    }
    
    const responses = [
      'That\'s an important aspect of wellness. In Ayurveda, we consider your unique constitution and current state. Can you tell me more about your specific concerns or symptoms?',
      'Based on Ayurvedic principles, balance comes from aligning with nature\'s rhythms. Would you like personalized recommendations for your dosha type?',
      'According to ancient wisdom, the key is understanding your body\'s signals. Let me help you explore natural remedies and lifestyle adjustments that might support your health goals.',
      'Your wellness journey is unique to you. Ayurveda teaches us to honor our individual constitution while maintaining balance. What specific area would you like to focus on - diet, lifestyle, or daily routines?',
    ];
    return responses[Math.floor(Math.random() * responses.length)];
  };

  const quickQuestions = [
    'What is my dosha type?',
    'Suggest foods for Vata balance',
    'How to improve digestion?',
    'Morning routine recommendations',
  ];

  const handleQuickQuestion = (question: string) => {
    const userMessage: Message = {
      id: Date.now().toString(),
      text: question,
      isUser: true,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMessage]);

    setTimeout(() => {
      const botResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: generateBotResponse(question),
        isUser: false,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, botResponse]);
    }, 1000);
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      {/* Header Section */}
      <View style={styles.headerSection}>
        <MandalaSvg />
        
        <View style={styles.headerContent}>
          <View style={styles.botAvatarContainer}>
            <View style={styles.botAvatar}>
              <Leaf size={32} color="#6b8e23" strokeWidth={2.5} />
            </View>
          </View>
          
          <View style={styles.headerRow}>
            <MessageCircle size={20} color="#b8956a" strokeWidth={2} />
            <Text style={styles.headerSubtitle}>आयुर्वेद सहायक</Text>
          </View>
          
          <Text style={styles.headerTitle}>Ayur Assistant</Text>
          <Text style={styles.headerStatus}>Always here to guide you</Text>
        </View>
      </View>

      {/* Messages Section */}
      <ScrollView 
        ref={scrollViewRef}
        style={styles.messagesContainer}
        contentContainerStyle={styles.messagesContent}
        showsVerticalScrollIndicator={false}
      >
        {messages.map((message) => (
          <View
            key={message.id}
            style={[
              styles.messageWrapper,
              message.isUser ? styles.userMessageWrapper : styles.botMessageWrapper,
            ]}
          >
            {!message.isUser && (
              <View style={styles.botIconSmall}>
                <Leaf size={16} color="#6b8e23" strokeWidth={2} />
              </View>
            )}
            
            <View
              style={[
                styles.messageBubble,
                message.isUser ? styles.userMessage : styles.botMessage,
              ]}
            >
              <Text style={styles.messageText}>
                {message.text}
              </Text>
              <Text style={styles.timestamp}>
                {message.timestamp.toLocaleTimeString('en-US', { 
                  hour: '2-digit', 
                  minute: '2-digit' 
                })}
              </Text>
            </View>
          </View>
        ))}

        {/* Quick Questions - Only show initially */}
        {messages.length === 1 && (
          <View style={styles.quickQuestionsCard}>
            <View style={styles.quickQuestionsHeader}>
              <View style={styles.quickIconContainer}>
                <Sparkles size={20} color="#d4722b" />
              </View>
              <Text style={styles.quickQuestionsTitle}>Quick Questions</Text>
            </View>
            
            <View style={styles.quickQuestionsGrid}>
              {quickQuestions.map((question, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.quickQuestionChip}
                  onPress={() => handleQuickQuestion(question)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.quickQuestionText}>{question}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}
      </ScrollView>

      {/* Input Area */}
      <View style={styles.inputContainer}>
        <View style={styles.inputWrapper}>
          <TextInput
            style={styles.textInput}
            value={inputText}
            onChangeText={setInputText}
            placeholder="Ask about Ayurveda, nutrition, lifestyle..."
            placeholderTextColor="#8b5a42"
            multiline
            maxLength={500}
          />
        </View>
        
        <TouchableOpacity
          style={[styles.sendButton, inputText.trim() && styles.sendButtonActive]}
          onPress={sendMessage}
          disabled={!inputText.trim()}
          activeOpacity={0.7}
        >
          <Send size={20} color="white" strokeWidth={2.5} />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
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
    paddingBottom: 40,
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
    alignItems: 'center',
    zIndex: 1,
  },
  botAvatarContainer: {
    marginBottom: 16,
  },
  botAvatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#e6ccb2',
    fontWeight: '500',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  headerStatus: {
    fontSize: 14,
    color: '#e6ccb2',
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    paddingBottom: 10,
  },
  messageWrapper: {
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  userMessageWrapper: {
    justifyContent: 'flex-end',
  },
  botMessageWrapper: {
    justifyContent: 'flex-start',
  },
  botIconSmall: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#f0f8e8',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
    marginBottom: 4,
  },
  messageBubble: {
    maxWidth: '75%',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
  },
  userMessage: {
    backgroundColor: '#6c412f',
    borderBottomRightRadius: 4,
  },
  botMessage: {
    backgroundColor: 'white',
    borderBottomLeftRadius: 4,
    shadowColor: '#6c412f',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#6c412f',
    marginBottom: 4,
  },
  timestamp: {
    fontSize: 11,
    color: '#8b5a42',
    opacity: 0.7,
    alignSelf: 'flex-end',
  },
  quickQuestionsCard: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    marginTop: 10,
    shadowColor: '#6c412f',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 4,
  },
  quickQuestionsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
  },
  quickIconContainer: {
    width: 40,
    height: 40,
    backgroundColor: '#fff4e6',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickQuestionsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#6c412f',
  },
  quickQuestionsGrid: {
    gap: 10,
  },
  quickQuestionChip: {
    backgroundColor: '#f9f6f2',
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#e6ccb2',
  },
  quickQuestionText: {
    fontSize: 14,
    color: '#6c412f',
    fontWeight: '500',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 20,
    paddingVertical: 16,
    paddingBottom: 20,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#e6ccb2',
    gap: 12,
  },
  inputWrapper: {
    flex: 1,
    backgroundColor: '#f9f6f2',
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: '#e6ccb2',
  },
  textInput: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    fontSize: 15,
    color: '#ffff',
    maxHeight: 100,
    minHeight: 48,
  },
  sendButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#b8956a',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#6c412f',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  sendButtonActive: {
    backgroundColor: '#6c412f',
  },
});