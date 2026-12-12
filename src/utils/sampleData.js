/**
 * Synthetic sample feedback entries for optional demonstration and QA preview.
 * Strictly anonymous — contains zero personal identifiers.
 */
export function createSyntheticSampleFeedback() {
  const now = Date.now();
  const hour = 60 * 60 * 1000;

  return [
    {
      id: 'sample_fb_001',
      rating: 5,
      comment: 'Fast check-in and very helpful front desk staff.',
      createdAt: new Date(now - 1 * hour).toISOString(),
    },
    {
      id: 'sample_fb_002',
      rating: 5,
      comment: 'Clean facility and clear signage throughout the lobby.',
      createdAt: new Date(now - 3 * hour).toISOString(),
    },
    {
      id: 'sample_fb_003',
      rating: 4,
      comment: 'Great service overall, though the waiting line was slightly busy.',
      createdAt: new Date(now - 6 * hour).toISOString(),
    },
    {
      id: 'sample_fb_004',
      rating: 4,
      comment: '',
      createdAt: new Date(now - 10 * hour).toISOString(),
    },
    {
      id: 'sample_fb_005',
      rating: 3,
      comment: 'Average experience. Additional seating in the waiting area would help.',
      createdAt: new Date(now - 18 * hour).toISOString(),
    },
    {
      id: 'sample_fb_006',
      rating: 2,
      comment: 'Waited longer than expected before being assisted.',
      createdAt: new Date(now - 26 * hour).toISOString(),
    },
  ];
}
