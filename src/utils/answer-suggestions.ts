/**
 * Answer Suggestions Service
 * Provides AI-generated answer suggestions for profile prompts
 */

export type AnswerTone =
  | "funny"
  | "serious"
  | "romantic"
  | "creative"
  | "casual";

export interface AnswerSuggestion {
  text: string;
  tone: AnswerTone;
}

export interface PromptSuggestions {
  promptId: number;
  question: string;
  suggestions: AnswerSuggestion[];
}

// Comprehensive answer suggestions for all prompts
export const answerSuggestions: Record<number, AnswerSuggestion[]> = {
  1: [
    // 'The way to win me over is'
    {
      text: "Surprise me with spontaneous adventures and genuine laughs",
      tone: "romantic",
    },
    {
      text: "Good morning texts and remembering the little things I mention",
      tone: "casual",
    },
    { text: "Be yourself, make me laugh, and bring snacks", tone: "funny" },
    {
      text: "Show me your passions and let me see your authentic self",
      tone: "serious",
    },
    {
      text: "Plan creative dates that show you actually listen",
      tone: "creative",
    },
  ],
  2: [
    // 'I go crazy for'
    { text: "Live music, street tacos, and sunset drives", tone: "casual" },
    {
      text: "Deep conversations at 2 AM and morning coffee rituals",
      tone: "romantic",
    },
    { text: "Dogs, pizza, and people who can quote The Office", tone: "funny" },
    {
      text: "Art galleries, vintage markets, and hidden speakeasies",
      tone: "creative",
    },
    {
      text: "Intellectual debates and people who challenge my perspectives",
      tone: "serious",
    },
  ],
  3: [
    // 'My greatest strength'
    { text: "I can make anyone feel comfortable and heard", tone: "serious" },
    { text: "Finding the perfect meme for every situation", tone: "funny" },
    { text: "Turning any moment into an adventure", tone: "creative" },
    {
      text: "My emotional intelligence and ability to connect deeply",
      tone: "romantic",
    },
    {
      text: "Being a reliable friend who shows up when it matters",
      tone: "casual",
    },
  ],
  4: [
    // 'I recently discovered that'
    {
      text: "I'm actually a morning person when I have a reason to wake up",
      tone: "casual",
    },
    {
      text: "Vulnerability is my superpower, not my weakness",
      tone: "serious",
    },
    { text: "I can cook more than just cereal... barely", tone: "funny" },
    {
      text: "Solo traveling taught me more about myself than years of therapy",
      tone: "creative",
    },
    { text: "I'm ready for something real and meaningful", tone: "romantic" },
  ],
  5: [
    // 'A random fact I love is'
    {
      text: "Otters hold hands while sleeping so they don't drift apart",
      tone: "romantic",
    },
    {
      text: "The universe is made of the same elements as our bodies - we're literally stardust",
      tone: "creative",
    },
    {
      text: "Cows have best friends and get stressed when separated",
      tone: "casual",
    },
    {
      text: "There are more possible games of chess than atoms in the universe",
      tone: "serious",
    },
    {
      text: "Penguins propose with pebbles, setting the bar pretty high",
      tone: "funny",
    },
  ],
  6: [
    // 'Unusual skills'
    { text: "I can guess your coffee order with 90% accuracy", tone: "funny" },
    {
      text: "Parallel parking champion and expert plant whisperer",
      tone: "casual",
    },
    {
      text: "I remember random details about people that matter to them",
      tone: "romantic",
    },
    {
      text: "Creating playlists that capture exact moods and moments",
      tone: "creative",
    },
    {
      text: "Speed-reading body language and diffusing tense situations",
      tone: "serious",
    },
  ],
  7: [
    // 'Dating me is like'
    {
      text: "Finding a $20 bill in your pocket - unexpected and delightful",
      tone: "funny",
    },
    {
      text: "A perfectly curated playlist - diverse, surprising, never boring",
      tone: "creative",
    },
    {
      text: "Having a best friend who you also want to kiss",
      tone: "romantic",
    },
    {
      text: "Investing in growth stocks - starts strong and keeps improving",
      tone: "serious",
    },
    {
      text: "Your favorite comfort show - familiar, warm, always there",
      tone: "casual",
    },
  ],
  8: [
    // 'I'm convinced that'
    {
      text: "Everyone should dance like nobody's watching at least once a day",
      tone: "creative",
    },
    { text: "The best conversations happen after midnight", tone: "romantic" },
    { text: "Dogs are better judges of character than humans", tone: "casual" },
    {
      text: "Personal growth is the sexiest thing a person can pursue",
      tone: "serious",
    },
    {
      text: "Pineapple on pizza is a personality test in disguise",
      tone: "funny",
    },
  ],
  9: [
    // 'A life goal of mine'
    {
      text: "Build a life so good I don't need a vacation from it",
      tone: "serious",
    },
    {
      text: "Visit every continent and learn to cook a dish from each",
      tone: "creative",
    },
    {
      text: "Find someone to build a blanket fort empire with",
      tone: "romantic",
    },
    {
      text: "Own a dog and name it something hilariously human like Steve",
      tone: "funny",
    },
    {
      text: "Create meaningful connections wherever life takes me",
      tone: "casual",
    },
  ],
  10: [
    // 'Typical Sunday'
    {
      text: "Farmers market, brunch, and getting lost in a good book",
      tone: "casual",
    },
    {
      text: "Gym, meal prep, and pretending I have my life together",
      tone: "funny",
    },
    {
      text: "Lazy morning cuddles and cooking elaborate breakfasts",
      tone: "romantic",
    },
    {
      text: "Exploring new neighborhoods and finding hidden gems",
      tone: "creative",
    },
    {
      text: "Volunteering, family time, and recharging for the week",
      tone: "serious",
    },
  ],
  11: [
    // 'This year, I really want to'
    {
      text: "Fall in love with life and maybe someone special too",
      tone: "romantic",
    },
    { text: "Learn a new skill that scares me a little", tone: "serious" },
    {
      text: "Finally use that gym membership I've been paying for",
      tone: "funny",
    },
    { text: "Create something that didn't exist before", tone: "creative" },
    { text: "Say yes to more spontaneous adventures", tone: "casual" },
  ],
  12: [
    // 'My most irrational fear'
    { text: "Revolving doors. They're plotting something", tone: "funny" },
    { text: "That everyone can read my thoughts in elevators", tone: "casual" },
    {
      text: "Missing out on meeting my person because I stayed home",
      tone: "romantic",
    },
    { text: "Not living up to my potential", tone: "serious" },
    { text: "Birds. Alfred Hitchcock ruined them for me", tone: "creative" },
  ],
  13: [
    // 'My simple pleasures'
    { text: "Fresh sheets, morning light, and nowhere to be", tone: "casual" },
    {
      text: "The first sip of coffee and the last page of a good book",
      tone: "creative",
    },
    {
      text: "Hand-holding, forehead kisses, and shared silence",
      tone: "romantic",
    },
    {
      text: "Cancelled plans, online shopping, and true crime podcasts",
      tone: "funny",
    },
    { text: "Deep breaths, gratitude lists, and growth", tone: "serious" },
  ],
  14: [
    // 'Green flags I look for'
    {
      text: "Kindness to service workers and good relationships with exes",
      tone: "serious",
    },
    {
      text: "They have hobbies, goals, and their own friend group",
      tone: "casual",
    },
    { text: "Makes me laugh and feel safe to be vulnerable", tone: "romantic" },
    {
      text: "Emotional intelligence and the ability to communicate needs",
      tone: "creative",
    },
    { text: "They return the shopping cart and tip well", tone: "funny" },
  ],
  15: [
    // 'The hallmark of a good relationship is'
    { text: "Being able to do nothing together and enjoy it", tone: "casual" },
    {
      text: "Growing individually while choosing each other daily",
      tone: "serious",
    },
    { text: "Inside jokes and comfortable silences", tone: "romantic" },
    { text: "Mutual weirdness and unconditional support", tone: "funny" },
    {
      text: "Creating a safe space for both people to be authentic",
      tone: "creative",
    },
  ],
  16: [
    // 'We'll get along if'
    { text: "You appreciate both deep talks and terrible puns", tone: "funny" },
    {
      text: "You're passionate about something and love sharing it",
      tone: "serious",
    },
    { text: "You believe in romance but keep it real", tone: "romantic" },
    {
      text: "You're down for random adventures and cozy nights in",
      tone: "casual",
    },
    { text: "You see life as art and people as stories", tone: "creative" },
  ],
  17: [
    // 'We're the same type of weird if'
    { text: "You have full conversations with your pets", tone: "funny" },
    {
      text: "You cry at commercials but laugh at horror movies",
      tone: "casual",
    },
    { text: "You believe in signs from the universe", tone: "creative" },
    { text: "You overthink texts but undersleep always", tone: "serious" },
    { text: "You save love letters and ticket stubs", tone: "romantic" },
  ],
  18: [
    // 'All I ask is that you'
    {
      text: "Be genuine, communicate openly, and laugh at my jokes",
      tone: "casual",
    },
    {
      text: "Choose growth, embrace vulnerability, and stay curious",
      tone: "serious",
    },
    {
      text: "Hold my hand in public and my heart in private",
      tone: "romantic",
    },
    { text: "Match my energy and appreciate my playlists", tone: "creative" },
    {
      text: "Don't be a serial killer. The bar is on the floor",
      tone: "funny",
    },
  ],
  19: [
    // 'I'll fall for you if'
    {
      text: "You remember small details and make me feel seen",
      tone: "romantic",
    },
    { text: "Your actions consistently match your words", tone: "serious" },
    { text: "You can make me laugh when I'm trying to be mad", tone: "funny" },
    {
      text: "You're passionate about your dreams and include me in them",
      tone: "creative",
    },
    {
      text: "You're kind without expecting anything in return",
      tone: "casual",
    },
  ],
  20: [
    // 'I'll brag about you to my friends if'
    {
      text: "You treat me like I'm the only person in the room",
      tone: "romantic",
    },
    {
      text: "You have ambitious goals and actually pursue them",
      tone: "serious",
    },
    { text: "You can cook something besides instant ramen", tone: "funny" },
    { text: "You surprise me with thoughtful gestures", tone: "creative" },
    { text: "You're confident without being arrogant", tone: "casual" },
  ],
  21: [
    // 'I'm weirdly attracted to'
    {
      text: "People who get excited explaining their passions",
      tone: "casual",
    },
    { text: "Rolled up sleeves and good vocabulary", tone: "romantic" },
    { text: "Anyone who can beat me at Mario Kart", tone: "funny" },
    { text: "Creative minds and calloused hands", tone: "creative" },
    { text: "Emotional intelligence and decisive action", tone: "serious" },
  ],
  22: [
    // 'I want someone who'
    { text: "Chooses me daily and makes me feel chosen", tone: "romantic" },
    { text: "Has their own life but wants to share it", tone: "serious" },
    { text: "Will do face masks and watch reality TV with me", tone: "funny" },
    {
      text: "Inspires me to be better without trying to change me",
      tone: "creative",
    },
    { text: "Values growth, connection, and good coffee", tone: "casual" },
  ],
  23: [
    // 'Something that's non-negotiable for me is'
    {
      text: "Respect, communication, and emotional availability",
      tone: "serious",
    },
    { text: "Sunday morning coffee and no phone time", tone: "casual" },
    { text: "Matching my energy for spontaneous dance parties", tone: "funny" },
    {
      text: "Supporting each other's dreams unconditionally",
      tone: "romantic",
    },
    { text: "Creating art from everyday moments", tone: "creative" },
  ],
  24: [
    // 'I'm looking for'
    { text: "My partner in crime and comfort", tone: "casual" },
    { text: "Someone to build an empire and a home with", tone: "serious" },
    { text: "A best friend with benefits and breakfast plans", tone: "funny" },
    { text: "Deep connection and endless adventures", tone: "romantic" },
    { text: "Someone who sees magic in the mundane", tone: "creative" },
  ],
  25: [
    // 'I get myself out of a funk by'
    { text: "Dancing it out to 2000s hits in my kitchen", tone: "funny" },
    { text: "Calling my best friend or going for a long walk", tone: "casual" },
    {
      text: "Journaling, meditating, and practicing gratitude",
      tone: "serious",
    },
    {
      text: "Creating something new or rearranging my space",
      tone: "creative",
    },
    { text: "Planning a surprise date for someone I love", tone: "romantic" },
  ],
  30: [
    // 'To me, relaxation is'
    { text: "A good book, fuzzy socks, and nowhere to be", tone: "casual" },
    { text: "Deep conversations under the stars", tone: "romantic" },
    { text: "Canceling plans guilt-free", tone: "funny" },
    { text: "Creating without expectations", tone: "creative" },
    { text: "Being fully present in the moment", tone: "serious" },
  ],
  40: [
    // 'The best way to ask me out is by'
    {
      text: "Suggesting something we talked about - shows you listen",
      tone: "serious",
    },
    { text: "Being direct and confident about what you want", tone: "casual" },
    { text: "Making it creative and memorable", tone: "creative" },
    {
      text: "With a terrible pickup line so I know you're human",
      tone: "funny",
    },
    {
      text: "Planning something thoughtful that shows effort",
      tone: "romantic",
    },
  ],
  41: [
    // 'Together, we could'
    { text: "Build a blanket fort empire and rule from within", tone: "funny" },
    { text: "Travel the world and document our adventures", tone: "creative" },
    {
      text: "Create inside jokes that nobody else understands",
      tone: "casual",
    },
    {
      text: "Support each other through anything life throws",
      tone: "serious",
    },
    { text: "Write our own love story worth telling", tone: "romantic" },
  ],
  48: [
    // 'Two truths and a lie'
    {
      text: "I've lived in 3 countries, speak 2 languages, never broken a bone",
      tone: "casual",
    },
    {
      text: "I can juggle, I've met a celebrity, I hate chocolate",
      tone: "funny",
    },
    {
      text: "I've written a book, ran a marathon, can't swim",
      tone: "serious",
    },
    {
      text: "I paint, play three instruments, terrible at singing",
      tone: "creative",
    },
    {
      text: "I believe in soulmates, love at first sight, and fairy tales",
      tone: "romantic",
    },
  ],
  58: [
    // 'The key to my heart is'
    {
      text: "Good morning texts and remembering the little things",
      tone: "romantic",
    },
    { text: "Consistency, kindness, and really good tacos", tone: "casual" },
    { text: "Making me laugh when I'm trying to be serious", tone: "funny" },
    { text: "Sharing your art and appreciating mine", tone: "creative" },
    { text: "Emotional intelligence and genuine curiosity", tone: "serious" },
  ],
  60: [
    // 'My Love Language is'
    { text: "Quality time with a side of physical touch", tone: "romantic" },
    { text: "Acts of service - actions speak louder", tone: "serious" },
    { text: "Words of affirmation and bad jokes", tone: "funny" },
    { text: "All five, but make it creative", tone: "creative" },
    { text: "Coffee in bed and spontaneous adventures", tone: "casual" },
  ],
  26: [
    // 'I hype myself up by'
    { text: "Dancing to my power playlist in the mirror", tone: "funny" },
    { text: "Positive affirmations and deep breaths", tone: "serious" },
    { text: "Calling my hype squad for encouragement", tone: "casual" },
    { text: "Visualizing success and feeling grateful", tone: "creative" },
    {
      text: "Remembering all the times I've overcome challenges",
      tone: "romantic",
    },
  ],
  27: [
    // 'I wind down by'
    { text: "Netflix, snacks, and absolutely no pants", tone: "funny" },
    { text: "Reading, journaling, and meditation", tone: "serious" },
    { text: "Long walks with my favorite podcast", tone: "casual" },
    { text: "Creating art or writing poetry", tone: "creative" },
    { text: "Cooking elaborate meals while dancing to jazz", tone: "romantic" },
  ],
  28: [
    // 'When I need advice, I go to'
    { text: "My mom - she's always right anyway", tone: "funny" },
    { text: "My mentor who challenges me to grow", tone: "serious" },
    { text: "My best friend who knows all my secrets", tone: "casual" },
    { text: "Books, podcasts, and quiet reflection", tone: "creative" },
    { text: "My partner - we're a team in everything", tone: "romantic" },
  ],
  29: [
    // 'A boundary of mine is'
    { text: "No phones during dinner - let's actually talk", tone: "casual" },
    { text: "Respecting my alone time to recharge", tone: "serious" },
    { text: "No drama - life's too short for negativity", tone: "funny" },
    { text: "Honesty always, even when it's uncomfortable", tone: "romantic" },
    { text: "Growing together, not staying stagnant", tone: "creative" },
  ],
  31: [
    // 'The last time I cried happy tears was'
    { text: "When my friend achieved their dream", tone: "casual" },
    { text: "Realizing how far I've come in my journey", tone: "serious" },
    { text: "During a Pixar movie... every single time", tone: "funny" },
    { text: "Witnessing pure love at a wedding", tone: "romantic" },
    { text: "Seeing my creative project come to life", tone: "creative" },
  ],
  32: [
    // 'My last journal entry was about'
    { text: "Gratitude and goal setting", tone: "serious" },
    { text: "Processing feelings and finding clarity", tone: "romantic" },
    { text: "My grocery list... I'm very organized", tone: "funny" },
    { text: "Dreams, visions, and creative ideas", tone: "creative" },
    { text: "Reflecting on recent adventures", tone: "casual" },
  ],
  33: [
    // 'My friends ask me for advice about'
    { text: "Relationships - I'm the designated therapist", tone: "funny" },
    { text: "Career moves and life decisions", tone: "serious" },
    { text: "Where to eat - I know all the spots", tone: "casual" },
    { text: "Creative projects and artistic vision", tone: "creative" },
    { text: "Love, dating, and matters of the heart", tone: "romantic" },
  ],
  34: [
    // 'My therapist would say I'
    { text: "Need to stop apologizing for existing", tone: "funny" },
    { text: "Have grown tremendously in self-awareness", tone: "serious" },
    { text: "Should trust my instincts more", tone: "casual" },
    { text: "Use creativity as a healthy coping mechanism", tone: "creative" },
    {
      text: "Am learning to receive love as well as give it",
      tone: "romantic",
    },
  ],
  35: [
    // 'My self-care routine is'
    { text: "Skincare, bubble baths, and saying no", tone: "casual" },
    { text: "Exercise, meditation, and therapy", tone: "serious" },
    { text: "Ordering takeout and calling it cooking", tone: "funny" },
    { text: "Creating art and expressing myself", tone: "creative" },
    { text: "Quality time with loved ones", tone: "romantic" },
  ],
  36: [
    // 'Therapy recently taught me'
    { text: "That feelings are meant to be felt, not fixed", tone: "serious" },
    { text: "Boundaries are sexy", tone: "funny" },
    { text: "It's okay to put myself first sometimes", tone: "casual" },
    { text: "Vulnerability is strength, not weakness", tone: "romantic" },
    { text: "My creativity is a gift to nurture", tone: "creative" },
  ],
  37: [
    // 'My cry-in-the-car song is'
    { text: "Something by Adele - she gets it", tone: "funny" },
    { text: "The one that reminds me of better times", tone: "serious" },
    { text: "Depends on the type of cry we're having", tone: "casual" },
    { text: "A beautiful ballad that touches my soul", tone: "romantic" },
    { text: "Something raw and emotionally powerful", tone: "creative" },
  ],
  38: [
    // 'I feel most supported when'
    { text: "Someone listens without trying to fix", tone: "serious" },
    { text: "I get surprise hugs and check-in texts", tone: "romantic" },
    { text: "My friends show up with snacks and wine", tone: "funny" },
    { text: "People believe in my vision", tone: "creative" },
    { text: "Actions match words consistently", tone: "casual" },
  ],
  39: [
    // 'I know the best spot in town for'
    { text: "Sunset views and deep conversations", tone: "romantic" },
    { text: "Coffee that actually tastes like coffee", tone: "casual" },
    { text: "3am tacos after a night out", tone: "funny" },
    { text: "Hidden art galleries and live music", tone: "creative" },
    { text: "Quiet moments away from the crowd", tone: "serious" },
  ],
  42: [
    // 'What I order for the table'
    { text: "All the appetizers - sharing is caring", tone: "casual" },
    { text: "Something everyone can enjoy together", tone: "serious" },
    { text: "Dessert first because we're adults", tone: "funny" },
    { text: "A variety to create a shared experience", tone: "creative" },
    { text: "Champagne to celebrate being together", tone: "romantic" },
  ],
  43: [
    // 'First round is on me if'
    { text: "You can make me laugh until I cry", tone: "funny" },
    { text: "You're genuinely passionate about something", tone: "serious" },
    { text: "It's your birthday or you got good news", tone: "casual" },
    { text: "You share your creative dreams with me", tone: "creative" },
    { text: "We're celebrating love in any form", tone: "romantic" },
  ],
  44: [
    // 'Biggest risk I've taken'
    { text: "Quitting my job to follow my passion", tone: "serious" },
    { text: "Moving to a new city knowing nobody", tone: "casual" },
    { text: "Trying sushi from a gas station", tone: "funny" },
    { text: "Putting my art out into the world", tone: "creative" },
    { text: "Opening my heart after being hurt", tone: "romantic" },
  ],
  45: [
    // 'Most spontaneous thing I've done'
    { text: "Booked a flight the same day I flew", tone: "casual" },
    { text: "Said yes to love without overthinking", tone: "romantic" },
    { text: "Got a tattoo on a whim (no regrets)", tone: "funny" },
    { text: "Started a creative project at 2am", tone: "creative" },
    { text: "Changed my entire life path in one decision", tone: "serious" },
  ],
  46: [
    // 'My biggest date fail'
    { text: "Walked into a glass door trying to be smooth", tone: "funny" },
    { text: "Talked about my ex way too much", tone: "casual" },
    { text: "Got too nervous and forgot how to human", tone: "serious" },
    {
      text: "Tried too hard to impress instead of being myself",
      tone: "romantic",
    },
    {
      text: "Accidentally took them to my ex's favorite spot",
      tone: "creative",
    },
  ],
  47: [
    // 'Weirdest gift I have given or received'
    { text: "A potato with my face printed on it", tone: "funny" },
    { text: "A journal filled with inside jokes", tone: "casual" },
    { text: "A star named after someone special", tone: "romantic" },
    { text: "A sculpture made from found objects", tone: "creative" },
    { text: "A course on something they mentioned once", tone: "serious" },
  ],
  49: [
    // 'Never have I ever'
    { text: "Been on time to anything in my life", tone: "funny" },
    { text: "Given up on something I truly wanted", tone: "serious" },
    { text: "Turned down free food", tone: "casual" },
    { text: "Stopped believing in love", tone: "romantic" },
    { text: "Limited my creative expression", tone: "creative" },
  ],
  50: [
    // 'Best travel story'
    { text: "Got lost and found the best adventure", tone: "casual" },
    { text: "Met strangers who became lifelong friends", tone: "romantic" },
    { text: "Accidentally joined a wedding in Greece", tone: "funny" },
    { text: "Found inspiration in unexpected places", tone: "creative" },
    { text: "Learned more about myself than the destination", tone: "serious" },
  ],
  51: [
    // 'Worst idea I've ever had'
    { text: "Cutting my own bangs during quarantine", tone: "funny" },
    { text: "Ignoring red flags because of chemistry", tone: "serious" },
    { text: "All-you-can-eat sushi before a flight", tone: "casual" },
    {
      text: "Trying to change someone instead of accepting them",
      tone: "romantic",
    },
    { text: "Playing it safe instead of taking the leap", tone: "creative" },
  ],
  52: [
    // 'One thing I'll never do again'
    { text: "Date someone who doesn't make me laugh", tone: "romantic" },
    { text: "Dim my light to make others comfortable", tone: "serious" },
    { text: "Tequila. That's it. That's the tweet", tone: "funny" },
    { text: "Ignore my creative calling", tone: "creative" },
    { text: "Pretend to like hiking for a relationship", tone: "casual" },
  ],
  53: [
    // 'The dorkiest thing about me is'
    { text: "I have a spreadsheet for everything", tone: "funny" },
    { text: "My extensive collection of random facts", tone: "casual" },
    { text: "How excited I get about my hobbies", tone: "serious" },
    { text: "My ability to quote entire movies", tone: "creative" },
    { text: "The way I light up talking about love", tone: "romantic" },
  ],
  54: [
    // 'My most controversial opinion is'
    { text: "Pineapple belongs on pizza and in my heart", tone: "funny" },
    { text: "Social media is overrated", tone: "serious" },
    { text: "Morning people are suspicious", tone: "casual" },
    { text: "Rom-coms are actually deep social commentary", tone: "creative" },
    { text: "Love at first sight exists", tone: "romantic" },
  ],
  55: [
    // 'If loving this is wrong, I don't want to be right'
    { text: "Reality TV and wine on weeknights", tone: "funny" },
    { text: "Taking myself on solo dates", tone: "serious" },
    { text: "Breakfast for dinner every day", tone: "casual" },
    {
      text: "Dancing like nobody's watching (when they are)",
      tone: "creative",
    },
    { text: "Grand romantic gestures", tone: "romantic" },
  ],
  56: [
    // 'What if I told you that'
    { text: "I've never seen Star Wars (don't hate me)", tone: "funny" },
    { text: "Vulnerability is my superpower", tone: "serious" },
    { text: "I believe in magic and miracles", tone: "creative" },
    { text: "I'm looking for something real", tone: "romantic" },
    { text: "I'm exactly who I appear to be", tone: "casual" },
  ],
  57: [
    // 'You should *not* go out with me if'
    { text: "You hate laughing at terrible jokes", tone: "funny" },
    { text: "You're not ready for something real", tone: "serious" },
    { text: "You don't like spontaneous adventures", tone: "casual" },
    { text: "You can't appreciate creative chaos", tone: "creative" },
    { text: "You're afraid of deep connection", tone: "romantic" },
  ],
  59: [
    // 'I won't shut up about'
    { text: "My latest obsession (changes weekly)", tone: "casual" },
    { text: "How everyone should go to therapy", tone: "serious" },
    { text: "My pet and their daily activities", tone: "funny" },
    { text: "This amazing book/show/podcast I discovered", tone: "creative" },
    { text: "How love is the answer to everything", tone: "romantic" },
  ],
  61: [
    // 'I geek out on'
    { text: "True crime podcasts and conspiracy theories", tone: "casual" },
    { text: "Psychology and human behavior", tone: "serious" },
    { text: "Random Wikipedia rabbit holes at 3am", tone: "funny" },
    { text: "Art history and creative processes", tone: "creative" },
    { text: "Love stories in all their forms", tone: "romantic" },
  ],
  62: [
    // 'The one thing you should know about me is'
    { text: "I'm loyal to a fault once you're in my circle", tone: "serious" },
    { text: "I'll always choose adventure over comfort", tone: "casual" },
    { text: "I laugh at my own jokes before finishing them", tone: "funny" },
    { text: "I see beauty in everything and everyone", tone: "creative" },
    { text: "I love deeply and without reservation", tone: "romantic" },
  ],
  63: [
    // 'Don't hate me if I'
    { text: "Sing in the car even though I can't sing", tone: "funny" },
    { text: "Need alone time to recharge", tone: "serious" },
    { text: "Text you random thoughts at weird hours", tone: "casual" },
    { text: "Turn everything into a creative project", tone: "creative" },
    { text: "Fall for you too quickly", tone: "romantic" },
  ],
};

