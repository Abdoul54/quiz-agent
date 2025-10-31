'use client';

import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

// Define types for better structure
type MediaType = 'image' | 'video' | 'audio';

type Question = {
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

const Page = () => {
    const [quizzResults, setQuizzResults] = useState<Record<number, string[]>>({});
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [showResults, setShowResults] = useState(false);

    const quizz: Question[] = [
        {
            type: 'multiple-choice',
            question: 'Which Countries are in Europe?',
            media: {
                type: 'image',
                url: 'https://images.pexels.com/photos/9494908/pexels-photo-9494908.jpeg',
                alt: 'Map of Europe'
            },
            options: [
                { text: 'France', correct: true },
                { text: 'Brazil', correct: false },
                { text: 'Germany', correct: true },
                { text: 'Japan', correct: false },
            ],
        },
        {
            type: 'true-false',
            question: 'The Earth is flat.',
            media: {
                type: 'video',
                url: 'https://www.pexels.com/download/video/856142/'
            },
            options: [
                { text: 'True', correct: false },
                { text: 'False', correct: true },
            ],
        },
        {
            type: 'single-choice',
            question: 'What instrument is playing in this audio?',
            media: {
                type: 'audio',
                url: 'https://assets.mixkit.co/active_storage/sfx/2338/2338-preview.mp3'
            },
            options: [
                { text: 'Piano', correct: false },
                { text: 'Guitar', correct: true },
                { text: 'Violin', correct: false },
                { text: 'Drums', correct: false },
            ],
        }
    ];

    // Media renderer component
    const MediaRenderer = ({ media }: { media?: Question['media'] }) => {
        if (!media) return null;

        return (
            <div className="mb-4 rounded-lg overflow-hidden bg-muted/50">
                {media.type === 'image' && (
                    <img
                        src={media.url}
                        alt={media.alt || 'Question media'}
                        className="w-full h-auto max-h-80 object-cover"
                    />
                )}
                {media.type === 'video' && (
                    <video
                        className="w-full max-h-80 object-cover"
                        preload="metadata"
                        loop
                        autoPlay
                    >
                        <source src={media.url} type="video/mp4" />
                        Your browser does not support the video tag.
                    </video>
                )}
                {media.type === 'audio' && (
                    <div className="p-4">
                        <audio
                            className="w-full"
                            preload="metadata"
                            controls
                            controlsList="nodownload noremoteplayback noplaybackrate"
                        >
                            <source src={media.url} type="audio/mpeg" />
                            Your browser does not support the audio tag.
                        </audio>
                    </div>
                )}
            </div>
        );
    };

    // Calculate score
    const calculateScore = () => {
        let correct = 0;
        quizz.forEach((question, index) => {
            const userAnswers = quizzResults[index] || [];
            const correctAnswers = question?.options.filter(o => o.correct).map(o => o.text);

            if (question?.type === 'multiple-choice') {
                const isCorrect =
                    correctAnswers.length === userAnswers.length &&
                    correctAnswers.every(ans => userAnswers.includes(ans));
                if (isCorrect) correct++;
            } else {
                if (userAnswers.length === 1 && correctAnswers.includes(userAnswers[0])) {
                    correct++;
                }
            }
        });
        return correct;
    };

    // Reset quiz
    const handleReset = () => {
        setQuizzResults({});
        setCurrentQuestionIndex(0);
        setShowResults(false);
    };

    // Show results screen
    if (showResults) {
        const score = calculateScore();
        return (
            <div className="flex flex-col justify-center items-center min-h-full bg-muted/30 p-4">
                <Card className="w-full max-w-2xl">
                    <CardHeader className="text-center text-2xl font-bold mb-4">
                        Quiz Results
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="text-center">
                            <p className="text-4xl font-bold mb-2">
                                {score} / {quizz.length}
                            </p>
                            <p className="text-muted-foreground">
                                {score === quizz.length
                                    ? "Perfect score! 🎉"
                                    : score >= quizz.length / 2
                                        ? "Good job! 👍"
                                        : "Keep practicing! 💪"}
                            </p>
                        </div>

                        <div className="space-y-4 mt-6">
                            {quizz.map((question, index) => {
                                const userAnswers = quizzResults[index] || [];
                                const correctAnswers = question?.options.filter(o => o.correct).map(o => o.text);

                                let isCorrect = false;
                                if (question?.type === 'multiple-choice') {
                                    isCorrect =
                                        correctAnswers.length === userAnswers.length &&
                                        correctAnswers.every(ans => userAnswers.includes(ans));
                                } else {
                                    isCorrect = userAnswers.length === 1 && correctAnswers.includes(userAnswers[0]);
                                }

                                return (
                                    <div key={index} className="border rounded-lg p-4">
                                        {question?.media && (
                                            <div className="mb-3">
                                                <MediaRenderer media={question?.media} />
                                            </div>
                                        )}
                                        <p className="font-semibold mb-2">
                                            Q{index + 1}: {question?.question}
                                        </p>
                                        <p className={`text-sm ${isCorrect ? 'text-green-600' : 'text-red-600'}`}>
                                            {isCorrect ? '✓ Correct' : '✗ Incorrect'}
                                        </p>
                                        <p className="text-sm text-muted-foreground mt-1">
                                            Your answer: {userAnswers.join(', ') || 'No answer'}
                                        </p>
                                        {!isCorrect && (
                                            <p className="text-sm text-green-600 mt-1">
                                                Correct answer: {correctAnswers.join(', ')}
                                            </p>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        <Button onClick={handleReset} className="w-full mt-4">
                            Retake Quiz
                        </Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    const currentQuestion = quizz[currentQuestionIndex];

    return (
        <div className="flex flex-col justify-center items-center min-h-full bg-muted/30 p-4">
            <Card className="w-full max-w-2xl">
                <CardHeader className="text-center">
                    <div className="text-sm text-muted-foreground mb-2">
                        Question {currentQuestionIndex + 1} of {quizz.length}
                    </div>
                    <div className="text-2xl font-bold">
                        {currentQuestion?.question}
                    </div>
                </CardHeader>
                <CardContent className="space-y-4">
                    {/* Media section */}
                    <MediaRenderer media={currentQuestion?.media} />

                    {/* Multiple Choice */}
                    {currentQuestion?.type === "multiple-choice" && currentQuestion?.options.map((option) => (
                        <Label key={option.text} htmlFor={option.text} className="flex items-center gap-2 p-2 w-full border rounded-md cursor-pointer hover:bg-muted">
                            <Checkbox
                                id={option.text}
                                checked={quizzResults[currentQuestionIndex]?.includes(option.text) || false}
                                onCheckedChange={(value) => {
                                    const currentAnswers = quizzResults[currentQuestionIndex] || [];
                                    if (value) {
                                        setQuizzResults({
                                            ...quizzResults,
                                            [currentQuestionIndex]: [...currentAnswers, option.text]
                                        });
                                    } else {
                                        setQuizzResults({
                                            ...quizzResults,
                                            [currentQuestionIndex]: currentAnswers.filter((o) => o !== option.text)
                                        });
                                    }
                                }}
                            />
                            {option.text}
                        </Label>
                    ))}

                    {/* True/False or Single Choice */}
                    {(currentQuestion?.type === "true-false" || currentQuestion?.type === "single-choice") && (
                        <RadioGroup
                            value={quizzResults[currentQuestionIndex]?.[0] || ""}
                            onValueChange={(value) => {
                                setQuizzResults({
                                    ...quizzResults,
                                    [currentQuestionIndex]: [value]
                                });
                            }}
                        >
                            {currentQuestion?.options.map((option) => (
                                <div key={option.text} className="flex items-center gap-2 p-2 border rounded-md hover:bg-muted">
                                    <RadioGroupItem value={option.text} id={option.text} />
                                    <Label htmlFor={option.text} className="w-full cursor-pointer">{option.text}</Label>
                                </div>
                            ))}
                        </RadioGroup>
                    )}
                </CardContent>
            </Card>
            <div className="flex justify-between w-full max-w-2xl gap-2">
                <Button
                    className="mt-4"
                    onClick={() => setCurrentQuestionIndex(currentQuestionIndex - 1)}
                    disabled={currentQuestionIndex === 0}
                    variant="outline"
                >
                    Previous
                </Button>
                {currentQuestionIndex < quizz.length - 1 ? (
                    <Button
                        className="mt-4"
                        onClick={() => setCurrentQuestionIndex(currentQuestionIndex + 1)}
                    >
                        Next
                    </Button>
                ) : (
                    <Button
                        className="mt-4"
                        onClick={() => setShowResults(true)}
                    >
                        Submit Quiz
                    </Button>
                )}
            </div>
        </div>
    );
}

export default Page;