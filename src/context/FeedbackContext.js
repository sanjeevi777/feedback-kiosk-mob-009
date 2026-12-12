import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  clearFeedbackEntries,
  DUPLICATE_SUBMISSION_ERROR,
  loadFeedbackEntries,
  replaceFeedbackEntries,
  saveFeedbackEntry,
} from '../storage/feedbackStorage';
import { calculateFeedbackSummary } from '../utils/feedbackUtils';
import { createSyntheticSampleFeedback } from '../utils/sampleData';

const FeedbackContext = createContext(null);

export function FeedbackProvider({ children }) {
  const [entries, setEntries] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [storageError, setStorageError] = useState(null);

  // Synchronous guards to prevent double-tap or re-submission of the same token.
  const activeSubmissionRef = useRef(false);
  const submittedTokensRef = useRef(new Set());

  const refreshFeedback = useCallback(async () => {
    setIsLoading(true);
    setStorageError(null);
    try {
      const loaded = await loadFeedbackEntries();
      setEntries(loaded);
      for (const item of loaded) {
        submittedTokensRef.current.add(item.id);
      }
    } catch (error) {
      setStorageError(
        error?.message || 'Failed to load saved feedback from local storage.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshFeedback();
  }, [refreshFeedback]);

  const submitFeedback = useCallback(async ({ rating, comment = '', submissionToken }) => {
    if (activeSubmissionRef.current) {
      const busyError = new Error('Submission is already in progress.');
      busyError.code = DUPLICATE_SUBMISSION_ERROR;
      throw busyError;
    }

    if (submissionToken && submittedTokensRef.current.has(submissionToken)) {
      const duplicateError = new Error('This feedback has already been submitted.');
      duplicateError.code = DUPLICATE_SUBMISSION_ERROR;
      throw duplicateError;
    }

    activeSubmissionRef.current = true;
    setIsSubmitting(true);
    setStorageError(null);

    try {
      const { entry, entries: updatedEntries } = await saveFeedbackEntry({
        rating,
        comment,
        submissionToken,
      });

      submittedTokensRef.current.add(entry.id);
      setEntries(updatedEntries);
      return entry;
    } catch (error) {
      if (error?.code !== DUPLICATE_SUBMISSION_ERROR) {
        setStorageError(error?.message || 'Unable to save feedback.');
      }
      throw error;
    } finally {
      activeSubmissionRef.current = false;
      setIsSubmitting(false);
    }
  }, []);

  const loadSampleData = useCallback(async () => {
    setStorageError(null);
    try {
      const sample = createSyntheticSampleFeedback();
      const saved = await replaceFeedbackEntries(sample);
      submittedTokensRef.current = new Set(saved.map((item) => item.id));
      setEntries(saved);
    } catch (error) {
      setStorageError(error?.message || 'Unable to load sample data.');
      throw error;
    }
  }, []);

  const clearAllFeedback = useCallback(async () => {
    setStorageError(null);
    try {
      await clearFeedbackEntries();
      submittedTokensRef.current.clear();
      setEntries([]);
    } catch (error) {
      setStorageError(error?.message || 'Unable to clear stored feedback.');
      throw error;
    }
  }, []);

  const summary = useMemo(() => calculateFeedbackSummary(entries), [entries]);

  const value = useMemo(
    () => ({
      entries,
      summary,
      isLoading,
      isSubmitting,
      storageError,
      refreshFeedback,
      submitFeedback,
      loadSampleData,
      clearAllFeedback,
    }),
    [
      entries,
      summary,
      isLoading,
      isSubmitting,
      storageError,
      refreshFeedback,
      submitFeedback,
      loadSampleData,
      clearAllFeedback,
    ]
  );

  return (
    <FeedbackContext.Provider value={value}>{children}</FeedbackContext.Provider>
  );
}

export function useFeedback() {
  const context = useContext(FeedbackContext);
  if (!context) {
    throw new Error('useFeedback must be used within a FeedbackProvider.');
  }
  return context;
}
