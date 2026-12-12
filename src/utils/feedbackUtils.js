import {
  DISTRIBUTION_ORDER,
  MAX_COMMENT_LENGTH,
  MAX_RATING,
  MIN_RATING,
  RATING_LABELS,
} from '../constants/ratings';

/**
 * Generates a unique token for a single feedback session to prevent duplicate submissions.
 */
export function generateSubmissionToken() {
  const timestamp = Date.now().toString(36);
  const randomPart = Math.random().toString(36).slice(2, 10);
  return `fb_${timestamp}_${randomPart}`;
}

/**
 * Validates that a rating is an integer between 1 and 5 inclusive.
 */
export function validateRating(rating) {
  if (rating === null || rating === undefined || rating === '') {
    return {
      isValid: false,
      error: 'Please select a star rating from 1 to 5 before continuing.',
    };
  }

  if (
    typeof rating !== 'number' ||
    !Number.isInteger(rating) ||
    rating < MIN_RATING ||
    rating > MAX_RATING
  ) {
    return {
      isValid: false,
      error: 'Rating must be a whole number between 1 and 5 stars.',
    };
  }

  return { isValid: true, error: null };
}

/**
 * Trims optional comment text and validates maximum length.
 */
export function sanitizeComment(comment) {
  if (typeof comment !== 'string') {
    return '';
  }
  return comment.trim();
}

export function validateComment(comment) {
  if (comment === null || comment === undefined || comment === '') {
    return { isValid: true, error: null, sanitized: '' };
  }

  if (typeof comment !== 'string') {
    return {
      isValid: false,
      error: 'Comment must be valid text.',
      sanitized: '',
    };
  }

  const sanitized = sanitizeComment(comment);
  if (sanitized.length > MAX_COMMENT_LENGTH) {
    return {
      isValid: false,
      error: `Comments must be ${MAX_COMMENT_LENGTH} characters or fewer.`,
      sanitized,
    };
  }

  return { isValid: true, error: null, sanitized };
}

/**
 * Validates and constructs a normalized anonymous feedback record.
 * Deliberately excludes any personal identifiers.
 */
export function createFeedbackEntry({ rating, comment = '', submissionToken, createdAt }) {
  const ratingResult = validateRating(rating);
  if (!ratingResult.isValid) {
    throw new Error(ratingResult.error);
  }

  const commentResult = validateComment(comment);
  if (!commentResult.isValid) {
    throw new Error(commentResult.error);
  }

  const id =
    typeof submissionToken === 'string' && submissionToken.trim().length > 0
      ? submissionToken.trim()
      : generateSubmissionToken();

  const timestamp =
    typeof createdAt === 'string' && !Number.isNaN(Date.parse(createdAt))
      ? createdAt
      : new Date().toISOString();

  return {
    id,
    rating,
    comment: commentResult.sanitized,
    createdAt: timestamp,
  };
}

/**
 * Type-guard / schema check for persisted feedback entries loaded from storage.
 */
export function isValidFeedbackEntry(entry) {
  if (!entry || typeof entry !== 'object') {
    return false;
  }

  const ratingResult = validateRating(entry.rating);
  if (!ratingResult.isValid) {
    return false;
  }

  if (typeof entry.id !== 'string' || entry.id.trim().length === 0) {
    return false;
  }

  if (typeof entry.comment !== 'string') {
    return false;
  }

  if (typeof entry.createdAt !== 'string' || Number.isNaN(Date.parse(entry.createdAt))) {
    return false;
  }

  return true;
}

/**
 * Computes summary metrics and 5-to-1 rating distribution from stored feedback entries.
 */
export function calculateFeedbackSummary(entries) {
  const validEntries = Array.isArray(entries) ? entries.filter(isValidFeedbackEntry) : [];
  const totalCount = validEntries.length;

  const countsByStar = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let ratingSum = 0;
  let commentsCount = 0;
  let positiveCount = 0;

  for (const entry of validEntries) {
    countsByStar[entry.rating] += 1;
    ratingSum += entry.rating;
    if (entry.comment.trim().length > 0) {
      commentsCount += 1;
    }
    if (entry.rating >= 4) {
      positiveCount += 1;
    }
  }

  const averageRating = totalCount > 0 ? Number((ratingSum / totalCount).toFixed(2)) : 0;
  const positivePercentage =
    totalCount > 0 ? Math.round((positiveCount / totalCount) * 100) : 0;

  const distribution = DISTRIBUTION_ORDER.map((star) => {
    const count = countsByStar[star];
    const percentage = totalCount > 0 ? Math.round((count / totalCount) * 100) : 0;
    return {
      star,
      label: RATING_LABELS[star],
      count,
      percentage,
    };
  });

  return {
    totalCount,
    averageRating,
    formattedAverage: totalCount > 0 ? (ratingSum / totalCount).toFixed(1) : '0.0',
    commentsCount,
    positivePercentage,
    countsByStar,
    distribution,
  };
}

/**
 * Returns the human-readable label for a 1–5 star rating.
 */
export function getRatingLabel(rating) {
  return RATING_LABELS[rating] || '';
}

/**
 * Formats an ISO timestamp for display in the summary dashboard.
 */
export function formatFeedbackDate(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return 'Unknown date';
  }

  try {
    return date.toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return isoString.slice(0, 16).replace('T', ' ');
  }
}
