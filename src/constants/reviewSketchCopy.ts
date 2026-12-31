export const REVIEW_SKETCH_COPY_KEYS = [
  'emailLabel',
  'emailValue',
  'vagueError',
  'fieldError',
  'submit',
  'requestLabel',
  'slowLabel',
  'readyLabel',
  'currentLabel',
  'upgradedLabel',
] as const;

export type ReviewSketchCopyKey = (typeof REVIEW_SKETCH_COPY_KEYS)[number];

export type ReviewSketchCopy = Record<ReviewSketchCopyKey, string>;

type Translate = (key: string) => string;

/** Resolve illustration copy from the common catalog. Throws if a key is missing. */
export const readReviewSketchCopy = (t: Translate): ReviewSketchCopy => {
  const copy = {} as ReviewSketchCopy;

  for (const key of REVIEW_SKETCH_COPY_KEYS) {
    const path = `services.sketch.${key}`;
    const value = t(path);

    if (typeof value !== 'string' || value.length === 0 || value === path) {
      throw new Error(`Missing review sketch translation: ${path}`);
    }

    copy[key] = value;
  }

  return copy;
};
