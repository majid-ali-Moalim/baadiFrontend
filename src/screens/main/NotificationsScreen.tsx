import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { SafeAreaWrapper } from '../../components/SafeAreaWrapper';
import { Ionicons } from '@expo/vector-icons';

interface NotificationItem {
  id: string;
  type: 'like' | 'comment' | 'request' | 'return' | 'system';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  relatedPostId?: number;
  relatedUserId?: number;
}

interface NotificationsScreenProps {
  navigation: any;
}

export const NotificationsScreen: React.FC<NotificationsScreenProps> = ({ navigation }) => {
  const { theme } = useTheme();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  // Mock data for demonstration - replace with actual API call when backend supports notifications
  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = useCallback(async () => {
    setRefreshing(true);

    // Simulate API call
    setTimeout(() => {
      const mockNotifications: NotificationItem[] = [
        {
          id: '1',
          type: 'like',
          title: 'New Like',
          message: 'John Doe liked your post "Lost Keys"',
          timestamp: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
          read: false,
          relatedPostId: 1,
          relatedUserId: 2,
        },
        {
          id: '2',
          type: 'comment',
          title: 'New Comment',
          message: 'Sarah Smith commented on your post',
          timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
          read: false,
          relatedPostId: 2,
          relatedUserId: 3,
        },
        {
          id: '3',
          type: 'request',
          title: 'Item Request',
          message: 'Mike Johnson requested your lost wallet',
          timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
          read: true,
          relatedPostId: 3,
          relatedUserId: 4,
        },
        {
          id: '4',
          type: 'return',
          title: 'Item Returned',
          message: 'Your lost phone has been returned!',
          timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2), // 2 days ago
          read: true,
          relatedPostId: 4,
          relatedUserId: 5,
        },
        {
          id: '5',
          type: 'system',
          title: 'Account Update',
          message: 'Your account has been verified',
          timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7), // 1 week ago
          read: true,
        },
      ];

      setNotifications(mockNotifications);
      setRefreshing(false);
    }, 1000);
  }, []);

  const markAsRead = (notificationId: string) => {
    setNotifications(prev =>
      prev.map(notif =>
        notif.id === notificationId ? { ...notif, read: true } : notif
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev =>
      prev.map(notif => ({ ...notif, read: true }))
    );
  };

  const handleNotificationPress = (notification: NotificationItem) => {
    markAsRead(notification.id);

    if (notification.relatedPostId) {
      navigation.navigate('PostDetail', { postId: notification.relatedPostId });
    }
  };

  const getNotificationIcon = (type: NotificationItem['type']) => {
    switch (type) {
      case 'like':
        return 'heart';
      case 'comment':
        return 'chatbubble';
      case 'request':
        return 'hand-left';
      case 'return':
        return 'checkmark-circle';
      case 'system':
        return 'information-circle';
      default:
        return 'notifications';
    }
  };

  const getNotificationColor = (type: NotificationItem['type']) => {
    switch (type) {
      case 'like':
        return '#EF4444';
      case 'comment':
        return '#3B82F6';
      case 'request':
        return '#F59E0B';
      case 'return':
        return '#10B981';
      case 'system':
        return '#6B7280';
      default:
        return theme.colors.primary;
    }
  };

  const renderNotification = ({ item }: { item: NotificationItem }) => (
    <TouchableOpacity
      style={[
        styles.notificationCard,
        {
          backgroundColor: theme.colors.card,
          borderLeftColor: getNotificationColor(item.type),
        },
        !item.read && styles.unreadNotification,
      ]}
      onPress={() => handleNotificationPress(item)}
    >
      <View style={styles.notificationIcon}>
        <Ionicons
          name={getNotificationIcon(item.type)}
          size={24}
          color={getNotificationColor(item.type)}
        />
      </View>

      <View style={styles.notificationContent}>
        <View style={styles.notificationHeader}>
          <Text style={[styles.notificationTitle, { color: theme.colors.text }]}>
            {item.title}
          </Text>
          {!item.read && <View style={styles.unreadDot} />}
        </View>

        <Text style={[styles.notificationMessage, { color: theme.colors.textSecondary }]}>
          {item.message}
        </Text>

        <Text style={[styles.notificationTime, { color: theme.colors.textSecondary }]}>
          {formatTimeAgo(item.timestamp)}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));

    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;

    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}h ago`;

    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays}d ago`;

    return date.toLocaleDateString();
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <SafeAreaWrapper>
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        {/* Header */}
        <View style={[styles.header, { backgroundColor: theme.colors.card }]}>
          <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
            Notifications
          </Text>

          {unreadCount > 0 && (
            <TouchableOpacity onPress={markAllAsRead}>
              <Text style={[styles.markAllRead, { color: theme.colors.primary }]}>
                Mark all read ({unreadCount})
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Notifications List */}
        {notifications.length > 0 ? (
          <FlatList
            data={notifications}
            renderItem={renderNotification}
            keyExtractor={(item) => item.id}
            refreshing={refreshing}
            onRefresh={loadNotifications}
          />
        ) : !refreshing ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="notifications-off" size={64} color={theme.colors.textSecondary} />
            <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
              No notifications yet
            </Text>
            <Text style={[styles.emptySubtext, { color: theme.colors.textSecondary }]}>
              You'll see notifications about likes, comments, and requests here
            </Text>
          </View>
        ) : null}

        {refreshing && notifications.length === 0 && (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  markAllRead: {
    fontSize: 14,
    fontWeight: '500',
  },
  notificationCard: {
    flexDirection: 'row',
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 4,
    borderRadius: 12,
    borderLeftWidth: 4,
  },
  unreadNotification: {
    backgroundColor: '#FEF3C7',
  },
  notificationIcon: {
    marginRight: 12,
    justifyContent: 'center',
  },
  notificationContent: {
    flex: 1,
  },
  notificationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EF4444',
  },
  notificationMessage: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 4,
  },
  notificationTime: {
    fontSize: 12,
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
    lineHeight: 20,
  },
});

export default NotificationsScreen;
