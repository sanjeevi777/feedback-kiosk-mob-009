import { MAX_COMMENT_LENGTH } from '../src/constants/ratings';
import {
  calculateFeedbackSummary,
  createFeedbackEntry,
  generateSubmissionToken,
  getRatingLabel,
  isValidFeedbackEntry,
  validateComment,
  validateRating,
} from '../src/utils/feedbackUtils';
import { createSyntheticSampleFeedback } from '../src/utils/sampleData';

describe('validateRating', () => {
  test('accepts whole star ratings from 1 to 5', () => {
    [1, 2, 3, 4, 5].forEach((rating) => {
      const result = validateRating(rating);
      expect(result.isValid).toBe(true);
      expect(result.error).toBeNull();
    });
  });

  test('rejects missing ratings with a clear validation message', () => {
    [null, undefined, ''].forEach((value) => {
      const result = validateRating(value);
      expect(result.isValid).toBe(false);
      expect(result.error).toMatch(/select a star rating/i);
    });
  });

  test('rejects out-of-range or non-integer ratings', () => {
    [0, -1, 6, 3.5, '5', NaN].forEach((value) => {
      const result = validateRating(value);
      expect(result.isValid).toBe(false);
      expect(result.error).toBeTruthy();
    });
  });
});

describe('validateComment', () => {
  test('allows empty or omitted comments', () => {
    expect(validateComment('')).toEqual({
      isValid: true,
      error: null,
      sanitized: '',
    });
    expect(validateComment(null)).toEqual({
      isValid: true,
      error: null,
      sanitized: '',
    });
    expect(validateComment('   ')).toEqual({
      isValid: true,
      error: null,
      sanitized: '',
    });
  });

  test('trims surrounding whitespace on valid comments', () => {
    const result = validateComment('  Friendly staff and quick service!  ');
    expect(result.isValid).toBe(true);
    expect(result.sanitized).toBe('Friendly staff and quick service!');
  });

  test('rejects comments exceeding the maximum length', () => {
    const tooLong = 'a'.repeat(MAX_COMMENT_LENGTH + 1);
    const result = validateComment(tooLong);
    expect(result.isValid).toBe(false);
    expect(result.error).toMatch(/500 characters or fewer/i);
  });
});

describe('createFeedbackEntry', () => {
  test('creates a strictly anonymous entry with only rating, comment, id, and createdAt', () => {
    const entry = createFeedbackEntry({
      rating: 5,
      comment: '  Great kiosk!  ',
      submissionToken: 'token_abc',
      createdAt: '2026-12-12T10:00:00.000Z',
    });

    expect(entry).toEqual({
      id: 'token_abc',
      rating: 5,
      comment: 'Great kiosk!',
      createdAt: '2026-12-12T10:00:00.000Z',
    });
    expect(Object.keys(entry).sort()).toEqual(['comment', 'createdAt', 'id', 'rating']);
  });

  test('throws when rating is missing or invalid', () => {
    expect(() => createFeedbackEntry({ rating: null, comment: 'Test' })).toThrow(
      /star rating/i
    );
  });

  test('generates unique submission tokens', () => {
    const tokenA = generateSubmissionToken();
    const tokenB = generateSubmissionToken();
    expect(tokenA).not.toBe(tokenB);
  });
});

describe('calculateFeedbackSummary', () => {
  test('returns zeroed metrics for an empty dataset', () => {
    const summary = calculateFeedbackSummary([]);

    expect(summary.totalCount).toBe(0);
    expect(summary.averageRating).toBe(0);
    expect(summary.formattedAverage).toBe('0.0');
    expect(summary.commentsCount).toBe(0);
    expect(summary.positivePercentage).toBe(0);
    expect(summary.distribution.map((d) => d.star)).toEqual([5, 4, 3, 2, 1]);
    expect(summary.distribution.every((d) => d.count === 0 && d.percentage === 0)).toBe(
      true
    );
  });

  test('calculates total, average, positive percentage, and distribution accurately', () => {
    const entries = [
      { id: '1', rating: 5, comment: 'Excellent', createdAt: '2026-12-12T10:00:00.000Z' },
      { id: '2', rating: 5, comment: '', createdAt: '2026-12-12T10:05:00.000Z' },
      { id: '3', rating: 4, comment: 'Good visit', createdAt: '2026-12-12T10:10:00.000Z' },
      { id: '4', rating: 2, comment: 'Long wait', createdAt: '2026-12-12T10:15:00.000Z' },
    ];

    const summary = calculateFeedbackSummary(entries);

    expect(summary.totalCount).toBe(4);
    expect(summary.averageRating).toBe(4);
    expect(summary.formattedAverage).toBe('4.0');
    expect(summary.commentsCount).toBe(3);
    expect(summary.positivePercentage).toBe(75);
    expect(summary.countsByStar).toEqual({ 1: 0, 2: 1, 3: 0, 4: 1, 5: 2 });

    const fiveStar = summary.distribution.find((d) => d.star === 5);
    const fourStar = summary.distribution.find((d) => d.star === 4);
    const twoStar = summary.distribution.find((d) => d.star === 2);
    expect(fiveStar).toMatchObject({ count: 2, percentage: 50 });
    expect(fourStar).toMatchObject({ count: 1, percentage: 25 });
    expect(twoStar).toMatchObject({ count: 1, percentage: 25 });
  });

  test('ignores invalid entries when computing summary', () => {
    const entries = [
      { id: '1', rating: 5, comment: 'Valid', createdAt: '2026-12-12T10:00:00.000Z' },
      { id: 'bad', rating: 99, comment: 'Invalid', createdAt: '2026-12-12T10:00:00.000Z' },
      null,
    ];

    const summary = calculateFeedbackSummary(entries);
    expect(summary.totalCount).toBe(1);
    expect(summary.formattedAverage).toBe('5.0');
  });

  test('synthetic sample data passes entry validation and produces expected metrics', () => {
    const sample = createSyntheticSampleFeedback();
    expect(sample.every(isValidFeedbackEntry)).toBe(true);

    const summary = calculateFeedbackSummary(sample);
    expect(summary.totalCount).toBe(6);
    expect(summary.formattedAverage).toBe('3.8');
    expect(getRatingLabel(5)).toBe('Excellent');
  });
});