/**
 * Get suggestions for a specific prompt
 */
export function getSuggestionsForPrompt(
  promptId: number,
  question?: string,
): AnswerSuggestion[] {
  return (
    answerSuggestions[promptId] ||
    generateSmartSuggestions(promptId, question || "")
  );
}

/**
 * Smart suggestion generator using templates and context
 */
function generateSmartSuggestions(
  promptId: number,
  question: string,
): AnswerSuggestion[] {
  // Check if we have specific suggestions
  if (answerSuggestions[promptId]) {
    return answerSuggestions[promptId];
  }

  // Generate contextual suggestions based on question keywords
  const suggestions: AnswerSuggestion[] = [];
  const lowerQuestion = question.toLowerCase();

  // Analyze question type and generate appropriate suggestions
  if (lowerQuestion.includes("love") || lowerQuestion.includes("heart")) {
    suggestions.push(
      {
        text: "Someone who makes ordinary moments feel special",
        tone: "romantic",
      },
      { text: "Genuine connection and lots of laughter", tone: "casual" },
    );
  }

  if (lowerQuestion.includes("never") || lowerQuestion.includes("don't")) {
    suggestions.push(
      {
        text: "Let the past stay in the past - I'm focused on the future",
        tone: "serious",
      },
      { text: "That's a story for date number three", tone: "funny" },
    );
  }

  if (lowerQuestion.includes("best") || lowerQuestion.includes("favorite")) {
    suggestions.push(
      {
        text: "Changes daily, but right now I'm obsessed with...",
        tone: "creative",
      },
      {
        text: "Hard to pick just one, but if I had to choose...",
        tone: "casual",
      },
    );
  }

  if (lowerQuestion.includes("together") || lowerQuestion.includes("we")) {
    suggestions.push(
      {
        text: "Create memories worth sharing with our grandkids",
        tone: "romantic",
      },
      {
        text: "Explore new places and try everything at least once",
        tone: "creative",
      },
    );
  }

  if (lowerQuestion.includes("about me") || lowerQuestion.includes("i am")) {
    suggestions.push(
      {
        text: "Constantly evolving but grounded in my values",
        tone: "serious",
      },
      { text: "A work in progress with a great sense of humor", tone: "funny" },
    );
  }

  // Add default suggestions if we don't have enough
  while (suggestions.length < 5) {
    const defaults: AnswerSuggestion[] = [
      { text: "Let's discover this together over coffee", tone: "casual" },
      { text: "Ask me about this - it's a great story", tone: "funny" },
      { text: "This is something I'm still figuring out", tone: "serious" },
      {
        text: "I'd love to share this with the right person",
        tone: "romantic",
      },
      { text: "This changes depending on my mood", tone: "creative" },
    ];
    suggestions.push(defaults[suggestions.length]);
  }

  return suggestions;
}

