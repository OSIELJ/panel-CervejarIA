/**
 * Calculate total points based on points per real and amount
 * @param {number} pointsPerReal - Points per 1 real
 * @param {number} amountReais - Amount in reais
 * @returns {number} Total points
 */
export const calculatePointsFromAmount = (pointsPerReal, amountReais) => {
  if (!pointsPerReal || !amountReais) {
    return 0;
  }
  
  return Math.round(pointsPerReal * amountReais);
};

/**
 * Validate points value
 * @param {number} points - Points value
 * @returns {boolean} True if valid
 */
export const validatePoints = (points) => {
  return points > 0 && Number.isInteger(points);
};

/**
 * Validate amount in reais
 * @param {number} amount - Amount in reais
 * @returns {boolean} True if valid
 */
export const validateAmount = (amount) => {
  return amount > 0;
};

/**
 * Validate points per real
 * @param {number} pointsPerReal - Points per real
 * @returns {boolean} True if valid
 */
export const validatePointsPerReal = (pointsPerReal) => {
  return pointsPerReal > 0;
};

