import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSubscription } from '@/hooks/useSubscription';

const { width: screenWidth } = Dimensions.get('window');

interface UsageBarProps {
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  label: string;
  used: number;
  limit: number;
  percentage: number;
  onUpgrade?: () => void;
}

const UsageBar: React.FC<UsageBarProps> = ({
  icon,
  iconColor,
  label,
  used,
  limit,
  percentage,
  onUpgrade,
}) => {
  const isUnlimited = limit === Infinity;
  const isAtLimit = !isUnlimited && used >= limit;

  return (
    <View style={styles.usageBarContainer}>
      <View style={styles.usageHeader}>
        <View style={styles.usageIconContainer}>
          <Ionicons name={icon} size={20} color={iconColor} />
        </View>
        <Text style={styles.usageLabel}>{label}</Text>
        <Text style={[styles.usageCount, isAtLimit && styles.usageCountLimit]}>
          {isUnlimited ? '∞' : `${used}/${limit}`}
        </Text>
      </View>

      {!isUnlimited && (
        <View style={styles.progressBarContainer}>
          <View style={styles.progressBarBackground}>
            <LinearGradient
              colors={
                isAtLimit
                  ? ['#EF4444', '#DC2626']
                  : percentage > 75
                  ? ['#F59E0B', '#D97706']
                  : ['#10B981', '#059669']
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.progressBarFill, { width: `${Math.min(100, percentage)}%` }]}
            />
          </View>
        </View>
      )}

      {isAtLimit && onUpgrade && (
        <TouchableOpacity onPress={onUpgrade} style={styles.upgradeHint}>
          <Text style={styles.upgradeHintText}>Limit reached - Upgrade for more</Text>
          <Ionicons name="chevron-forward" size={14} color="#6B7280" />
        </TouchableOpacity>
      )}
    </View>
  );
};

export default function UsageIndicator() {
  const {
    currentTier,
    tierName,
    remainingLikes,
    remainingDislikes,
    remainingDatePublish,
    remainingDateJoin,
    likesUsagePercent,
    dislikesUsagePercent,
    datePublishUsagePercent,
    dateJoinUsagePercent,
    navigateToPricing,
  } = useSubscription();

  const limitations = {
    likes: currentTier === 'free' ? 10 : Infinity,
    dislikes: currentTier === 'free' ? 50 : Infinity,
    datePublish:
      currentTier === 'free' ? 2 :
      currentTier === 'plus' ? 3 :
      currentTier === 'gold' ? 5 : 10,
    dateJoin:
      currentTier === 'free' ? 3 :
      currentTier === 'plus' ? 10 :
      currentTier === 'gold' ? 20 : 50,
  };

  const used = {
    likes: limitations.likes === Infinity ? 0 : limitations.likes - remainingLikes,
    dislikes: limitations.dislikes === Infinity ? 0 : limitations.dislikes - remainingDislikes,
    datePublish: limitations.datePublish - remainingDatePublish,
    dateJoin: limitations.dateJoin - remainingDateJoin,
  };

  const isPremium = currentTier !== 'free';
  const timeframe = currentTier === 'free' ? 'Monthly' : 'Daily';

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.tierBadge}>
          <LinearGradient
            colors={
              currentTier === 'premium' ? ['#8B5CF6', '#7C3AED'] :
              currentTier === 'gold' ? ['#F59E0B', '#D97706'] :
              currentTier === 'plus' ? ['#3B82F6', '#2563EB'] :
              ['#6B7280', '#4B5563']
            }
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.tierBadgeGradient}
          >
            <Text style={styles.tierBadgeText}>{tierName}</Text>
          </LinearGradient>
        </View>
        {currentTier === 'free' && (
          <TouchableOpacity onPress={navigateToPricing} style={styles.upgradeButton}>
            <Text style={styles.upgradeButtonText}>Upgrade</Text>
            <Ionicons name="sparkles" size={14} color="#FFF" />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.usageBars}>
        {currentTier === 'free' && (
          <>
            <UsageBar
              icon="heart"
              iconColor="#EF4444"
              label="Daily Likes"
              used={used.likes}
              limit={limitations.likes}
              percentage={likesUsagePercent}
              onUpgrade={navigateToPricing}
            />
            <UsageBar
              icon="close-circle"
              iconColor="#6B7280"
              label="Daily Dislikes"
              used={used.dislikes}
              limit={limitations.dislikes}
              percentage={dislikesUsagePercent}
              onUpgrade={navigateToPricing}
            />
          </>
        )}

        <UsageBar
          icon="calendar"
          iconColor="#8B5CF6"
          label={`${timeframe} Date Publishing`}
          used={used.datePublish}
          limit={limitations.datePublish}
          percentage={datePublishUsagePercent}
          onUpgrade={currentTier !== 'premium' ? navigateToPricing : undefined}
        />

        <UsageBar
          icon="people"
          iconColor="#10B981"
          label={`${timeframe} Date Joining`}
          used={used.dateJoin}
          limit={limitations.dateJoin}
          percentage={dateJoinUsagePercent}
          onUpgrade={currentTier !== 'premium' ? navigateToPricing : undefined}
        />
      </View>

      {isPremium && (
        <View style={styles.premiumFeatures}>
          <View style={styles.premiumFeatureRow}>
            <Ionicons name="infinite" size={16} color="#10B981" />
            <Text style={styles.premiumFeatureText}>Unlimited Likes & Dislikes</Text>
          </View>
          {currentTier === 'gold' || currentTier === 'premium' ? (
            <View style={styles.premiumFeatureRow}>
              <Ionicons name="eye" size={16} color="#10B981" />
              <Text style={styles.premiumFeatureText}>See Who Liked You</Text>
            </View>
          ) : null}
          {currentTier === 'premium' && (
            <View style={styles.premiumFeatureRow}>
              <Ionicons name="rocket" size={16} color="#10B981" />
              <Text style={styles.premiumFeatureText}>Priority Visibility</Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  tierBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tierBadgeGradient: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  tierBadgeText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  upgradeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#8B5CF6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 4,
  },
  upgradeButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  usageBars: {
    gap: 12,
  },
  usageBarContainer: {
    marginBottom: 12,
  },
  usageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  usageIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  usageLabel: {
    flex: 1,
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
  },
  usageCount: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '600',
  },
  usageCountLimit: {
    color: '#EF4444',
  },
  progressBarContainer: {
    marginTop: 4,
    marginLeft: 40,
  },
  progressBarBackground: {
    height: 6,
    backgroundColor: '#F3F4F6',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  upgradeHint: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    marginLeft: 40,
  },
  upgradeHintText: {
    fontSize: 11,
    color: '#6B7280',
    fontStyle: 'italic',
  },
  premiumFeatures: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  premiumFeatureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  premiumFeatureText: {
    fontSize: 12,
    color: '#10B981',
    fontWeight: '500',
  },
});
