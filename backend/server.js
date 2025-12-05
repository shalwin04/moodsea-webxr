const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
require('dotenv').config();

const { classifyMood } = require('./agents/mood-agent');
const { planExperience } = require('./agents/experience-planner');
const { assessSafety, getCrisisResources } = require('./agents/safety-agent');
const { saveJournalEntry } = require('./services/supabase');

const app = express();
const server = http.createServer(app);

const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:8081'];

const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ['GET', 'POST']
  }
});

app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log('🔌 Client connected:', socket.id);

  // Handle journal entry submission
  socket.on('submit-journal', async (data) => {
    try {
      const { userId, journalText } = data;

      if (!journalText || journalText.trim().length === 0) {
        socket.emit('error', { message: 'Journal entry cannot be empty' });
        return;
      }

      console.log('📝 Processing journal entry for user:', userId);

      // Step 1: Classify mood
      socket.emit('processing-status', { stage: 'analyzing-mood', progress: 0.2 });
      const moodClassification = await classifyMood(journalText);

      // Step 2: Assess safety
      socket.emit('processing-status', { stage: 'checking-safety', progress: 0.4 });
      const safetyAssessment = await assessSafety(journalText, moodClassification);

      // If critical risk, prioritize safety response
      if (safetyAssessment.riskLevel === 'critical' || safetyAssessment.riskLevel === 'high') {
        const resources = getCrisisResources(safetyAssessment.riskLevel);
        socket.emit('safety-alert', {
          assessment: safetyAssessment,
          resources
        });
      }

      // Step 3: Plan experience
      socket.emit('processing-status', { stage: 'creating-world', progress: 0.6 });
      const worldState = await planExperience(moodClassification);

      // Step 4: Determine intervention
      const intervention = determineIntervention(moodClassification, safetyAssessment);

      // Step 5: Save to database
      socket.emit('processing-status', { stage: 'saving', progress: 0.8 });
      const journalEntry = {
        id: `entry_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        userId,
        content: journalText,
        moodClassification,
        worldState,
        createdAt: new Date().toISOString(),
        embedding: null // Would be generated with embeddings API
      };

      await saveJournalEntry(journalEntry);

      // Step 6: Send complete response
      socket.emit('processing-status', { stage: 'complete', progress: 1.0 });
      socket.emit('experience-ready', {
        entryId: journalEntry.id,
        moodClassification,
        worldState,
        intervention,
        safetyAssessment: safetyAssessment.riskLevel !== 'none' ? safetyAssessment : null
      });

      console.log('✅ Experience created successfully for:', userId);

    } catch (error) {
      console.error('❌ Error processing journal:', error);
      socket.emit('error', {
        message: 'Failed to process journal entry',
        error: error.message
      });
    }
  });

  // Handle world state updates from interactions
  socket.on('update-world', async (data) => {
    try {
      const { worldState, interaction } = data;
      console.log('🌊 World state updated via interaction:', interaction);

      // Emit updated state back
      socket.emit('world-updated', { worldState });
    } catch (error) {
      console.error('❌ Error updating world:', error);
    }
  });

  socket.on('disconnect', () => {
    console.log('🔌 Client disconnected:', socket.id);
  });
});

/**
 * Determine intervention based on mood and safety assessment
 * @param {import('./types').MoodClassification} mood
 * @param {Object} safety
 * @returns {import('./types').Intervention}
 */
function determineIntervention(mood, safety) {
  // High-intensity or risky moods get breathing exercises
  if (mood.intensity > 0.7 || safety.riskLevel === 'high' || safety.riskLevel === 'critical') {
    return {
      type: 'breathing',
      content: 'Let\'s take a moment to breathe together',
      duration: 60,
      priority: true
    };
  }

  // Anxious or stressed moods get grounding
  if (mood.mood === 'anxious' || mood.mood === 'stressed') {
    return {
      type: 'grounding',
      content: 'Collect the glowing orbs to ground yourself',
      duration: 0,
      priority: false
    };
  }

  // Sad moods get gentle prompts
  if (mood.mood === 'sad' || mood.mood === 'lonely') {
    return {
      type: 'prompt',
      content: 'Take a moment to restore the coral and bring life back to the ocean',
      duration: 0,
      priority: false
    };
  }

  // Default: observe
  return {
    type: 'prompt',
    content: 'Take a moment to observe the ocean and be present',
    duration: 0,
    priority: false
  };
}

const PORT = process.env.PORT || 3001;

server.listen(PORT, () => {
  console.log(`\n🌊 MoodSea Backend Server`);
  console.log(`📡 Server running on port ${PORT}`);
  console.log(`🔌 Socket.io ready for connections`);
  console.log(`🤖 AI Agents initialized`);
  console.log(`\n✨ Ready to transform emotions into immersive experiences\n`);
});
