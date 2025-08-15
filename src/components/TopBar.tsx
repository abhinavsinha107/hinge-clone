import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSubscription } from '@/hooks/useSubscription';
import { router } from 'expo-router';

interface TopBarProps {
  title?: string;
  subtitle?: string;
  showUpgrade?: boolean;
  rightElement?: React.ReactNode;
}

export default function TopBar({
  title,
  subtitle,
  showUpgrade = true,
  rightElement
}: TopBarProps) {
  const { currentTier, navigateToPricing } = useSubscription();

  const shouldShowUpgrade = showUpgrade && currentTier === 'free';

  return (
    <View style={styles.container}>
      <View style={styles.leftContent}>
        {title && (
          <View>
            <Text style={styles.title}>{title}</Text>
            {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
          </View>
        )}
      </View>

      <View style={styles.rightContent}>
        {shouldShowUpgrade && (
          <TouchableOpacity
            onPress={navigateToPricing}
            style={styles.upgradeButton}
            activeOpacity={0.8}
          >
            <Ionicons name="sparkles" size={14} color="#FFF" />
            <Text style={styles.upgradeButtonText}>Upgrade</Text>
          </TouchableOpacity>
        )}
        {rightElement}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
  },
  leftContent: {
    flex: 1,
    marginRight: 12,
  },
  rightContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
  upgradeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#8B5CF6',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
    shadowColor: '#8B5CF6',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  upgradeButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});
