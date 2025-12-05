-- MoodSea Supabase Database Schema
-- This file contains the SQL schema for setting up the MoodSea database

-- Enable pgvector extension for vector embeddings
CREATE EXTENSION IF NOT EXISTS vector;

-- Create journal_entries table
CREATE TABLE IF NOT EXISTS journal_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  content TEXT NOT NULL,
  mood_classification JSONB NOT NULL,
  world_state JSONB NOT NULL,
  embedding vector(1536), -- For OpenAI embeddings, adjust size if using different model
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index on user_id for faster queries
CREATE INDEX IF NOT EXISTS idx_journal_entries_user_id
ON journal_entries(user_id);

-- Create index on created_at for time-based queries
CREATE INDEX IF NOT EXISTS idx_journal_entries_created_at
ON journal_entries(created_at DESC);

-- Create index for vector similarity search
CREATE INDEX IF NOT EXISTS idx_journal_entries_embedding
ON journal_entries USING ivfflat (embedding vector_cosine_ops)
WITH (lists = 100);

-- Create function for vector similarity search
CREATE OR REPLACE FUNCTION match_journal_entries(
  query_embedding vector(1536),
  match_threshold float,
  match_count int,
  user_id_filter text
)
RETURNS TABLE (
  id UUID,
  user_id TEXT,
  content TEXT,
  mood_classification JSONB,
  world_state JSONB,
  created_at TIMESTAMP WITH TIME ZONE,
  similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    journal_entries.id,
    journal_entries.user_id,
    journal_entries.content,
    journal_entries.mood_classification,
    journal_entries.world_state,
    journal_entries.created_at,
    1 - (journal_entries.embedding <=> query_embedding) AS similarity
  FROM journal_entries
  WHERE
    journal_entries.user_id = user_id_filter
    AND journal_entries.embedding IS NOT NULL
    AND 1 - (journal_entries.embedding <=> query_embedding) > match_threshold
  ORDER BY journal_entries.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;

-- Create user_profiles table for storing user preferences
CREATE TABLE IF NOT EXISTS user_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT UNIQUE NOT NULL,
  display_name TEXT,
  email TEXT,
  emergency_contact TEXT,
  emergency_contact_enabled BOOLEAN DEFAULT FALSE,
  preferences JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index on user_id
CREATE INDEX IF NOT EXISTS idx_user_profiles_user_id
ON user_profiles(user_id);

-- Create mood_analytics table for tracking mood patterns
CREATE TABLE IF NOT EXISTS mood_analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  date DATE NOT NULL,
  mood_summary JSONB NOT NULL,
  entry_count INTEGER DEFAULT 1,
  average_intensity FLOAT,
  dominant_mood TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create unique index to prevent duplicate daily entries
CREATE UNIQUE INDEX IF NOT EXISTS idx_mood_analytics_user_date
ON mood_analytics(user_id, date);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at columns
CREATE TRIGGER update_journal_entries_updated_at
  BEFORE UPDATE ON journal_entries
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_profiles_updated_at
  BEFORE UPDATE ON user_profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Create Row Level Security policies (optional, for Supabase Auth)
ALTER TABLE journal_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE mood_analytics ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only access their own journal entries
CREATE POLICY "Users can view own journal entries"
  ON journal_entries FOR SELECT
  USING (auth.uid()::text = user_id);

CREATE POLICY "Users can insert own journal entries"
  ON journal_entries FOR INSERT
  WITH CHECK (auth.uid()::text = user_id);

-- Policy: Users can only access their own profile
CREATE POLICY "Users can view own profile"
  ON user_profiles FOR SELECT
  USING (auth.uid()::text = user_id);

CREATE POLICY "Users can update own profile"
  ON user_profiles FOR UPDATE
  USING (auth.uid()::text = user_id);

CREATE POLICY "Users can insert own profile"
  ON user_profiles FOR INSERT
  WITH CHECK (auth.uid()::text = user_id);

-- Policy: Users can only access their own analytics
CREATE POLICY "Users can view own analytics"
  ON mood_analytics FOR SELECT
  USING (auth.uid()::text = user_id);

-- Grant necessary permissions to service role
GRANT ALL ON journal_entries TO service_role;
GRANT ALL ON user_profiles TO service_role;
GRANT ALL ON mood_analytics TO service_role;
GRANT EXECUTE ON FUNCTION match_journal_entries TO service_role;

-- Sample query examples (for testing)
/*
-- Find similar entries
SELECT * FROM match_journal_entries(
  '[0.1, 0.2, ...]'::vector(1536),
  0.7,
  5,
  'user_123'
);

-- Get user's mood history
SELECT
  created_at::date as date,
  mood_classification->>'mood' as mood,
  (mood_classification->>'intensity')::float as intensity
FROM journal_entries
WHERE user_id = 'user_123'
ORDER BY created_at DESC
LIMIT 30;

-- Get mood frequency
SELECT
  mood_classification->>'mood' as mood,
  COUNT(*) as frequency
FROM journal_entries
WHERE user_id = 'user_123'
GROUP BY mood_classification->>'mood'
ORDER BY frequency DESC;
*/
