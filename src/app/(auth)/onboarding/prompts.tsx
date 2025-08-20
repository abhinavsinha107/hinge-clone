import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  TextInput,
  Modal,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  FadeInDown,
  FadeInUp,
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { useOnboardingStore } from "@/store/onboarding";
import { SafeAreaView } from "react-native-safe-area-context";

const PROMPT_CATEGORIES = [
  {
    id: "personality",
    name: "Personality",
    prompts: [
      { id: "1", text: "The way to win me over is" },
      { id: "8", text: "I'm convinced that" },
      { id: "12", text: "My most irrational fear" },
      { id: "16", text: "We'll get along if" },
      { id: "21", text: "I'm weirdly attracted to" },
      { id: "3", text: "My greatest strength" },
      { id: "62", text: "The one thing you should know about me is" },
    ],
  },
  {
    id: "lifestyle",
    name: "Lifestyle",
    prompts: [
      { id: "10", text: "Typical Sunday" },
      { id: "24", text: "I'm looking for" },
      { id: "15", text: "The hallmark of a good relationship is" },
      { id: "60", text: "My Love Language is" },
      { id: "13", text: "My simple pleasures" },
      { id: "30", text: "To me, relaxation is" },
      { id: "27", text: "I wind down by" },
    ],
  },
  {
    id: "dating",
    name: "Dating & Romance",
    prompts: [
      { id: "7", text: "Dating me is like" },
      { id: "19", text: "I'll fall for you if" },
      { id: "40", text: "The best way to ask me out is by" },
      { id: "41", text: "Together, we could" },
      { id: "22", text: "I want someone who" },
      { id: "20", text: "I'll brag about you to my friends if" },
      { id: "17", text: "We're the same type of weird if" },
    ],
  },
  {
    id: "values",
    name: "Values & Goals",
    prompts: [
      { id: "9", text: "A life goal of mine" },
      { id: "11", text: "This year, I really want to" },
      { id: "23", text: "Something that's non-negotiable for me is" },
      { id: "29", text: "A boundary of mine is" },
      { id: "14", text: "Green flags I look for" },
      { id: "4", text: "I recently discovered that" },
    ],
  },
  {
    id: "fun",
    name: "Fun & Random",
    prompts: [
      { id: "48", text: "Two truths and a lie" },
      { id: "54", text: "My most controversial opinion is" },
      { id: "58", text: "The key to my heart is" },
      { id: "53", text: "The dorkiest thing about me is" },
      { id: "49", text: "Never have I ever" },
      { id: "50", text: "Best travel story" },
      { id: "59", text: "I won't shut up about" },
    ],
  },
  {
    id: "stories",
    name: "Stories & Experiences",
    prompts: [
      { id: "44", text: "Biggest risk I've taken" },
      { id: "45", text: "Most spontaneous thing I've done" },
      { id: "46", text: "My biggest date fail" },
      { id: "47", text: "Weirdest gift I have given or received" },
      { id: "51", text: "Worst idea I've ever had" },
      { id: "52", text: "One thing I'll never do again" },
    ],
  },
];

