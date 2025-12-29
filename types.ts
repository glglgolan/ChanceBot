
export interface UserDetails {
  firstName: string;
  lastName: string;
  email: string;
}

export interface QuestionnaireAnswers {
  year: string;
  goals: string;
  person: string;
  quote: string;
  role: string;
  lessons: string;
  summary: string;
}

export interface AppState {
  step: 'hero' | 'personal' | 'image' | 'questions' | 'result';
  userDetails: UserDetails;
  userPhoto: string | null;
  selectedFrame: string;
  generatedImages: string[];
  selectedImage: string | null;
  answers: QuestionnaireAnswers;
  generatedPost: string | null;
  isInfluencer: boolean;
}

export const FRAMES = [
  'frame1', 'frame2', 'frame3', 'frame4', 'frame5', 'frame6'
];

/**
 * Cloudinary Assets Mapping.
 * All currently pointed to the same URL as requested for initial setup.
 */
export const FRAME_ASSETS: Record<string, string> = {
  frame1: "https://res.cloudinary.com/dqtk112at/image/upload/v1766957731/frame1_ozj1uh.png",
  frame2: "https://res.cloudinary.com/dqtk112at/image/upload/v1766957731/frame1_ozj1uh.png",
  frame3: "https://res.cloudinary.com/dqtk112at/image/upload/v1766957731/frame1_ozj1uh.png",
  frame4: "https://res.cloudinary.com/dqtk112at/image/upload/v1766957731/frame1_ozj1uh.png",
  frame5: "https://res.cloudinary.com/dqtk112at/image/upload/v1766957731/frame1_ozj1uh.png",
  frame6: "https://res.cloudinary.com/dqtk112at/image/upload/v1766957731/frame1_ozj1uh.png",
};
