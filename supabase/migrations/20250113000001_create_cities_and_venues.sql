-- Create cities table
CREATE TABLE cities (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  is_active BOOLEAN DEFAULT true
);

-- Create venues table
CREATE TABLE venues (
  id SERIAL PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  city_id INTEGER NOT NULL REFERENCES cities(id) ON DELETE CASCADE,
  venue_type_id INTEGER NOT NULL REFERENCES venue_types(id) ON DELETE CASCADE,
  address TEXT,
  description TEXT,
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  is_active BOOLEAN DEFAULT true
);

-- Enable Row Level Security
ALTER TABLE cities ENABLE ROW LEVEL SECURITY;
ALTER TABLE venues ENABLE ROW LEVEL SECURITY;

-- Create policies for cities (public read access)
CREATE POLICY "Cities are viewable by everyone" ON cities
  FOR SELECT USING (is_active = true);

-- Create policies for venues (public read access)
CREATE POLICY "Venues are viewable by everyone" ON venues
  FOR SELECT USING (is_active = true);

-- Create indexes for better performance
CREATE INDEX idx_venues_city_id ON venues(city_id);
CREATE INDEX idx_venues_venue_type_id ON venues(venue_type_id);
CREATE INDEX idx_venues_active ON venues(is_active);
CREATE INDEX idx_cities_active ON cities(is_active);
