import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEY } from '../src/constants/ratings';
import {
  clearFeedbackEntries,
  DUPLICATE_SUBMISSION_ERROR,
  loadFeedbackEntries,
  replaceFeedbackEntries,
  saveFeedbackEntry,
} from '../src/storage/feedbackStorage';

describe('feedbackStorage', () => {
  beforeEach(() => {
    AsyncStorage.__reset();
  });

  test('returns an empty array when storage has no saved feedback', async () => {
    const entries = await loadFeedbackEntries(AsyncStorage);
    expect(entries).toEqual([]);
  });

  test('persists feedback entries and restores them on subsequent app load', async () => {
    await saveFeedbackEntry(
      {
        rating: 4,
        comment: 'Clean kiosk',
        submissionToken: 'session_1',
        createdAt: '2026-12-12T09:00:00.000Z',
      },
      AsyncStorage
    );

    await saveFeedbackEntry(
      {
        rating: 5,
        comment: '',
        submissionToken: 'session_2',
        createdAt: '2026-12-12T10:00:00.000Z',
      },
      AsyncStorage
    );

    // Simulates reopening the app by reading directly from AsyncStorage
    const restored = await loadFeedbackEntries(AsyncStorage);
    expect(restored).toHaveLength(2);
    expect(restored[0]).toMatchObject({
      id: 'session_2',
      rating: 5,
      comment: '',
    });
    expect(restored[1]).toMatchObject({
      id: 'session_1',
      rating: 4,
      comment: 'Clean kiosk',
    });
  });

  test('prevents duplicate submissions with the same submission token', async () => {
    await saveFeedbackEntry(
      {
        rating: 5,
        comment: 'First submit',
        submissionToken: 'dup_token_1',
      },
      AsyncStorage
    );

    await expect(
      saveFeedbackEntry(
        {
          rating: 5,
          comment: 'Accidental double tap',
          submissionToken: 'dup_token_1',
        },
        AsyncStorage
      )
    ).rejects.toMatchObject({
      code: DUPLICATE_SUBMISSION_ERROR,
    });

    const stored = await loadFeedbackEntries(AsyncStorage);
    expect(stored).toHaveLength(1);
    expect(stored[0].comment).toBe('First submit');
  });

  test('handles invalid rating without mutating storage', async () => {
    await expect(
      saveFeedbackEntry({ rating: null, comment: 'No stars' }, AsyncStorage)
    ).rejects.toThrow(/star rating/i);

    const stored = await loadFeedbackEntries(AsyncStorage);
    expect(stored).toEqual([]);
  });

  test('filters out malformed entries stored in AsyncStorage', async () => {
    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([
        {
          id: 'valid_1',
          rating: 3,
          comment: 'Okay',
          createdAt: '2026-12-12T12:00:00.000Z',
        },
        { id: 'broken_1', rating: 7, comment: 'Invalid star' },
      ])
    );

    const loaded = await loadFeedbackEntries(AsyncStorage);
    expect(loaded).toHaveLength(1);
    expect(loaded[0].id).toBe('valid_1');
  });

  test('throws a friendly error when storage read fails or contains corrupt JSON', async () => {
    await AsyncStorage.setItem(STORAGE_KEY, '{corrupt json');
    await expect(loadFeedbackEntries(AsyncStorage)).rejects.toThrow(
      /Unable to load saved feedback/i
    );

    const failingStorage = {
      getItem: jest.fn().mockRejectedValue(new Error('Disk read failed')),
      setItem: jest.fn().mockRejectedValue(new Error('Disk full')),
      removeItem: jest.fn().mockRejectedValue(new Error('Remove failed')),
    };

    await expect(loadFeedbackEntries(failingStorage)).rejects.toThrow(/Disk read failed/i);
    await expect(
      saveFeedbackEntry({ rating: 5, comment: 'Hi' }, {
        ...failingStorage,
        getItem: jest.fn().mockResolvedValue(null),
      })
    ).rejects.toThrow(/Unable to save your feedback/i);
    await expect(clearFeedbackEntries(failingStorage)).rejects.toThrow(
      /Unable to clear stored feedback/i
    );
  });

  test('replaces and clears stored entries cleanly', async () => {
    const replaced = await replaceFeedbackEntries(
      [
        {
          id: 'sample_1',
          rating: 5,
          comment: 'Great',
          createdAt: '2026-12-12T08:00:00.000Z',
        },
      ],
      AsyncStorage
    );
    expect(replaced).toHaveLength(1);

    await clearFeedbackEntries(AsyncStorage);
    const afterClear = await loadFeedbackEntries(AsyncStorage);
    expect(afterClear).toEqual([]);
  });
});
