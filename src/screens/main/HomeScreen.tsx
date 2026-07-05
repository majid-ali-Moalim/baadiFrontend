import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  StatusBar,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// Mock data for testing
const mockItems = [
  {
    id: 1,
    title: 'iPhone 13 Pro',
    description: 'Lost my iPhone 13 Pro near the park. It has a blue case.',
    location: 'Central Park',
    category: 'Electronics',
    status: 'Lost' as const,
    userName: 'John Doe',
    createdAt: '2024-01-15',
    likeCount: 5,
    commentCount: 2,
    requestCount: 1,
    isLikedByCurrentUser: false,
    isRequestedByCurrentUser: false,
    images: [
      {
        id: 1,
        url: 'https://via.placeholder.com/300x200',
        thumbnailUrl: 'https://via.placeholder.com/150x100',
        isPrimary: true,
      },
    ],
  },
  {
    id: 2,
    title: 'Black Wallet',
    description: 'Found a black leather wallet with some cards inside.',
    location: 'Coffee Shop Downtown',
    category: 'Other',
    status: 'Found' as const,
    userName: 'Jane Smith',
    createdAt: '2024-01-14',
    likeCount: 3,
    commentCount: 1,
    requestCount: 0,
    isLikedByCurrentUser: true,
    isRequestedByCurrentUser: false,
    images: [],
  },
  {
    id: 3,
    title: 'Car Keys',
    description: 'Lost my car keys with Toyota emblem. Please contact if found.',
    location: 'Shopping Mall Parking',
    category: 'Keys',
    status: 'Lost' as const,
    userName: 'Mike Johnson',
    createdAt: '2024-01-13',
    likeCount: 8,
    commentCount: 4,
    requestCount: 2,
    isLikedByCurrentUser: false,
    isRequestedByCurrentUser: true,
    images: [
      {
        id: 2,
        url: 'https://via.placeholder.com/300x200',
        thumbnailUrl: 'https://via.placeholder.com/150x100',
        isPrimary: true,
      },
    ],
  },
];

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    paddingTop: 50,
    paddingBottom: 20,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
  },
  filterTabs: {
    flexDirection: 'row',
    backgroundColor: '#F9FAFB',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  filterTab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 16,
  },
  activeFilterTab: {
    borderBottomWidth: 3,
    borderBottomColor: '#7C3AED',
  },
  filterTabText: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 4,
  },
  activeFilterTabText: {
    color: '#7C3AED',
    fontWeight: '700',
  },
  itemCard: {
    marginHorizontal: 20,
    marginVertical: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    paddingBottom: 12,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  profileImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    marginRight: 8,
  },
  itemDate: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  lostBadge: {
    backgroundColor: '#FEE2E2',
  },
  foundBadge: {
    backgroundColor: '#D1FAE5',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#7C2D12',
  },
  foundStatusText: {
    color: '#065F46',
  },
  itemContent: {
    paddingHorizontal: 16,
  },
  itemTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
  },
  itemDescription: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
    color: '#4B5563',
  },
  itemImage: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    marginBottom: 12,
  },
  itemMeta: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  metaText: {
    fontSize: 14,
    marginLeft: 4,
    color: '#6B7280',
  },
  itemActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  activeAction: {
    backgroundColor: '#F3F4F6',
  },
  actionText: {
    fontSize: 14,
    marginLeft: 6,
    color: '#6B7280',
  },
  activeActionText: {
    color: '#1F2937',
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    textAlign: 'center',
    paddingHorizontal: 40,
    color: '#6B7280',
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
  },
});