/**
 * Generate default suggestions if prompt doesn't have specific ones
 */
function generateDefaultSuggestions(): AnswerSuggestion[] {
  return generateSmartSuggestions(0, "");
}

/**
 * Get random suggestions from different tones
 */
export function getRandomSuggestions(
  promptId: number,
  count: number = 3,
): AnswerSuggestion[] {
  const suggestions = getSuggestionsForPrompt(promptId);
  const shuffled = [...suggestions].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

/**
 * Get suggestions filtered by tone
 */
export function getSuggestionsByTone(
  promptId: number,
  tone: AnswerTone,
): AnswerSuggestion[] {
  const suggestions = getSuggestionsForPrompt(promptId);
  return suggestions.filter((s) => s.tone === tone);
}

/**
 * Get a personalized suggestion based on user preferences
 */
export function getPersonalizedSuggestion(
  promptId: number,
  preferredTones: AnswerTone[] = ["casual", "romantic"],
): AnswerSuggestion | null {
  const suggestions = getSuggestionsForPrompt(promptId);
  const filtered = suggestions.filter((s) => preferredTones.includes(s.tone));

  if (filtered.length === 0) return suggestions[0] || null;

  return filtered[Math.floor(Math.random() * filtered.length)];
}

/**
 * Helper to categorize prompts by theme
 */
export const promptCategories = {
  personality: [1, 3, 6, 53, 54, 62, 86],
  relationships: [14, 15, 18, 19, 20, 22, 23, 24, 58, 60],
  lifestyle: [10, 13, 25, 26, 27, 30, 35, 37],
  interests: [2, 39, 61, 84],
  humor: [7, 12, 47, 48, 49, 51, 52, 63, 69, 80, 82],
  deep: [4, 8, 9, 11, 29, 31, 32, 33, 34, 36, 38],
  dating: [16, 17, 40, 41, 43, 46, 57, 68, 74],
  creative: [71, 72, 73, 75, 76, 77, 78, 79, 81, 83, 85, 87],
};

/**
 * Generate personalized prompt recommendations based on user profile
 */
export function getPersonalizedPromptRecommendations(
  usedPromptIds: number[],
  userInterests?: string[],
): number[] {
  const recommendations: number[] = [];

  // Start with prompts that create good first impressions
  const firstImpressionPrompts = [1, 2, 3, 7, 13, 16];

  // Add relationship-focused prompts for serious users
  const relationshipPrompts = [14, 15, 19, 22, 24, 58];

  // Add fun prompts for casual users
  const funPrompts = [12, 47, 48, 49, 63, 80];

  // Mix different categories for variety
  const categories = Object.keys(promptCategories) as Array<
    keyof typeof promptCategories
  >;

  categories.forEach((category) => {
    const categoryPrompts = promptCategories[category];
    const unused = categoryPrompts.filter((id) => !usedPromptIds.includes(id));
    if (unused.length > 0) {
      recommendations.push(unused[0]);
    }
  });

  // Remove duplicates and filter out used prompts
  const uniqueRecommendations = [
    ...new Set([
      ...firstImpressionPrompts,
      ...recommendations,
      ...relationshipPrompts,
      ...funPrompts,
    ]),
  ].filter((id) => !usedPromptIds.includes(id));

  return uniqueRecommendations.slice(0, 10);
}

/**
 * Get suggested prompts based on what the user hasn't filled yet
 */
export function getSuggestedPrompts(
  usedPromptIds: number[],
  category?: keyof typeof promptCategories,
): number[] {
  let availablePrompts = Object.keys(answerSuggestions)
    .map(Number)
    .filter((id) => !usedPromptIds.includes(id));

  if (category && promptCategories[category]) {
    const categoryPrompts = promptCategories[category];
    availablePrompts = availablePrompts.filter((id) =>
      categoryPrompts.includes(id),
    );
  }

  // Return top 5 suggestions
  return availablePrompts.slice(0, 5);
}
