import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEY } from '../constants/ratings';
import { createFeedbackEntry, isValidFeedbackEntry } from '../utils/feedbackUtils';

export const DUPLICATE_SUBMISSION_ERROR = 'DUPLICATE_SUBMISSION';

/**
 * Loads all valid anonymous feedback entries from AsyncStorage, sorted newest first.
 */
export async function loadFeedbackEntries(storage = AsyncStorage) {
  try {
    const raw = await storage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed
      .filter(isValidFeedbackEntry)
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  } catch (error) {
    throw new Error(
      `Unable to load saved feedback from local storage: ${error?.message || 'Unknown error'}`
    );
  }
}

/**
 * Validates and appends a new anonymous feedback entry to AsyncStorage.
 * Prevents duplicate entries with the same submission ID.
 */
export async function saveFeedbackEntry(input, storage = AsyncStorage) {
  const entry = createFeedbackEntry(input);

  const existing = await loadFeedbackEntries(storage);
  const alreadyExists = existing.some((item) => item.id === entry.id);
  if (alreadyExists) {
    const duplicateError = new Error('This feedback has already been submitted.');
    duplicateError.code = DUPLICATE_SUBMISSION_ERROR;
    throw duplicateError;
  }

  const updated = [entry, ...existing];

  try {
    await storage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return { entry, entries: updated };
  } catch (error) {
    throw new Error(
      `Unable to save your feedback right now. Please try again. (${error?.message || 'Storage error'})`
    );
  }
}

/**
 * Replaces persisted entries with a validated array (used for loading synthetic sample data).
 */
export async function replaceFeedbackEntries(entries, storage = AsyncStorage) {
  const validEntries = Array.isArray(entries)
    ? entries
        .filter(isValidFeedbackEntry)
        .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    : [];

  try {
    await storage.setItem(STORAGE_KEY, JSON.stringify(validEntries));
    return validEntries;
  } catch (error) {
    throw new Error(
      `Unable to update stored feedback: ${error?.message || 'Unknown error'}`
    );
  }
}

/**
 * Clears all saved feedback entries from AsyncStorage.
 */
export async function clearFeedbackEntries(storage = AsyncStorage) {
  try {
    await storage.removeItem(STORAGE_KEY);
  } catch (error) {
    throw new Error(
      `Unable to clear stored feedback: ${error?.message || 'Unknown error'}`
    );
  }
}