export const HomeScreen = () => {
  const [items, setItems] = useState(mockItems);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'lost' | 'found'>('all');
  const [refreshing, setRefreshing] = useState(false);

  // Filter items based on search and filter
  const filteredItems = items.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = activeFilter === 'all' || item.status.toLowerCase() === activeFilter;
    return matchesSearch && matchesFilter;
  });

  // Handle like toggle
  const handleLike = (itemId: number) => {
    setItems(prev => prev.map(item => {
      if (item.id === itemId) {
        return {
          ...item,
          isLikedByCurrentUser: !item.isLikedByCurrentUser,
          likeCount: item.isLikedByCurrentUser ? item.likeCount - 1 : item.likeCount + 1,
        };
      }
      return item;
    }));
  };

  // Handle request toggle
  const handleRequest = (itemId: number) => {
    setItems(prev => prev.map(item => {
      if (item.id === itemId) {
        return {
          ...item,
          isRequestedByCurrentUser: !item.isRequestedByCurrentUser,
          requestCount: item.isRequestedByCurrentUser ? item.requestCount - 1 : item.requestCount + 1,
        };
      }
      return item;
    }));
  };

  // Get status badge style
  const getStatusBadgeStyle = (status: 'Lost' | 'Found') => {
    return status === 'Lost' ? styles.lostBadge : styles.foundBadge;
  };

  // Get status text style
  const getStatusTextStyle = (status: 'Lost' | 'Found') => {
    return status === 'Lost' ? styles.statusText : [styles.statusText, styles.foundStatusText];
  };

  // Render item card
  const renderItem = ({ item }: { item: typeof mockItems[0] }) => (
    <TouchableOpacity style={styles.itemCard}>
      {/* User info header */}
      <View style={styles.itemHeader}>
        <View style={styles.userInfo}>
          <View style={styles.profileImage}>
            <Ionicons name="person" size={20} color="#6B7280" />
          </View>
          <View>
            <Text style={styles.userName}>{item.userName}</Text>
            <Text style={styles.itemDate}>{item.createdAt}</Text>
          </View>
        </View>
        <View style={[styles.statusBadge, getStatusBadgeStyle(item.status)]}>
          <Text style={getStatusTextStyle(item.status)}>{item.status}</Text>
        </View>
      </View>

      {/* Item content */}
      <View style={styles.itemContent}>
        <Text style={styles.itemTitle}>{item.title}</Text>
        <Text style={styles.itemDescription} numberOfLines={3}>
          {item.description}
        </Text>

        {/* Item image */}
        {item.images.length > 0 && (
          <TouchableOpacity onPress={() => Alert.alert('Image clicked!')}>
            <Text style={styles.itemImage}>[Image Placeholder]</Text>
          </TouchableOpacity>
        )}

        {/* Location and category */}
        <View style={styles.itemMeta}>
          <View style={styles.metaItem}>
            <Ionicons name="location" size={16} color="#6B7280" />
            <Text style={styles.metaText}>{item.location}</Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="pricetag" size={16} color="#6B7280" />
            <Text style={styles.metaText}>{item.category}</Text>
          </View>
        </View>
      </View>

      {/* Action buttons */}
      <View style={styles.itemActions}>
        <TouchableOpacity
          style={[styles.actionButton, item.isLikedByCurrentUser && styles.activeAction]}
          onPress={() => handleLike(item.id)}
        >
          <Ionicons
            name={item.isLikedByCurrentUser ? "heart" : "heart-outline"}
            size={20}
            color={item.isLikedByCurrentUser ? "#EF4444" : "#6B7280"}
          />
          <Text style={[styles.actionText, item.isLikedByCurrentUser && styles.activeActionText]}>
            {item.likeCount}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton}>
          <Ionicons name="chatbubble-outline" size={20} color="#6B7280" />
          <Text style={styles.actionText}>{item.commentCount}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, item.isRequestedByCurrentUser && styles.activeAction]}
          onPress={() => handleRequest(item.id)}
        >
          <Ionicons
            name={item.isRequestedByCurrentUser ? "checkmark-circle" : "add-circle-outline"}
            size={20}
            color={item.isRequestedByCurrentUser ? "#10B981" : "#6B7280"}
          />
          <Text style={[styles.actionText, item.isRequestedByCurrentUser && styles.activeActionText]}>
            {item.requestCount}
          </Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  // Pull to refresh
  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#7C3AED" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Baadi</Text>
        <Text style={styles.headerSubtitle}>Lost & Found Community</Text>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color="#6B7280" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search items..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color="#6B7280" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterTabs}>
        {[
          { key: 'all', label: 'All' },
          { key: 'lost', label: 'Lost' },
          { key: 'found', label: 'Found' }
        ].map(filter => (
          <TouchableOpacity
            key={filter.key}
            style={[styles.filterTab, activeFilter === filter.key && styles.activeFilterTab]}
            onPress={() => setActiveFilter(filter.key as 'all' | 'lost' | 'found')}
          >
            <Text style={[styles.filterTabText, activeFilter === filter.key && styles.activeFilterTabText]}>
              {filter.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Items List */}
      <FlatList
        data={filteredItems}
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()}
        refreshing={refreshing}
        onRefresh={onRefresh}
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            <Ionicons name="search" size={64} color="#D1D5DB" />
            <Text style={styles.emptyTitle}>No items found</Text>
            <Text style={styles.emptySubtitle}>
              {searchQuery ? 'Try adjusting your search' : 'No items available'}
            </Text>
          </View>
        )}
      />

      {/* Add Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => Alert.alert('Add new item clicked!')}
      >
        <Ionicons name="add" size={24} color="#FFFFFF" />
      </TouchableOpacity>
    </View>
  );
};

export default HomeScreen;
