import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Image, TextInput, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Heart, MessageCircle, Share, Plus, Camera, Video, Phone, Users, Sparkles } from 'lucide-react-native';
import Svg, { Circle, Line } from 'react-native-svg';

interface Post {
  id: string;
  user: {
    name: string;
    avatar: string;
    userType: 'Verified Practitioner' | 'Verified Vendor' | 'Community Member';
  };
  content: string;
  image?: string;
  likes: number;
  comments: number;
  time: string;
  tags?: string[];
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

// Initial dummy posts
const initialPosts: Post[] = [
  {
    id: '1',
    user: { name: 'Dr. Priya Ayurveda', avatar: 'https://images.pexels.com/photos/5327580/pexels-photo-5327580.jpeg?w=100&h=100&fit=crop', userType: 'Verified Practitioner' },
    content: 'Morning ritual: Start your day with warm water and lemon to kindle your digestive fire 🔥',
    image: 'https://images.pexels.com/photos/1414651/pexels-photo-1414651.jpeg?w=400&h=300&fit=crop',
    likes: 234,
    comments: 45,
    time: '2h ago',
    tags: ['morning-ritual', 'vata-balancing']
  },
  {
    id: '2',
    user: { name: 'Wellness Mama', avatar: 'https://images.pexels.com/photos/3823495/pexels-photo-3823495.jpeg?w=100&h=100&fit=crop', userType: 'Community Member' },
    content: 'My Vata-balancing dinner tonight! Warm spiced lentils with ghee. Feeling so grounded ✨',
    likes: 89,
    comments: 12,
    time: '4h ago',
    tags: ['dinner', 'vata-balancing']
  }
];

export default function SocialScreen() {
  const [activeTab, setActiveTab] = useState<'feed' | 'connect'>('feed');
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [newPostImage, setNewPostImage] = useState<string | null>(null);
  const [newPostCaption, setNewPostCaption] = useState('');
  const [loadingMore, setLoadingMore] = useState(false);

  // Pick image from gallery
  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
    });
    if (!result.canceled) {
      setNewPostImage(result.assets[0].uri);
    }
  };

  // Add new post
  const addPost = () => {
    if (!newPostCaption && !newPostImage) {
      Alert.alert('Error', 'Add a caption or image to post!');
      return;
    }
    const newPost: Post = {
      id: Date.now().toString(),
      user: { name: 'You', avatar: '', userType: 'Community Member' },
      content: newPostCaption,
      image: newPostImage || undefined,
      likes: 0,
      comments: 0,
      time: 'Just now',
    };
    setPosts([newPost, ...posts]);
    setNewPostCaption('');
    setNewPostImage(null);
  };

  // Infinite scroll simulation: load more dummy posts
  const loadMorePosts = () => {
    if (loadingMore) return;
    setLoadingMore(true);
    setTimeout(() => {
      const morePosts: Post[] = [
        {
          id: Date.now().toString(),
          user: { name: 'New User', avatar: '', userType: 'Community Member' },
          content: 'This is a newly loaded post via infinite scroll.',
          likes: Math.floor(Math.random() * 20),
          comments: Math.floor(Math.random() * 5),
          time: '1h ago',
        },
      ];
      setPosts([...posts, ...morePosts]);
      setLoadingMore(false);
    }, 1500);
  };

  const renderPost = (post: Post) => (
    <View key={post.id} style={styles.postCard}>
      <View style={styles.postHeader}>
        {post.user.avatar ? (
          <Image source={{ uri: post.user.avatar }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, { backgroundColor: '#e6ccb2' }]} />
        )}
        <View style={styles.userDetails}>
          <View style={styles.nameContainer}>
            <Text style={styles.userName}>{post.user.name}</Text>
            {post.user.userType === 'Verified Practitioner' && (
              <View style={styles.practitionerBadge}>
                <Text style={styles.badgeText}>PRACTITIONER</Text>
              </View>
            )}
            {post.user.userType === 'Verified Vendor' && (
              <View style={styles.vendorBadge}>
                <Text style={styles.badgeText}>VENDOR</Text>
              </View>
            )}
          </View>
          <Text style={styles.postTime}>{post.time}</Text>
        </View>
      </View>
      
      <Text style={styles.postContent}>{post.content}</Text>
      
      {post.image && (
        <Image source={{ uri: post.image }} style={styles.postImage} />
      )}
      
      {post.tags && post.tags.length > 0 && (
        <View style={styles.tagsContainer}>
          {post.tags.map((tag, i) => (
            <View key={i} style={styles.tag}>
              <Text style={styles.tagText}>#{tag}</Text>
            </View>
          ))}
        </View>
      )}
      
      <View style={styles.postActions}>
        <TouchableOpacity style={styles.actionButton} activeOpacity={0.7}>
          <Heart size={20} color="#d4722b" strokeWidth={2} />
          <Text style={styles.actionCount}>{post.likes}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton} activeOpacity={0.7}>
          <MessageCircle size={20} color="#6b8e23" strokeWidth={2} />
          <Text style={styles.actionCount}>{post.comments}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton} activeOpacity={0.7}>
          <Share size={20} color="#8b5a3c" strokeWidth={2} />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <ScrollView 
        showsVerticalScrollIndicator={false}
        onScroll={({ nativeEvent }) => {
          if (activeTab === 'feed') {
            const bottom = nativeEvent.layoutMeasurement.height + nativeEvent.contentOffset.y >= nativeEvent.contentSize.height - 20;
            if (bottom) loadMorePosts();
          }
        }}
      >
        {/* Header Section with Brown Background */}
        <View style={styles.headerSection}>
          <MandalaSvg />
          
          <View style={styles.headerContent}>
            <View style={styles.headerRow}>
              <Users size={24} color="#b8956a" strokeWidth={2} />
              <Text style={styles.headerSubtitle}>समुदाय</Text>
            </View>
            
            <Text style={styles.headerTitle}>Ayurveda Community</Text>
            
            <View style={styles.statsRow}>
              <View style={styles.statBadge}>
                <Text style={styles.statValue}>1.2K</Text>
                <Text style={styles.statLabel}>Members</Text>
              </View>
              <View style={styles.statBadge}>
                <Text style={styles.statValue}>48</Text>
                <Text style={styles.statLabel}>Active Today</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Main Content */}
        <View style={styles.mainContent}>
          {/* Tab Bar */}
          <View style={styles.tabCard}>
            <TouchableOpacity 
              style={[styles.tab, activeTab === 'feed' && styles.activeTab]} 
              onPress={() => setActiveTab('feed')}
              activeOpacity={0.7}
            >
              <Text style={[styles.tabText, activeTab === 'feed' && styles.activeTabText]}>
                Feed
              </Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.tab, activeTab === 'connect' && styles.activeTab]} 
              onPress={() => setActiveTab('connect')}
              activeOpacity={0.7}
            >
              <Text style={[styles.tabText, activeTab === 'connect' && styles.activeTabText]}>
                Connect
              </Text>
            </TouchableOpacity>
          </View>

          {activeTab === 'feed' ? (
            <>
              {/* Create Post Card */}
              <View style={styles.createPostCard}>
                <View style={styles.cardHeaderRow}>
                  <View style={styles.createIconContainer}>
                    <Sparkles size={20} color="#d4722b" />
                  </View>
                  <Text style={styles.cardTitle}>Share Your Journey</Text>
                </View>
                
                <TextInput
                  placeholder="What's on your wellness journey today?"
                  placeholderTextColor="#8b5a42"
                  value={newPostCaption}
                  onChangeText={setNewPostCaption}
                  style={styles.createPostInput}
                  multiline
                />
                
                {newPostImage && (
                  <Image source={{ uri: newPostImage }} style={styles.newPostImage} />
                )}
                
                <View style={styles.createPostActions}>
                  <TouchableOpacity 
                    style={styles.createPostButton} 
                    onPress={pickImage}
                    activeOpacity={0.7}
                  >
                    <View style={styles.createButtonIcon}>
                      <Camera size={18} color="#6b8e23" />
                    </View>
                    <Text style={styles.createPostButtonText}>Add Photo</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity 
                    style={styles.postButton} 
                    onPress={addPost}
                    activeOpacity={0.7}
                  >
                    <Plus size={18} color="white" strokeWidth={2.5} />
                    <Text style={styles.postButtonText}>Post</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Posts */}
              {posts.map(renderPost)}
              
              {loadingMore && (
                <View style={styles.loadingContainer}>
                  <Text style={styles.loadingText}>Loading more posts...</Text>
                </View>
              )}
            </>
          ) : (
            <>
              {/* Connect Card */}
              <View style={styles.connectCard}>
                <View style={styles.cardHeaderRow}>
                  <View style={styles.connectIconContainer}>
                    <Users size={20} color="#6b8e23" />
                  </View>
                  <Text style={styles.cardTitle}>Connect with Community</Text>
                </View>
                
                <Text style={styles.connectDescription}>
                  Engage with practitioners, vendors, and fellow wellness seekers through various channels.
                </Text>
                
                <View style={styles.connectionGrid}>
                  <TouchableOpacity style={styles.connectionOption} activeOpacity={0.7}>
                    <View style={styles.connectionIconContainer}>
                      <MessageCircle size={24} color="#6b8e23" strokeWidth={2} />
                    </View>
                    <Text style={styles.connectionLabel}>Chat</Text>
                    <Text style={styles.connectionSubtext}>Direct messages</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity style={styles.connectionOption} activeOpacity={0.7}>
                    <View style={styles.connectionIconContainer}>
                      <Phone size={24} color="#d4722b" strokeWidth={2} />
                    </View>
                    <Text style={styles.connectionLabel}>Audio Call</Text>
                    <Text style={styles.connectionSubtext}>Voice connect</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity style={styles.connectionOption} activeOpacity={0.7}>
                    <View style={styles.connectionIconContainer}>
                      <Video size={24} color="#8b5a3c" strokeWidth={2} />
                    </View>
                    <Text style={styles.connectionLabel}>Video Call</Text>
                    <Text style={styles.connectionSubtext}>Face to face</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Community Guidelines */}
              <View style={styles.guidelinesCard}>
                <Text style={styles.guidelinesTitle}>Community Guidelines</Text>
                <View style={styles.guidelineItem}>
                  <Text style={styles.guidelineBullet}>•</Text>
                  <Text style={styles.guidelineText}>
                    Share authentic wellness experiences and traditional wisdom
                  </Text>
                </View>
                <View style={styles.guidelineItem}>
                  <Text style={styles.guidelineBullet}>•</Text>
                  <Text style={styles.guidelineText}>
                    Respect diverse Ayurvedic practices and interpretations
                  </Text>
                </View>
                <View style={styles.guidelineItem}>
                  <Text style={styles.guidelineBullet}>•</Text>
                  <Text style={styles.guidelineText}>
                    Support and encourage fellow community members
                  </Text>
                </View>
              </View>
            </>
          )}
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
    marginBottom: 16,
    letterSpacing: -0.5,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 16,
  },
  statBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 11,
    color: '#e6ccb2',
  },
  mainContent: {
    marginTop: -70,
    paddingHorizontal: 24,
    paddingBottom: 100,
    zIndex: 2,
  },
  tabCard: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 6,
    marginBottom: 20,
    flexDirection: 'row',
    shadowColor: '#6c412f',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 14,
  },
  activeTab: {
    backgroundColor: '#6c412f',
  },
  tabText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#8b5a42',
  },
  activeTabText: {
    color: 'white',
  },
  createPostCard: {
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
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
  },
  createIconContainer: {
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
  createPostInput: {
    fontSize: 15,
    color: '#6c412f',
    backgroundColor: '#f9f6f2',
    borderRadius: 16,
    padding: 16,
    minHeight: 80,
    marginBottom: 12,
    textAlignVertical: 'top',
  },
  newPostImage: {
    width: '100%',
    height: 200,
    borderRadius: 16,
    marginBottom: 12,
  },
  createPostActions: {
    flexDirection: 'row',
    gap: 12,
  },
  createPostButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#f0f8e8',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 16,
    flex: 1,
  },
  createButtonIcon: {
    width: 32,
    height: 32,
    backgroundColor: 'white',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  createPostButtonText: {
    fontSize: 14,
    color: '#6c412f',
    fontWeight: '600',
  },
  postButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#6c412f',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 16,
  },
  postButtonText: {
    fontSize: 14,
    color: 'white',
    fontWeight: 'bold',
  },
  postCard: {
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
  postHeader: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: 12,
  },
  userDetails: {
    flex: 1,
  },
  nameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  userName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#6c412f',
  },
  practitionerBadge: {
    backgroundColor: '#6b8e23',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  vendorBadge: {
    backgroundColor: '#d4722b',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 9,
    color: 'white',
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  postTime: {
    fontSize: 13,
    color: '#8b5a42',
  },
  postContent: {
    fontSize: 15,
    color: '#6c412f',
    lineHeight: 22,
    marginBottom: 12,
  },
  postImage: {
    width: '100%',
    height: 240,
    borderRadius: 16,
    marginBottom: 12,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  tag: {
    backgroundColor: '#f9f6f2',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  tagText: {
    fontSize: 12,
    color: '#8b5a42',
    fontWeight: '500',
  },
  postActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#f2e8df',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: '#f9f6f2',
  },
  actionCount: {
    fontSize: 14,
    color: '#6c412f',
    fontWeight: '600',
  },
  loadingContainer: {
    padding: 20,
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 14,
    color: '#8b5a42',
    fontStyle: 'italic',
  },
  connectCard: {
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
  connectIconContainer: {
    width: 40,
    height: 40,
    backgroundColor: '#f0f8e8',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  connectDescription: {
    fontSize: 15,
    color: '#6c412f',
    lineHeight: 22,
    marginBottom: 20,
  },
  connectionGrid: {
    gap: 12,
  },
  connectionOption: {
    backgroundColor: '#f9f6f2',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  connectionIconContainer: {
    width: 56,
    height: 56,
    backgroundColor: 'white',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  connectionLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#6c412f',
    flex: 1,
  },
  connectionSubtext: {
    fontSize: 13,
    color: '#8b5a42',
  },
  guidelinesCard: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 24,
    shadowColor: '#6c412f',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 4,
    borderLeftWidth: 4,
    borderLeftColor: '#6b8e23',
  },
  guidelinesTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#6c412f',
    marginBottom: 16,
  },
  guidelineItem: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  guidelineBullet: {
    fontSize: 18,
    color: '#6b8e23',
    fontWeight: 'bold',
  },
  guidelineText: {
    flex: 1,
    fontSize: 15,
    color: '#6c412f',
    lineHeight: 22,
  },
});