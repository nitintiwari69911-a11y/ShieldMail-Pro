// utils/riskScorer.js

/**
 * Categorizes a raw ML probability score into a structured risk profile.
 * @param {number} score - The probability score from the ML model (0 to 100)
 * @returns {Object} Structured JSON response for the frontend UI
 */
const getRiskProfile = (score) => {
  // Ensure score is within valid bounds
  const normalizedScore = Math.max(0, Math.min(100, Math.round(score)));

  if (normalizedScore <= 30) {
    return {
      score: normalizedScore,
      label: 'SAFE',
      color: 'GREEN',
      hex: '#10b981', // Tailwind emerald-500
      action: 'No action required. Message appears legitimate.',
    };
  } 
  
  if (normalizedScore <= 70) {
    return {
      score: normalizedScore,
      label: 'SUSPICIOUS',
      color: 'YELLOW',
      hex: '#fbbf24', // Tailwind amber-400
      action: 'Proceed with caution. Verify the sender before clicking links.',
    };
  } 
  
  // normalizedScore > 70
  return {
    score: normalizedScore,
    label: 'PHISHING',
    color: 'RED',
    hex: '#f43f5e', // Tailwind rose-500
    action: 'DANGER: Do not click links or provide personal information.',
  };
};

module.exports = { getRiskProfile };