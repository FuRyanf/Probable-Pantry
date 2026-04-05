export type PhotoCandidateDraft = {
  candidateName: string;
  canonicalName?: string;
  quantityValue?: number;
  quantityUnit?: string;
  location?: string;
  confidence?: number;
};

export async function mockParsePhoto(_storageKey: string): Promise<PhotoCandidateDraft[]> {
  return [
    {
      candidateName: 'Bananas',
      canonicalName: 'bananas',
      quantityValue: 6,
      quantityUnit: 'count',
      location: 'counter',
      confidence: 0.81,
    },
    {
      candidateName: 'Spinach',
      canonicalName: 'spinach',
      quantityValue: 1,
      quantityUnit: 'bag',
      location: 'fridge',
      confidence: 0.74,
    },
  ];
}