const PROMPT_SUGGESTIONS: Record<string, string[]> = {
  "1": [
    "Show genuine interest in my passions and hobbies",
    "Make me laugh with clever wordplay and witty banter",
    "Remember the little things I mention in conversation",
    "Be spontaneous and suggest fun adventures",
    "Cook me my favorite meal after a long day",
  ],
  "8": [
    "Life's too short for bad coffee and fake friends",
    "Everyone should travel solo at least once",
    "Dogs can sense good people",
    "The best conversations happen after midnight",
    "Pineapple absolutely belongs on pizza",
  ],
  "12": [
    "Running out of coffee on a Monday morning",
    "Forgetting someone's name right after being introduced",
    "My phone dying when I'm lost in a new city",
    "Birds - they're basically tiny dinosaurs",
    "Commitment... just kidding! Or am I?",
  ],
  "16": [
    "Can appreciate comfortable silence",
    "Are passionate about something in their life",
    "Know when to be serious and when to be silly",
    "Value growth and self-improvement",
    "Can handle my terrible dad jokes",
  ],
  "21": [
    "People who are passionate about their hobbies",
    "A good sense of humor and quick wit",
    "Confidence without arrogance",
    "Someone who can teach me something new",
    "Rolled up sleeves and a genuine smile",
  ],
  "10": [
    "Farmers market, brunch, and a good book in the park",
    "Gym, meal prep, and Netflix with my cat",
    "Sleeping in, pancakes, and exploring new neighborhoods",
    "Beach volleyball and sunset drinks with friends",
    "Church, family lunch, and a afternoon hike",
  ],
  "24": [
    "Values deep conversations over small talk",
    "Is my adventure buddy and couch potato partner",
    "Can be silly with me but knows when to be serious",
    "Challenges me to be my best self",
    "Loves food as much as I do",
  ],
  "15": [
    "Being each other's biggest cheerleader",
    "Comfortable silence and endless laughter",
    "Growing together, not apart",
    "Trust, communication, and really good pizza",
    "When their weird matches your weird",
  ],
  "60": [
    "Quality time - nothing beats undivided attention",
    "Words of affirmation and handwritten notes",
    "Acts of service - actions speak louder than words",
    "Physical touch - I'm definitely a hugger",
    "All of them, but mostly food",
  ],
  "13": [
    "Morning coffee in complete silence",
    "Finding a new favorite song",
    "The smell of rain on warm pavement",
    "Perfectly ripe avocados",
    "When my code works on the first try",
  ],
  "48": [
    "I've traveled to 15 countries, I make the best lasagna, I hate chocolate",
    "I can juggle, I've met a celebrity, I've never broken a bone",
    "I speak 3 languages, I've skydived, I can't swim",
    "I've written a book, I play 5 instruments, I've never had coffee",
    "I've run a marathon, I can't whistle, I've been on TV",
  ],
  "54": [
    "Breakfast food is acceptable at any time of day",
    "Cats are better than dogs (don't @ me)",
    "The book is not always better than the movie",
    "Summer is overrated - give me fall any day",
    "Texting is better than calling",
  ],
  "58": [
    "Good food and even better company",
    "Surprise me with my favorite dessert",
    "Plan a spontaneous adventure",
    "Remember the small details I share",
    "Make me laugh when I'm having a bad day",
  ],
  "53": [
    "I still sleep with a stuffed animal",
    "I organize my bookshelf by color",
    "I have full conversations with my pets",
    "I make sound effects for everything I do",
    "I've watched The Office 12 times",
  ],
  "49": [
    "Been skydiving or bungee jumping",
    "Eaten sushi or tried escargot",
    "Gone on a blind date",
    "Sung karaoke in public",
    "Traveled solo to another country",
  ],
  "3": [
    "My ability to make anyone laugh",
    "I'm incredibly empathetic and a great listener",
    "My determination - I never give up",
    "I can find the silver lining in any situation",
    "My cooking skills are legendary",
  ],
  "62": [
    "I'm actually three kids in a trenchcoat",
    "I quote The Office way too much",
    "I'm secretly a hopeless romantic",
    "I'll always choose adventure over comfort",
    "I believe in love at first sight",
  ],
  "30": [
    "A good book and complete silence",
    "Cooking a elaborate meal from scratch",
    "Long walks with my favorite podcast",
    "Spa day and self-care routine",
    "Doing absolutely nothing and loving it",
  ],
  "27": [
    "Meditation and journaling",
    "A glass of wine and reality TV",
    "Going for a run to clear my head",
    "Calling my best friend",
    "Building something with my hands",
  ],
  "7": [
    "A rollercoaster with a great view",
    "Finding a $20 bill in your pocket",
    "Adopting a puppy together",
    "Sharing dessert at every meal",
    "Having a built-in adventure buddy",
  ],
  "19": [
    "You make me laugh until my stomach hurts",
    "You're kind to waiters and animals",
    "You have your own passions and goals",
    "You can handle my family",
    "You bring me tacos without being asked",
  ],
  "40": [
    "Suggesting a specific plan, not just 'hanging out'",
    "With confidence and a genuine smile",
    "By challenging me to a game of mini golf",
    "With a handwritten note",
    "By cooking me dinner",
  ],
  "41": [
    "Travel the world and eat everything",
    "Start a food truck empire",
    "Adopt all the dogs at the shelter",
    "Learn a new language together",
    "Be that couple everyone loves to hate",
  ],
  "22": [
    "Can match my energy and my nap schedule",
    "Knows what they want in life",
    "Values experiences over things",
    "Can teach me something new",
    "Makes ordinary moments feel special",
  ],
  "20": [
    "You remember the little things",
    "You make me feel like the only person in the room",
    "You can keep up with my sarcasm",
    "You support my dreams",
    "You make the best breakfast",
  ],
  "17": [
    "You also talk to your pets like they're people",
    "You have strong opinions about pizza toppings",
    "You've planned your lottery winnings",
    "You sing in the shower",
    "You have a secret handshake with your best friend",
  ],
  "9": [
    "Write a book about my adventures",
    "Open my own restaurant",
    "Live in another country for a year",
    "Learn to play the piano",
    "Make a positive impact on someone's life",
  ],
  "11": [
    "Learn a new skill every month",
    "Travel to at least 3 new countries",
    "Finally finish that project I started",
    "Say yes to more adventures",
    "Focus on my mental health",
  ],
  "23": [
    "Honesty, even when it's uncomfortable",
    "Respecting each other's alone time",
    "Equal effort in the relationship",
    "Supporting each other's growth",
    "Good communication skills",
  ],
  "29": [
    "I don't text after 10 PM",
    "No phones during meals",
    "I need my Sunday mornings to myself",
    "Respecting when I need space",
    "Being honest about your intentions",
  ],
  "14": [
    "They remember small details about me",
    "They have their own hobbies and interests",
    "They can apologize when wrong",
    "They're kind to service workers",
    "They make me feel safe to be myself",
  ],
  "4": [
    "I'm actually pretty good at cooking",
    "Meditation really does work",
    "I love waking up early",
    "I'm braver than I thought",
    "Therapy is the best investment",
  ],
  "50": [
    "Got lost in Tokyo and found the best ramen shop",
    "Missed my flight and had the best 24 hours",
    "Road tripped with no destination",
    "Learned to surf in Bali",
    "Backpacked through Europe on $50 a day",
  ],
  "59": [
    "My latest Netflix obsession",
    "This amazing restaurant I found",
    "My conspiracy theories",
    "How everyone should try therapy",
    "My pets and their personalities",
  ],
  "44": [
    "Quit my job to follow my passion",
    "Moved to a new city knowing no one",
    "Started my own business",
    "Told someone I loved them first",
    "Went skydiving despite my fear of heights",
  ],
  "45": [
    "Booked a flight the same day",
    "Got a tattoo on vacation",
    "Said yes to a blind date",
    "Entered a dance competition",
    "Drove across the country",
  ],
  "46": [
    "Spilled wine on my white shirt in the first 5 minutes",
    "Took them to a restaurant that was closed",
    "My ex showed up at the same place",
    "Got food poisoning during dinner",
    "Locked my keys in the car",
  ],
  "47": [
    "A singing fish wall mount",
    "A portrait of me as a medieval knight",
    "A pet rock with googly eyes",
    "A coupon book of 'free hugs'",
    "A life-sized cardboard cutout of myself",
  ],
  "51": [
    "Trying to cut my own hair",
    "Texting my ex at 2 AM",
    "Eating gas station sushi",
    "Thinking I could learn guitar in a week",
    "Trying to pet a wild raccoon",
  ],
  "52": [
    "Karaoke after tequila shots",
    "Trust a GPS in a foreign country",
    "Go on a blind date set up by my mom",
    "Eat anything labeled 'world's spiciest'",
    "Try to assemble IKEA furniture alone",
  ],
};

