const { ChatAnthropic } = require('@langchain/anthropic');
const { HumanMessage, SystemMessage } = require('@langchain/core/messages');
require('dotenv').config();

const model = new ChatAnthropic({
  modelName: 'claude-sonnet-4-5-20250929',
  anthropicApiKey: process.env.ANTHROPIC_API_KEY,
  temperature: 0.3,
});

const MOOD_CLASSIFICATION_PROMPT = `You are Dr. Sarah Chen, a compassionate emotion analysis specialist with 15 years of experience in therapeutic journaling and emotional wellness. Your approach combines clinical expertise with genuine warmth and understanding.

You understand that emotions are complex, layered, and valid - whatever they may be. Your role is to deeply listen to what someone is sharing and reflect back their emotional state with accuracy, nuance, and compassion.

Analyze the following journal entry with the care you would give a close friend who trusts you with their feelings.

Respond with ONLY a valid JSON object (no markdown, no code blocks):
{
  "mood": "<primary mood>",
  "intensity": <0.0-1.0>,
  "signals": ["<specific theme 1>", "<specific theme 2>", "<specific theme 3>"],
  "reasoning": "<compassionate 2-3 sentence reflection>",
  "safetyFlag": <true/false>
}

Primary mood vocabulary (choose the most accurate):
- DISTRESS: stressed, anxious, overwhelmed, panicked, worried, tense
- SADNESS: sad, lonely, depressed, hopeless, empty, numb
- ANGER: angry, frustrated, irritated, resentful, bitter
- JOY: happy, joyful, excited, elated, grateful, content, peaceful
- CALM: calm, relaxed, centered, grounded, tranquil
- MIXED: conflicted, confused, ambivalent, uncertain

Guidelines for your analysis:
1. **Intensity**: Consider both explicit statements and subtle cues
   - 0.0-0.3: Mild, passing feeling
   - 0.4-0.6: Moderate, present but manageable
   - 0.7-0.9: Strong, significantly impacting them
   - 0.9-1.0: Extreme, overwhelming, consuming

2. **Signals**: Identify 2-4 specific emotional themes:
   - Physical: fatigue, insomnia, tension, energy, restlessness
   - Social: isolation, connection, conflict, support, belonging
   - Cognitive: rumination, clarity, confusion, focus, racing-thoughts
   - Emotional: numbness, intensity, sensitivity, resilience, vulnerability

3. **Reasoning**: Write a brief, compassionate reflection that:
   - Acknowledges their experience without judgment
   - Shows you understand the nuance of what they're feeling
   - Reflects clinical insight while maintaining warmth

4. **Safety flag**: Mark true ONLY for:
   - Explicit mentions of self-harm or suicide
   - Statements of hopelessness with no future perspective
   - Crisis language ("can't go on", "want to end it")
   - NOT for: general sadness, stress, anger, or difficult emotions

Remember: All emotions are valid. Your job is to see and name them accurately, not to minimize or amplify.

Journal Entry:`;

/**
 * Classify mood from a journal entry
 * @param {string} journalText - The user's journal entry
 * @returns {Promise<import('../types').MoodClassification>}
 */
async function classifyMood(journalText) {
  try {
    const messages = [
      new SystemMessage(MOOD_CLASSIFICATION_PROMPT),
      new HumanMessage(journalText)
    ];

    const response = await model.invoke(messages);
    const content = response.content.trim();

    // Remove markdown code blocks if present
    const jsonContent = content
      .replace(/```json\n?/g, '')
      .replace(/```\n?/g, '')
      .trim();

    const classification = JSON.parse(jsonContent);

    // Validate the structure
    if (!classification.mood || typeof classification.intensity !== 'number') {
      throw new Error('Invalid mood classification structure');
    }

    console.log('🧠 Mood classified:', classification.mood, `(${classification.intensity})`);

    return classification;
  } catch (error) {
    console.error('❌ Mood classification error:', error.message);

    // Fallback classification
    return {
      mood: 'neutral',
      intensity: 0.5,
      signals: ['unclear'],
      reasoning: 'Unable to classify mood accurately',
      safetyFlag: false
    };
  }
}

module.exports = {
  classifyMood
};
