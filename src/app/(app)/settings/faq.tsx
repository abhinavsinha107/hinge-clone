import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '@/hooks/useI18n';
import colors from 'tailwindcss/colors';

interface FAQItem {
  id: string;
  category: string;
  question: string;
  answer: string;
}

const faqData: FAQItem[] = [
  // Account & Profile
  {
    id: '1',
    category: 'Account & Profile',
    question: 'How do I create an account?',
    answer: 'You can create an account using your phone number. Simply enter your number, verify it with the code we send you, and start building your profile.',
  },
  {
    id: '2',
    category: 'Account & Profile',
    question: 'How do I edit my profile?',
    answer: 'Go to your profile tab, then tap on any section you want to edit. You can update your photos, prompts, basic info, and preferences anytime.',
  },
  {
    id: '3',
    category: 'Account & Profile',
    question: 'Can I delete my account?',
    answer: 'Yes, you can delete your account from Settings > Privacy > Delete Account. Please note that this action is permanent and cannot be undone.',
  },
  {
    id: '4',
    category: 'Account & Profile',
    question: 'How many photos can I add?',
    answer: 'You can add up to 6 photos to your profile. We recommend using recent photos that clearly show your face.',
  },

  // Matching & Discovery
  {
    id: '5',
    category: 'Matching & Discovery',
    question: 'How does matching work?',
    answer: 'When you and another person both like each other, it creates a match. You can then start chatting and planning dates together.',
  },
  {
    id: '6',
    category: 'Matching & Discovery',
    question: 'What are the different ways to interact with profiles?',
    answer: 'You can like a profile, comment on specific photos or prompts, or pass. Comments show extra interest and can help start conversations.',
  },
  {
    id: '7',
    category: 'Matching & Discovery',
    question: 'Can I see who liked me?',
    answer: 'Yes, you can see who liked you in the Likes tab. You can then decide whether to match with them or pass.',
  },
  {
    id: '8',
    category: 'Matching & Discovery',
    question: 'How do I unmatch someone?',
    answer: 'Go to your matches, select the conversation, tap on the menu icon, and choose "Unmatch". This will remove the match and conversation.',
  },

  // Dates Feature
  {
    id: '9',
    category: 'Dates',
    question: 'What is the Dates feature?',
    answer: 'The Dates feature allows you to create or join group dates and activities. It\'s a fun way to meet people in a more relaxed, social setting.',
  },
  {
    id: '10',
    category: 'Dates',
    question: 'How do I create a date?',
    answer: 'Go to the Dates tab, tap "Create New Date", choose the type, location, venue, and time. You can set the maximum number of participants.',
  },
  {
    id: '11',
    category: 'Dates',
    question: 'Can I cancel a date I created?',
    answer: 'Yes, you can cancel a date you created from the date details page. Please give participants as much notice as possible.',
  },
  {
    id: '12',
    category: 'Dates',
    question: 'How many people can join a date?',
    answer: 'You can set the maximum number of participants when creating a date, typically between 2-6 people depending on the activity.',
  },

  // Safety & Privacy
  {
    id: '13',
    category: 'Safety & Privacy',
    question: 'How do I report someone?',
    answer: 'You can report a profile by tapping the menu icon on their profile and selecting "Report". Choose the reason and provide details if needed.',
  },
  {
    id: '14',
    category: 'Safety & Privacy',
    question: 'How do I block someone?',
    answer: 'You can block someone from their profile or from a conversation. They won\'t be notified and won\'t be able to see your profile or contact you.',
  },
  {
    id: '15',
    category: 'Safety & Privacy',
    question: 'Is my location visible to others?',
    answer: 'Your exact location is never shared. Only your general area or distance is shown, and you can hide this in privacy settings.',
  },
  {
    id: '16',
    category: 'Safety & Privacy',
    question: 'What is incognito mode?',
    answer: 'Incognito mode lets you browse profiles without appearing in their visitors list. You can enable it in privacy settings.',
  },

  // Messaging
  {
    id: '17',
    category: 'Messaging',
    question: 'Can I message someone without matching?',
    answer: 'No, you need to match with someone before you can send messages. This helps ensure mutual interest and safety.',
  },
  {
    id: '18',
    category: 'Messaging',
    question: 'Can I send photos in chat?',
    answer: 'Yes, you can send photos in your conversations with matches. All content should follow our community guidelines.',
  },
  {
    id: '19',
    category: 'Messaging',
    question: 'What are read receipts?',
    answer: 'Read receipts show when your message has been read. You can disable this feature in privacy settings if you prefer.',
  },

  // Technical
  {
    id: '20',
    category: 'Technical',
    question: 'Why am I not receiving notifications?',
    answer: 'Check your notification settings in the app and your device settings. Make sure notifications are enabled for LoverSpot.',
  },
  {
    id: '21',
    category: 'Technical',
    question: 'How do I change the app language?',
    answer: 'Go to Settings > Language and select your preferred language. The app supports English, French, and Arabic.',
  },
  {
    id: '22',
    category: 'Technical',
    question: 'What should I do if the app crashes?',
    answer: 'Try closing and reopening the app. If the problem persists, try updating the app or contact our support team.',
  },
];