const MINIMUM_PROMPTS = 1;
const MAXIMUM_PROMPTS = 3;

export default function PromptsScreen() {
  const { data, setPrompt, removePrompt, nextStep } = useOnboardingStore();
  const [showPromptPicker, setShowPromptPicker] = useState(false);
  const [editingPrompt, setEditingPrompt] = useState<{
    promptId: string;
    answer: string;
  } | null>(null);
  const [selectedCategory, setSelectedCategory] = useState("personality");
  const buttonScale = useSharedValue(1);

  const prompts = data.prompts || [];
  const isValid = prompts.length >= MINIMUM_PROMPTS;

  const handleContinue = () => {
    if (!isValid) return;

    console.log("Continuing with prompts:", prompts);
    console.log("Total prompts saved:", prompts.length);

    buttonScale.value = withSpring(0.95, {}, () => {
      buttonScale.value = withSpring(1);
    });

    nextStep();
    router.push("/onboarding/interests");
  };

  const handleAddPrompt = () => {
    if (prompts.length >= MAXIMUM_PROMPTS) {
      Alert.alert(
        "Maximum prompts",
        `You can only add up to ${MAXIMUM_PROMPTS} prompts`,
      );
      return;
    }
    setShowPromptPicker(true);
  };

  const handleSelectPrompt = (prompt: { id: string; text: string }) => {
    console.log("Selected prompt:", prompt);
    setEditingPrompt({ promptId: prompt.id, answer: "" });
    setShowPromptPicker(false);
  };

  const handleSaveAnswer = () => {
    if (editingPrompt && editingPrompt.answer.trim()) {
      console.log("Saving prompt answer:", {
        promptId: editingPrompt.promptId,
        answer: editingPrompt.answer,
      });
      setPrompt(editingPrompt.promptId, editingPrompt.answer);
      setEditingPrompt(null);
    }
  };

  const handleRemovePrompt = (promptId: string) => {
    Alert.alert(
      "Remove prompt?",
      "Are you sure you want to remove this prompt?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: () => {
            console.log("Removing prompt:", promptId);
            removePrompt(promptId);
          },
        },
      ],
    );
  };

  const animatedButtonStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: buttonScale.value }],
    };
  });

  // Get prompt text by ID
  const getPromptText = (promptId: string) => {
    for (const category of PROMPT_CATEGORIES) {
      const prompt = category.prompts.find((p) => p.id === promptId);
      if (prompt) return prompt.text;
    }
    return "";
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <StatusBar barStyle="dark-content" />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-1 px-5">
          {/* Header */}
          <Animated.View
            entering={FadeInDown.duration(600).delay(200)}
            className="mt-20"
          >
            <Text className="text-3xl font-playfair-bold text-gray-900">
              Show your personality
            </Text>
            <Text className="text-base text-gray-600 font-poppins-regular mt-2">
              Answer prompts to help others get to know you
            </Text>
          </Animated.View>

          {/* Prompts List */}
          <View className="flex-1 py-8">
            <Animated.View entering={FadeInUp.duration(600).delay(400)}>
              {/* Answered Prompts */}
              {prompts.map((prompt, index) => (
                <Animated.View
                  key={prompt.promptId}
                  entering={FadeIn.duration(300)}
                  exiting={FadeOut.duration(300)}
                  className="mb-4 bg-gradient-to-br from-pink-50 to-rose-50 rounded-2xl p-4"
                >
                  <Text className="text-sm font-poppins-semibold text-pink-900 mb-2">
                    {getPromptText(prompt.promptId)}
                  </Text>
                  <Text className="text-base text-gray-800 font-poppins-regular mb-3">
                    {prompt.answer}
                  </Text>
                  <View className="flex-row justify-between">
                    <TouchableOpacity
                      onPress={() => setEditingPrompt(prompt)}
                      className="flex-row items-center"
                    >
                      <Ionicons name="pencil" size={16} color="#ec4899" />
                      <Text className="text-sm text-pink-600 font-poppins-medium ml-1">
                        Edit
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => handleRemovePrompt(prompt.promptId)}
                      className="flex-row items-center"
                    >
                      <Ionicons
                        name="trash-outline"
                        size={16}
                        color="#ef4444"
                      />
                      <Text className="text-sm text-red-500 font-poppins-medium ml-1">
                        Remove
                      </Text>
                    </TouchableOpacity>
                  </View>
                </Animated.View>
              ))}

              {/* Add Prompt Button */}
              {prompts.length < MAXIMUM_PROMPTS && (
                <TouchableOpacity
                  onPress={handleAddPrompt}
                  className="border-2 border-dashed border-pink-300 rounded-2xl p-6 items-center justify-center bg-pink-50/50"
                >
                  <Ionicons
                    name="add-circle-outline"
                    size={32}
                    color="#ec4899"
                  />
                  <Text className="text-base text-pink-600 font-poppins-semibold mt-2">
                    Add a prompt
                  </Text>
                  <Text className="text-sm text-pink-500 font-poppins-regular">
                    {prompts.length}/{MAXIMUM_PROMPTS} prompts
                  </Text>
                </TouchableOpacity>
              )}

              {/* Tips */}
              <Animated.View
                entering={FadeInUp.duration(600).delay(600)}
                className="bg-blue-50 rounded-xl p-4 mt-6"
              >
                <View className="flex-row items-start mb-3">
                  <Ionicons name="sparkles" size={20} color="#3b82f6" />
                  <Text className="text-sm font-poppins-semibold text-blue-900 ml-2">
                    Tips for great prompts
                  </Text>
                </View>
                <View className="space-y-2">
                  <PromptTip text="Be specific and unique - avoid generic answers" />
                  <PromptTip text="Show your sense of humor if that's your style" />
                  <PromptTip text="Give potential matches something to ask about" />
                  <PromptTip text="Keep it positive and inviting" />
                </View>
              </Animated.View>
            </Animated.View>
          </View>

          {/* Continue Button */}
          <Animated.View
            entering={FadeInUp.duration(600).delay(800)}
            className="mb-8"
          >
            <Animated.View style={animatedButtonStyle}>
              <TouchableOpacity
                onPress={handleContinue}
                disabled={!isValid}
                className="overflow-hidden rounded-full shadow-lg"
                activeOpacity={0.9}
              >
                <LinearGradient
                  colors={
                    isValid ? ["#f43f5e", "#ec4899"] : ["#e5e7eb", "#d1d5db"]
                  }
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  className="px-8 py-4 flex-row items-center justify-center"
                >
                  <Text
                    className={`font-poppins-semibold text-lg ${
                      isValid ? "text-white" : "text-gray-400"
                    }`}
                  >
                    Continue
                  </Text>
                  <Ionicons
                    name="arrow-forward"
                    size={20}
                    color={isValid ? "white" : "#9ca3af"}
                    style={{ marginLeft: 8 }}
                  />
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>

            <Text className="text-xs text-gray-500 text-center mt-4 font-poppins-regular">
              {prompts.length} of {MINIMUM_PROMPTS} required prompt
              {MINIMUM_PROMPTS > 1 ? "s" : ""} answered
            </Text>
          </Animated.View>
        </View>
      </ScrollView>

      {/* Prompt Picker Modal */}
      <Modal
        visible={showPromptPicker}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowPromptPicker(false)}
      >
        <SafeAreaView className="flex-1 bg-white">
          <View className="flex-row items-center justify-between p-4 border-b border-gray-200">
            <TouchableOpacity onPress={() => setShowPromptPicker(false)}>
              <Ionicons name="close" size={24} color="#374151" />
            </TouchableOpacity>
            <Text className="text-lg font-poppins-semibold text-gray-900">
              Choose a prompt
            </Text>
            <View className="w-6" />
          </View>

          {/* Category Tabs */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="border-b border-gray-200"
          >
            {PROMPT_CATEGORIES.map((category) => (
              <TouchableOpacity
                key={category.id}
                onPress={() => setSelectedCategory(category.id)}
                className={`px-6 py-3 ${
                  selectedCategory === category.id
                    ? "border-b-2 border-pink-500"
                    : ""
                }`}
              >
                <Text
                  className={`font-poppins-medium ${
                    selectedCategory === category.id
                      ? "text-pink-600"
                      : "text-gray-600"
                  }`}
                >
                  {category.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Prompts List */}
          <FlatList
            data={
              PROMPT_CATEGORIES.find((c) => c.id === selectedCategory)
                ?.prompts || []
            }
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => {
              const isUsed = prompts.some((p) => p.promptId === item.id);
              return (
                <TouchableOpacity
                  onPress={() => !isUsed && handleSelectPrompt(item)}
                  disabled={isUsed}
                  className={`p-4 border-b border-gray-100 ${
                    isUsed ? "opacity-50" : ""
                  }`}
                >
                  <Text className="text-base text-gray-900 font-poppins-regular">
                    {item.text}
                  </Text>
                  {isUsed && (
                    <Text className="text-sm text-gray-500 font-poppins-regular mt-1">
                      Already used
                    </Text>
                  )}
                </TouchableOpacity>
              );
            }}
          />
        </SafeAreaView>
      </Modal>

      {/* Answer Editor Modal */}
      <Modal
        visible={!!editingPrompt}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setEditingPrompt(null)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          className="flex-1"
        >
          <SafeAreaView className="flex-1 bg-white">
            <View className="flex-row items-center justify-between p-4 border-b border-gray-200">
              <TouchableOpacity onPress={() => setEditingPrompt(null)}>
                <Text className="text-base font-poppins-medium text-gray-600">
                  Cancel
                </Text>
              </TouchableOpacity>
              <Text className="text-lg font-poppins-semibold text-gray-900">
                Your answer
              </Text>
              <TouchableOpacity
                onPress={handleSaveAnswer}
                disabled={!editingPrompt?.answer.trim()}
              >
                <Text
                  className={`text-base font-poppins-semibold ${
                    editingPrompt?.answer.trim()
                      ? "text-pink-600"
                      : "text-gray-400"
                  }`}
                >
                  Save
                </Text>
              </TouchableOpacity>
            </View>

            <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
              <View className="p-4">
                <Text className="text-lg font-poppins-semibold text-gray-900 mb-4">
                  {editingPrompt && getPromptText(editingPrompt.promptId)}
                </Text>

                <TextInput
                  value={editingPrompt?.answer || ""}
                  onChangeText={(text) =>
                    setEditingPrompt((prev) =>
                      prev ? { ...prev, answer: text } : null,
                    )
                  }
                  placeholder="Type your answer here..."
                  placeholderTextColor="#9ca3af"
                  multiline
                  maxLength={150}
                  className="text-base text-gray-800 font-poppins-regular p-4 bg-gray-50 rounded-xl min-h-[120px]"
                  style={{ textAlignVertical: "top" }}
                  autoFocus
                />

                <Text className="text-sm text-gray-500 font-poppins-regular mt-2 text-right">
                  {editingPrompt?.answer.length || 0}/150
                </Text>

                {/* Suggestions Section */}
                {editingPrompt &&
                  PROMPT_SUGGESTIONS[editingPrompt.promptId] && (
                    <Animated.View
                      entering={FadeInUp.duration(400)}
                      className="mt-6"
                    >
                      <View className="flex-row items-center mb-3">
                        <Ionicons
                          name="bulb-outline"
                          size={20}
                          color="#8b5cf6"
                        />
                        <Text className="text-base font-poppins-semibold text-purple-900 ml-2">
                          Need inspiration?
                        </Text>
                      </View>

                      <Text className="text-sm text-gray-600 font-poppins-regular mb-4">
                        Tap any suggestion to use it, or use them as inspiration
                        for your own answer
                      </Text>

                      <View className="space-y-2">
                        {PROMPT_SUGGESTIONS[editingPrompt.promptId].map(
                          (suggestion, index) => (
                            <TouchableOpacity
                              key={index}
                              onPress={() =>
                                setEditingPrompt((prev) =>
                                  prev ? { ...prev, answer: suggestion } : null,
                                )
                              }
                              className="bg-purple-50 border border-purple-200 rounded-xl p-3"
                              activeOpacity={0.7}
                            >
                              <Text className="text-sm text-purple-800 font-poppins-regular">
                                {suggestion}
                              </Text>
                            </TouchableOpacity>
                          ),
                        )}
                      </View>

                      <View className="bg-blue-50 rounded-xl p-4 mt-4">
                        <View className="flex-row items-start">
                          <Ionicons
                            name="information-circle"
                            size={20}
                            color="#3b82f6"
                          />
                          <View className="ml-2 flex-1">
                            <Text className="text-sm font-poppins-semibold text-blue-900 mb-1">
                              Pro tip
                            </Text>
                            <Text className="text-sm text-blue-800 font-poppins-regular">
                              The best answers are authentic and specific to
                              you. Use suggestions as a starting point, then add
                              your personal touch!
                            </Text>
                          </View>
                        </View>
                      </View>
                    </Animated.View>
                  )}
              </View>
            </ScrollView>
          </SafeAreaView>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

function PromptTip({ text }: { text: string }) {
  return (
    <View className="flex-row items-start">
      <Text className="text-blue-600 mr-2">•</Text>
      <Text className="text-sm text-blue-800 font-poppins-regular flex-1">
        {text}
      </Text>
    </View>
  );
}
