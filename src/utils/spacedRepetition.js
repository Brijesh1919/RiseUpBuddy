/**
 * Adaptive Spaced Repetition (SM-2 inspired) for Revision Arena.
 * Quality ratings: 1 = Hard (needs sooner review), 3 = Good, 5 = Easy
 */
export function calculateNextReview(card, quality = 3) {
  const prevEase = card?.easeFactor || 2.5;
  const prevReps = card?.repetitions || 0;
  const prevInterval = card?.intervalDays || 0;

  let repetitions = prevReps;
  let intervalDays = 1;

  if (quality < 3) {
    repetitions = 0;
    intervalDays = 1;
  } else {
    repetitions = prevReps + 1;
    if (repetitions === 1) {
      intervalDays = 1;
    } else if (repetitions === 2) {
      intervalDays = 3;
    } else {
      intervalDays = Math.round(prevInterval * prevEase);
    }
  }

  const easeDelta = 0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02);
  const easeFactor = Math.max(1.3, Number((prevEase + easeDelta).toFixed(2)));

  const nextDate = new Date();
  nextDate.setDate(nextDate.getDate() + intervalDays);

  return {
    repetitions,
    intervalDays,
    easeFactor,
    nextReviewAt: nextDate.toISOString(),
    lastReviewedAt: new Date().toISOString(),
  };
}

export function isCardDue(card) {
  if (!card?.nextReviewAt) return true;
  return new Date(card.nextReviewAt).getTime() <= Date.now();
}
