import type { IllustrationName } from '../../components/v3/ObjectIllustration';

/** One block of a guide: a heading, then a list, numbered steps and/or paragraphs. */
export type GuideSection = { h: string; p?: string[]; list?: string[]; steps?: string[]; warn?: string };

/** Symptom → likely cause → what to do: the quick diagnosis table at the top of a guide. */
export type GuideRow = { symptom: string; cause: string; action: string };

export type Guide = {
  slug: string;
  category: string;
  /** Object page under /reparation/ the guide sends to. */
  objectSlug: string;
  /** Category slug for « Publier une demande ». */
  publishCategory: string;
  illustration: IllustrationName;
  title: string;
  /** Under 155 characters. */
  description: string;
  /** Two or three sentences that answer the question before the detail. */
  answer: string;
  table?: GuideRow[];
  sections: GuideSection[];
  faq?: [string, string][];
  /** What to write in the demande so the offers are accurate. */
  brief: string[];
  minutes: number;
  updated: string;
  reviewedBy?: { name: string; repairerId: string };
};
