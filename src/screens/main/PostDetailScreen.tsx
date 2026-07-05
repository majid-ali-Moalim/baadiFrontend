import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { apiService, BackendPost } from '../../services/api';
import { SafeAreaWrapper } from '../../components/SafeAreaWrapper';
import { LinearGradient } from 'expo-linear-gradient';

interface PostDetailScreenProps {
  navigation: any;
  route: {
    params: {
      postId: string;
    };
  };
}

export const PostDetailScreen: React.FC<PostDetailScreenProps> = ({
  navigation,
  route
}) => {
  const { theme } = useTheme();
  const [post, setPost] = useState<BackendPost | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPostDetails();
  }, [route.params.postId]);

  const loadPostDetails = async () => {
    try {
      setLoading(true);

      const response = await apiService.getPost(parseInt(route.params.postId));
      if (response.data.success && response.data.data) {
        setPost(response.data.data);
      } else {
        Alert.alert('Error', response.data.message || 'Failed to load post details');
        navigation.goBack();
      }

    } catch (error) {
      console.error('Error loading post:', error);
      Alert.alert('Error', 'Failed to load post details');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const handleContact = () => {
    // TODO: Implement contact functionality
    Alert.alert('Contact', 'Contact functionality will be implemented soon');
  };

  if (loading) {
    return (
      <SafeAreaWrapper>
        <View style={[styles.centerContainer, { backgroundColor: theme.colors.background }]}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={[styles.loadingText, { color: theme.colors.textSecondary }]}>
            Loading post details...
          </Text>
        </View>
      </SafeAreaWrapper>
    );
  }

  if (!post) {
    return (
      <SafeAreaWrapper>
        <View style={[styles.centerContainer, { backgroundColor: theme.colors.background }]}>
          <Ionicons name="alert-circle" size={64} color={theme.colors.textSecondary} />
          <Text style={[styles.errorText, { color: theme.colors.textSecondary }]}>
            Post not found
          </Text>
          <TouchableOpacity
            style={[styles.backButton, { backgroundColor: theme.colors.primary }]}
            onPress={() => navigation.goBack()}
          >
            <Text style={[styles.backButtonText, { color: theme.colors.card }]}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaWrapper>
    );
  }

  return (
    <SafeAreaWrapper>
      <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]}>
        {/* Header */}
        <LinearGradient colors={[theme.colors.primary, theme.colors.primaryDark]} style={styles.header}>
          <View style={styles.headerContent}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Post Details</Text>
            <View style={styles.headerSpacer} />
          </View>
        </LinearGradient>

        {/* Post Content */}
        <View style={[styles.content, { backgroundColor: theme.colors.card }]}>
          {/* User Info */}
          <View style={styles.userSection}>
            <View style={styles.userInfo}>
              <Image
                source={
                  post.userProfileImage
                    ? { uri: post.userProfileImage }
                    : undefined
                }
                style={styles.userAvatar}
              />
              {!post.userProfileImage && (
                <View style={[styles.userAvatar, styles.avatarPlaceholder]}>
                  <Ionicons name="person" size={20} color="#6B7280" />
                </View>
              )}
              <View>
                <Text style={[styles.username, { color: theme.colors.text }]}>
                  {post.userName}
                </Text>
                <Text style={[styles.postDate, { color: theme.colors.textSecondary }]}>
                  {new Date(post.createdAt).toLocaleDateString()}
                </Text>
              </View>
            </View>
            {post.isVerified && (
              <Ionicons name="checkmark-circle" size={20} color="#10B981" />
            )}
          </View>

          {/* Status Badge */}
          <View style={[
            styles.statusBadge,
            post.status === 'Lost' ? styles.lostBadge : styles.foundBadge
          ]}>
            <Text style={[styles.statusText, { color: 'white' }]}>
              {post.status} Item
            </Text>
          </View>

          {/* Post Title */}
          <Text style={[styles.title, { color: theme.colors.text }]}>
            {post.title}
          </Text>

          {/* Post Description */}
          <Text style={[styles.description, { color: theme.colors.textSecondary }]}>
            {post.description}
          </Text>

          {/* Post Meta */}
          <View style={styles.metaContainer}>
            <View style={styles.metaItem}>
              <Ionicons name="location" size={16} color={theme.colors.textSecondary} />
              <Text style={[styles.metaText, { color: theme.colors.textSecondary }]}>
                {post.location}
              </Text>
            </View>
            <View style={styles.metaItem}>
              <Ionicons name="pricetag" size={16} color={theme.colors.textSecondary} />
              <Text style={[styles.metaText, { color: theme.colors.textSecondary }]}>
                {post.category}
              </Text>
            </View>
          </View>

          {/* Stats */}
          <View style={styles.statsContainer}>
            <Text style={[styles.statText, { color: theme.colors.textSecondary }]}>
              👍 {post.likeCount} likes
            </Text>
            <Text style={[styles.statText, { color: theme.colors.textSecondary }]}>
              💬 {post.commentCount} comments
            </Text>
          </View>
        </View>

        {/* Contact Button */}
        <View style={styles.contactSection}>
          <TouchableOpacity
            style={[styles.contactButton, { backgroundColor: theme.colors.primary }]}
            onPress={handleContact}
          >
            <Ionicons name="chatbubble" size={20} color="#FFFFFF" />
            <Text style={[styles.contactButtonText, { color: theme.colors.card }]}>
              Contact {post.status === 'Lost' ? 'Finder' : 'Owner'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
  errorText: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 24,
  },
  backButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    paddingTop: 50,
    paddingBottom: 20,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  headerSpacer: {
    flex: 1,
  },
  content: {
    margin: 16,
    padding: 20,
    borderRadius: 12,
  },
  userSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  userAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  avatarPlaceholder: {
    backgroundColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  username: {
    fontSize: 16,
    fontWeight: '600',
  },
  postDate: {
    fontSize: 14,
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    alignSelf: 'flex-start',
  },
  lostBadge: {
    backgroundColor: '#EF4444',
  },
  foundBadge: {
    backgroundColor: '#10B981',
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 12,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 20,
  },
  metaContainer: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 24,
  },
  metaText: {
    fontSize: 14,
    marginLeft: 4,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statText: {
    fontSize: 14,
  },
  contactSection: {
    padding: 16,
  },
  contactButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
  },
  contactButtonText: {
    fontSize: 18,
    fontWeight: '700',
    marginLeft: 8,
  },
});

export default PostDetailScreen;
