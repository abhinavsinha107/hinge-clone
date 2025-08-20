-- Update Interests Table to Match UI
-- This script updates the interests table to include all interests shown in the onboarding UI
-- Run this in your Supabase SQL editor

-- First, let's backup existing data (optional but recommended)
-- CREATE TABLE interests_backup AS SELECT * FROM interests;

-- Clear existing interests (be careful if you have existing relationships)
-- If you have users with selected interests, you might want to update instead of delete
-- TRUNCATE TABLE interests RESTART IDENTITY CASCADE;

-- Update existing interests and add new ones
-- Using INSERT ... ON CONFLICT to handle existing records

INSERT INTO "public"."interests" ("id", "name") VALUES
-- Hobbies & Activities (1-15)
('1', 'Photography'),
('2', 'Painting'),
('3', 'Drawing'),
('4', 'Writing'),
('5', 'Reading'),
('6', 'Gaming'),
('7', 'Board Games'),
('8', 'Puzzles'),
('9', 'Collecting'),
('10', 'DIY Projects'),
('11', 'Gardening'),
('12', 'Cooking'),
('13', 'Baking'),
('14', 'Wine Tasting'),
('15', 'Coffee'),

-- Sports & Fitness (16-30)
('16', 'Yoga'),
('17', 'Running'),
('18', 'Gym'),
('19', 'CrossFit'),
('20', 'Swimming'),
('21', 'Cycling'),
('22', 'Hiking'),
('23', 'Rock Climbing'),
('24', 'Tennis'),
('25', 'Basketball'),
('26', 'Soccer'),
('27', 'Volleyball'),
('28', 'Martial Arts'),
('29', 'Dancing'),
('30', 'Pilates'),

-- Entertainment (31-45)
('31', 'Movies'),
('32', 'TV Shows'),
('33', 'Anime'),
('34', 'Documentaries'),
('35', 'Stand-up Comedy'),
('36', 'Theater'),
('37', 'Concerts'),
('38', 'Music Festivals'),
('39', 'Museums'),
('40', 'Art Galleries'),
('41', 'Live Music'),
('42', 'Podcasts'),
('43', 'Audiobooks'),
('44', 'YouTube'),
('45', 'TikTok'),

-- Music (46-60)
('46', 'Pop'),
('47', 'Rock'),
('48', 'Hip Hop'),
('49', 'R&B'),
('50', 'Country'),
('51', 'Electronic'),
('52', 'Jazz'),
('53', 'Classical'),
('54', 'Indie'),
('55', 'Metal'),
('56', 'Folk'),
('57', 'Reggae'),
('58', 'Blues'),
('59', 'Latin'),
('60', 'K-Pop'),

-- Travel & Adventure (61-75)
('61', 'Travel'),
('62', 'Road Trips'),
('63', 'Camping'),
('64', 'Backpacking'),
('65', 'Beach'),
('66', 'Mountains'),
('67', 'City Exploring'),
('68', 'Cultural Tourism'),
('69', 'Adventure Sports'),
('70', 'Scuba Diving'),
('71', 'Skiing'),
('72', 'Surfing'),
('73', 'Skydiving'),
('74', 'Bungee Jumping'),
('75', 'Safari'),

-- Social & Lifestyle (76-90)
('76', 'Nightlife'),
('77', 'Brunch'),
('78', 'Happy Hour'),
('79', 'Karaoke'),
('80', 'Trivia Nights'),
('81', 'Book Clubs'),
('82', 'Volunteering'),
('83', 'Networking'),
('84', 'Social Causes'),
('85', 'Politics'),
('86', 'Fashion'),
('87', 'Shopping'),
('88', 'Thrifting'),
('89', 'Interior Design'),
('90', 'Minimalism'),

-- Pets & Animals (91-100)
('91', 'Dogs'),
('92', 'Cats'),
('93', 'Birds'),
('94', 'Fish'),
('95', 'Reptiles'),
('96', 'Horses'),
('97', 'Animal Rescue'),
('98', 'Pet Training'),
('99', 'Wildlife'),
('100', 'Zoos')

ON CONFLICT (id) DO UPDATE
SET name = EXCLUDED.name;

-- Verify the update
SELECT COUNT(*) as total_interests FROM interests;

-- Optional: Add more interests if needed (101+)
-- You can extend this list based on your UI requirements

-- If you need to see all interests grouped by category (for verification)
/*
SELECT
    CASE
        WHEN id BETWEEN 1 AND 15 THEN 'Hobbies & Activities'
        WHEN id BETWEEN 16 AND 30 THEN 'Sports & Fitness'
        WHEN id BETWEEN 31 AND 45 THEN 'Entertainment'
        WHEN id BETWEEN 46 AND 60 THEN 'Music'
        WHEN id BETWEEN 61 AND 75 THEN 'Travel & Adventure'
        WHEN id BETWEEN 76 AND 90 THEN 'Social & Lifestyle'
        WHEN id BETWEEN 91 AND 100 THEN 'Pets & Animals'
        ELSE 'Other'
    END as category,
    id,
    name
FROM interests
ORDER BY id;
*/

-- Note: If you have existing profile_interests records, they will maintain their relationships
-- since we're using ON CONFLICT DO UPDATE instead of deleting and recreating
