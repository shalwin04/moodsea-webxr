const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.warn('⚠️  Supabase credentials not configured. Database features will be disabled.');
}

const supabase = supabaseUrl && supabaseKey
  ? createClient(supabaseUrl, supabaseKey)
  : null;

/**
 * Save a journal entry to the database
 * @param {import('../types').JournalEntry} entry
 * @returns {Promise<Object>}
 */
async function saveJournalEntry(entry) {
  if (!supabase) {
    console.log('📝 [Mock] Journal entry saved (DB not configured)');
    return { success: true, mock: true };
  }

  const { data, error } = await supabase
    .from('journal_entries')
    .insert([{
      user_id: entry.userId,
      content: entry.content,
      mood_classification: entry.moodClassification,
      world_state: entry.worldState,
      embedding: entry.embedding,
      created_at: entry.createdAt
    }])
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Find similar journal entries using vector similarity
 * @param {string} userId
 * @param {number[]} embedding
 * @param {number} limit
 * @returns {Promise<Array>}
 */
async function findSimilarEntries(userId, embedding, limit = 5) {
  if (!supabase) {
    console.log('🔍 [Mock] Similar entries search (DB not configured)');
    return [];
  }

  const { data, error } = await supabase.rpc('match_journal_entries', {
    query_embedding: embedding,
    match_threshold: 0.7,
    match_count: limit,
    user_id_filter: userId
  });

  if (error) throw error;
  return data || [];
}

/**
 * Get user's journal history
 * @param {string} userId
 * @param {number} limit
 * @returns {Promise<Array>}
 */
async function getUserJournalHistory(userId, limit = 20) {
  if (!supabase) {
    console.log('📚 [Mock] Journal history fetch (DB not configured)');
    return [];
  }

  const { data, error } = await supabase
    .from('journal_entries')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) throw error;
  return data || [];
}

module.exports = {
  supabase,
  saveJournalEntry,
  findSimilarEntries,
  getUserJournalHistory
};
