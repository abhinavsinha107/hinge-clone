-- Create date_types table
CREATE TABLE date_types (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  emoji VARCHAR(10),
  max_participants INTEGER NOT NULL DEFAULT 2,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  is_active BOOLEAN DEFAULT true
);

-- Enable Row Level Security
ALTER TABLE date_types ENABLE ROW LEVEL SECURITY;

-- Create policy for date_types (public read access)
CREATE POLICY "Date types are viewable by everyone" ON date_types
  FOR SELECT USING (is_active = true);

-- Create index for better performance
CREATE INDEX idx_date_types_active ON date_types(is_active);