export default function FAQScreen() {
  const { t, isRTL } = useI18n();
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedItems, setExpandedItems] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = ['All', ...Array.from(new Set(faqData.map(item => item.category)))];

  const filteredFAQ = faqData.filter(item => {
    const matchesSearch = item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.answer.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const toggleExpanded = (id: string) => {
    setExpandedItems(prev =>
      prev.includes(id)
        ? prev.filter(item => item !== id)
        : [...prev, id]
    );
  };

  const renderFAQItem = (item: FAQItem) => {
    const isExpanded = expandedItems.includes(item.id);

    return (
      <TouchableOpacity
        key={item.id}
        onPress={() => toggleExpanded(item.id)}
        className="bg-white dark:bg-neutral-800 rounded-xl mb-3 overflow-hidden"
      >
        <View
          className="flex-row items-center justify-between p-4"
          style={{ flexDirection: isRTL ? 'row-reverse' : 'row' }}
        >
          <View className="flex-1 pr-3">
            <Text className="text-base font-medium text-gray-900 dark:text-white">
              {item.question}
            </Text>
            <Text className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              {item.category}
            </Text>
          </View>
          <Ionicons
            name={isExpanded ? 'chevron-up' : 'chevron-down'}
            size={20}
            color={colors.gray[400]}
          />
        </View>
        {isExpanded && (
          <View className="px-4 pb-4 pt-0">
            <View className="h-px bg-gray-100 dark:bg-neutral-700 mb-3" />
            <Text className="text-sm text-gray-700 dark:text-gray-300 leading-6">
              {item.answer}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View className="flex-1 bg-gray-50 dark:bg-neutral-900">
      <Stack.Screen
        options={{
          headerTitle: t('settings.faq'),
          headerBackTitle: t('common.back'),
          headerStyle: {
            backgroundColor: colors.white,
          },
          headerTintColor: colors.black,
          headerShadowVisible: false,
        }}
      />

      <View className="flex-1">
        {/* Search Bar */}
        <View className="px-4 pt-4 pb-2">
          <View className="flex-row items-center bg-white dark:bg-neutral-800 rounded-xl px-3 py-2">
            <Ionicons name="search" size={20} color={colors.gray[400]} />
            <TextInput
              className="flex-1 ml-2 text-base text-gray-900 dark:text-white"
              placeholder={t('faq.searchPlaceholder')}
              placeholderTextColor={colors.gray[400]}
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoCapitalize="none"
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Ionicons name="close-circle" size={20} color={colors.gray[400]} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Category Tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="px-4 py-2"
        >
          {categories.map(category => (
            <TouchableOpacity
              key={category}
              onPress={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-full mr-2 ${
                selectedCategory === category
                  ? 'bg-purple-600'
                  : 'bg-white dark:bg-neutral-800'
              }`}
            >
              <Text
                className={`text-sm font-medium ${
                  selectedCategory === category
                    ? 'text-white'
                    : 'text-gray-700 dark:text-gray-300'
                }`}
              >
                {category}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* FAQ List */}
        <ScrollView
          className="flex-1 px-4 pt-2"
          contentContainerStyle={{ paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
        >
          {filteredFAQ.length > 0 ? (
            filteredFAQ.map(renderFAQItem)
          ) : (
            <View className="flex-1 items-center justify-center py-20">
              <Ionicons name="help-circle-outline" size={48} color={colors.gray[400]} />
              <Text className="text-gray-500 dark:text-gray-400 font-medium mt-3">
                {t('faq.noResults')}
              </Text>
              <Text className="text-gray-400 dark:text-gray-500 text-sm mt-1">
                {t('faq.tryDifferentSearch')}
              </Text>
            </View>
          )}
        </ScrollView>

        {/* Contact Support */}
        <View className="absolute bottom-0 left-0 right-0 bg-white dark:bg-neutral-800 border-t border-gray-200 dark:border-neutral-700 p-4">
          <TouchableOpacity
            className="bg-purple-600 rounded-xl py-3 items-center"
            onPress={() => {/* Navigate to contact support */}}
          >
            <Text className="text-white font-medium text-base">
              {t('faq.stillNeedHelp')}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}
