/**
 * @typedef {Object} MoodClassification
 * @property {string} mood - The primary mood (e.g., "stressed", "happy", "anxious", "sad", "calm")
 * @property {number} intensity - Intensity level from 0.0 to 1.0
 * @property {string[]} signals - Emotional signals or themes detected
 * @property {string} reasoning - LLM's reasoning for the classification
 * @property {boolean} safetyFlag - Whether safety concerns were detected
 */

/**
 * @typedef {Object} WorldState
 * @property {string} waterColor - Hex color for water
 * @property {number} lightIntensity - Light intensity from 0.0 to 1.0
 * @property {number} pollutionLevel - Pollution level from 0.0 to 1.0
 * @property {number} fishCount - Number of fish to display
 * @property {number} fishSpeed - Fish movement speed multiplier
 * @property {string} ambientSound - Sound file identifier
 * @property {string} weather - Weather state ("calm", "stormy", "cloudy")
 * @property {number} waveIntensity - Wave turbulence from 0.0 to 1.0
 * @property {string} skyGradient - Sky/background gradient identifier
 * @property {number} coralHealth - Coral health from 0.0 to 1.0
 * @property {string[]} interactionSuggestions - Suggested interactions for user
 */

/**
 * @typedef {Object} Intervention
 * @property {string} type - Type of intervention ("breathing", "prompt", "grounding")
 * @property {string} content - Content or instructions
 * @property {number} duration - Duration in seconds (for timed interventions)
 * @property {boolean} priority - Whether this is high-priority
 */

/**
 * @typedef {Object} JournalEntry
 * @property {string} id - Unique entry ID
 * @property {string} userId - User ID
 * @property {string} content - Journal entry text
 * @property {MoodClassification} moodClassification - Detected mood
 * @property {WorldState} worldState - Generated world state
 * @property {string} createdAt - ISO timestamp
 * @property {number[]} embedding - Vector embedding for similarity search
 */

module.exports = {};
