import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
  Image,
} from 'react-native';
import Animated, { useSharedValue, useAnimatedScrollHandler } from 'react-native-reanimated';
import { useTheme } from '../../context/ThemeContext';
import { apiService, BackendPost, ItemQueryParams } from '@/services/api';
import { SafeAreaWrapper } from '../../components/SafeAreaWrapper';
import { Ionicons } from '@expo/vector-icons';

interface SearchScreenProps {
  navigation: any;
}

export const SearchScreen: React.FC<SearchScreenProps> = ({ navigation }) => {
  const { theme } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [posts, setPosts] = useState<BackendPost[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [totalResults, setTotalResults] = useState(0);

  // Reanimated scroll value for future animations
  const scrollY = useSharedValue(0);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });

  // Filter states
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<ItemQueryParams>({
    category: '',
    status: '',
    location: '',
    page: 1,
    limit: 20,
  });

  useEffect(() => {
    searchPosts();
  }, [searchQuery, filters.category, filters.status, filters.location]);

  const searchPosts = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
        setCurrentPage(1);
        setFilters({ ...filters, page: 1 });
      } else {
        setLoading(true);
      }

      const queryParams: ItemQueryParams = {
        ...filters,
        search: searchQuery || undefined,
        page: isRefresh ? 1 : currentPage,
      };

      const response = await apiService.getAllPosts(queryParams);

      if (response.data.success && response.data.data) {
        const newPosts = response.data.data.data || [];
        setPosts(isRefresh ? newPosts : [...posts, ...newPosts]);
        setHasMore(newPosts.length === (response.data.data.limit || 20));
        setTotalResults(response.data.data.total || 0);

        if (!isRefresh) {
          setCurrentPage(currentPage + 1);
        }
      } else {
        Alert.alert('Error', response.data.message || 'Failed to search posts');
      }
    } catch (error) {
      console.error('Error searching posts:', error);
      Alert.alert('Error', 'Failed to search posts');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = useCallback(() => {
    searchPosts(true);
  }, [searchQuery, filters.category, filters.status, filters.location]);

  const loadMore = useCallback(() => {
    if (!loading && hasMore && posts.length > 0) {
      searchPosts();
    }
  }, [loading, hasMore, posts.length]);

  const handleFilterChange = (key: keyof ItemQueryParams, value: string) => {
    setFilters({ ...filters, [key]: value, page: 1 });
    setCurrentPage(1);
    setPosts([]);
  };

  const clearFilters = () => {
    setFilters({
      category: '',
      status: '',
      location: '',
      page: 1,
      limit: 20,
    });
    setSearchQuery('');
    setCurrentPage(1);
    setPosts([]);
  };

  const renderPost = ({ item }: { item: BackendPost }) => (
    <TouchableOpacity
      style={[styles.postCard, { backgroundColor: theme.colors.card }]}
      onPress={() => {
        // TODO: Navigate to PostDetail screen when implemented
        Alert.alert(
          'Feature Coming Soon',
          'Post details view will be available in the next update.',
          [{ text: 'OK' }]
        );
      }}
    >
      <View style={styles.postHeader}>
        <View style={styles.userInfo}>
          <Image
            source={
              item.userProfileImage
                ? { uri: item.userProfileImage }
                : undefined
            }
            style={styles.userAvatar}
          />
          {!item.userProfileImage && (
            <View style={[styles.userAvatar, styles.avatarPlaceholder]}>
              <Ionicons name="person" size={16} color="#6B7280" />
            </View>
          )}
          <View>
            <Text style={[styles.username, { color: theme.colors.text }]}>
              {item.userName}
            </Text>
            <Text style={[styles.postDate, { color: theme.colors.textSecondary }]}>
              {new Date(item.createdAt).toLocaleDateString()}
            </Text>
          </View>
        </View>
        {item.isVerified && (
          <Ionicons name="checkmark-circle" size={16} color="#10B981" />
        )}
        {item.isBlueTick && (
          <Ionicons name="checkmark-circle" size={16} color="#3B82F6" />
        )}
      </View>

      <Text style={[styles.postTitle, { color: theme.colors.text }]}>
        {item.title}
      </Text>

      <Text style={[styles.postDescription, { color: theme.colors.textSecondary }]}>
        {item.description.length > 100
          ? `${item.description.substring(0, 100)}...`
          : item.description}
      </Text>

      <View style={styles.postMeta}>
        <Text style={[styles.postLocation, { color: theme.colors.textSecondary }]}>
          📍 {item.location}
        </Text>
        <Text style={[styles.postCategory, { color: theme.colors.textSecondary }]}>
          {item.category}
        </Text>
      </View>

      <View style={styles.postStats}>
        <Text style={[styles.postStat, { color: theme.colors.textSecondary }]}>
          👍 {item.likeCount} likes
        </Text>
        <Text style={[styles.postStat, { color: theme.colors.textSecondary }]}>
          💬 {item.commentCount} comments
        </Text>
        <View style={[styles.statusBadge, item.status === 'Lost' ? styles.lostBadge : styles.foundBadge]}>
          <Text style={[styles.statusText, { color: 'white' }]}>
            {item.status}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaWrapper>
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        {/* Search Header */}
        <View style={[styles.searchHeader, { backgroundColor: theme.colors.card }]}>
          <View style={[styles.searchBar, { backgroundColor: theme.colors.background, borderColor: theme.colors.border }]}>
            <Ionicons name="search" size={20} color={theme.colors.textSecondary} />
            <TextInput
              style={[styles.searchInput, { color: theme.colors.text }]}
              placeholder="Search posts..."
              placeholderTextColor={theme.colors.textSecondary}
              value={searchQuery}
              onChangeText={setSearchQuery}
              onSubmitEditing={() => searchPosts(true)}
            />
          </View>

          <TouchableOpacity
            style={[styles.filterButton, { backgroundColor: showFilters ? theme.colors.primary : theme.colors.background, borderColor: theme.colors.border }]}
            onPress={() => setShowFilters(!showFilters)}
          >
            <Ionicons
              name="filter"
              size={20}
              color={showFilters ? 'white' : theme.colors.textSecondary}
            />
          </TouchableOpacity>
        </View>

        {/* Filters */}
        {showFilters && (
          <View style={[styles.filtersContainer, { backgroundColor: theme.colors.card }]}>
            <View style={styles.filterRow}>
              <TextInput
                style={[styles.filterInput, { backgroundColor: theme.colors.background, color: theme.colors.text, borderColor: theme.colors.border }]}
                placeholder="Category"
                placeholderTextColor={theme.colors.textSecondary}
                value={filters.category}
                onChangeText={(text) => handleFilterChange('category', text)}
              />
              <TextInput
                style={[styles.filterInput, { backgroundColor: theme.colors.background, color: theme.colors.text, borderColor: theme.colors.border }]}
                placeholder="Location"
                placeholderTextColor={theme.colors.textSecondary}
                value={filters.location}
                onChangeText={(text) => handleFilterChange('location', text)}
              />
            </View>

            <View style={styles.filterRow}>
              <TouchableOpacity
                style={[
                  styles.filterChip,
                  filters.status === 'Lost' && { backgroundColor: theme.colors.primary },
                  { borderColor: theme.colors.border }
                ]}
                onPress={() => handleFilterChange('status', filters.status === 'Lost' ? '' : 'Lost')}
              >
                <Text style={[
                  styles.filterChipText,
                  { color: filters.status === 'Lost' ? 'white' : theme.colors.textSecondary }
                ]}>
                  Lost
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.filterChip,
                  filters.status === 'Found' && { backgroundColor: theme.colors.primary },
                  { borderColor: theme.colors.border }
                ]}
                onPress={() => handleFilterChange('status', filters.status === 'Found' ? '' : 'Found')}
              >
                <Text style={[
                  styles.filterChipText,
                  { color: filters.status === 'Found' ? 'white' : theme.colors.textSecondary }
                ]}>
                  Found
                </Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[styles.clearButton, { borderColor: theme.colors.primary }]}
              onPress={clearFilters}
            >
              <Text style={[styles.clearButtonText, { color: theme.colors.primary }]}>
                Clear Filters
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Results Count */}
        {!loading && posts.length > 0 && (
          <View style={[styles.resultsHeader, { backgroundColor: theme.colors.card }]}>
            <Text style={[styles.resultsText, { color: theme.colors.textSecondary }]}>
              {totalResults} results found
            </Text>
          </View>
        )}

        {/* Posts List */}
        {posts.length > 0 ? (
          <Animated.FlatList
            data={posts}
            renderItem={renderPost}
            keyExtractor={(item) => item.id.toString()}
            onEndReached={loadMore}
            onEndReachedThreshold={0.5}
            onScroll={scrollHandler}
            removeClippedSubviews={false}
            ListFooterComponent={
              loading && hasMore ? (
                <View style={styles.loadingFooter}>
                  <ActivityIndicator size="small" color={theme.colors.primary} />
                  <Text style={[styles.loadingText, { color: theme.colors.textSecondary }]}>
                    Loading more...
                  </Text>
                </View>
              ) : null
            }
          />
        ) : !loading ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="search" size={64} color={theme.colors.textSecondary} />
            <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
              No posts found
            </Text>
            <Text style={[styles.emptySubtext, { color: theme.colors.textSecondary }]}>
              Try adjusting your search or filters
            </Text>
          </View>
        ) : null}

        {loading && posts.length === 0 && (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Text style={[styles.loadingText, { color: theme.colors.textSecondary }]}>
              Searching posts...
            </Text>
          </View>
        )}
      </View>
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
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
  searchHeader: {
    flexDirection: 'row',
    padding: 16,
    alignItems: 'center',
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
  },
  filterButton: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  filtersContainer: {
    padding: 16,
  },
  filterRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  filterInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginRight: 8,
    fontSize: 16,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    marginRight: 8,
  },
  filterChipText: {
    fontSize: 14,
    fontWeight: '500',
  },
  clearButton: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  clearButtonText: {
    fontSize: 16,
    fontWeight: '500',
  },
  resultsHeader: {
    padding: 16,
    borderBottomWidth: 1,
  },
  resultsText: {
    fontSize: 14,
  },
  postCard: {
    marginHorizontal: 16,
    marginVertical: 8,
    padding: 16,
    borderRadius: 12,
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  userAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 8,
  },
  avatarPlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  username: {
    fontSize: 14,
    fontWeight: '600',
  },
  postDate: {
    fontSize: 12,
    marginTop: 2,
  },
  postTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  postDescription: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  postMeta: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  postLocation: {
    fontSize: 12,
    marginRight: 16,
  },
  postCategory: {
    fontSize: 12,
  },
  postStats: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  postStat: {
    fontSize: 12,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  lostBadge: {
    backgroundColor: '#EF4444',
  },
  foundBadge: {
    backgroundColor: '#10B981',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  loadingFooter: {
    padding: 16,
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    textAlign: 'center',
  },
});

export default SearchScreen;
