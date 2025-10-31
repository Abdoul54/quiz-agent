export type MediaType = 'image' | 'video' | 'audio';

export type Question = {
    type: 'multiple-choice' | 'true-false' | 'single-choice';
    question: string;
    media?: {
        type: MediaType;
        url: string;
        alt?: string; // For images
    };
    options: {
        text: string;
        correct: boolean;
    }[];
};

export type QuizResults = Record<number, string[]>;
