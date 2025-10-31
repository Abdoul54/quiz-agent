'use client';

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Question, QuizResults } from './types';
import { QuizQuestion } from './quiz-question';
import { QuizResultsView } from './quiz-results';
import { CheckCircle2, XCircle } from "lucide-react";

interface QuizProps {
    questions: Question[];
    onComplete?: (score: number, results: QuizResults) => void;
}

export const Quiz = ({ questions, onComplete }: QuizProps) => {
    console.log(questions);

    const [quizResults, setQuizResults] = useState<QuizResults>({});
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [showResults, setShowResults] = useState(false);
    const [showFeedback, setShowFeedback] = useState(false);

    const handleReset = () => {
        setQuizResults({});
        setCurrentQuestionIndex(0);
        setShowResults(false);
        setShowFeedback(false);
    };

    const checkAnswer = () => {
        setShowFeedback(true);
    };

    const goToNextQuestion = () => {
        setCurrentQuestionIndex(currentQuestionIndex + 1);
        setShowFeedback(false);
    };

    const goToPreviousQuestion = () => {
        setCurrentQuestionIndex(currentQuestionIndex - 1);
        setShowFeedback(false);
    };

    const isCurrentAnswerCorrect = () => {
        const userAnswers = quizResults[currentQuestionIndex] || [];
        const correctAnswers = currentQuestion.options.filter(o => o.correct).map(o => o.text);

        if (currentQuestion.type === 'multiple-choice') {
            return correctAnswers.length === userAnswers.length &&
                correctAnswers.every(ans => userAnswers.includes(ans));
        } else {
            return userAnswers.length === 1 && correctAnswers.includes(userAnswers[0]);
        }
    };

    const handleSubmit = () => {
        setShowResults(true);
        if (onComplete) {
            const score = calculateScore();
            onComplete(score, quizResults);
        }
    };

    const calculateScore = () => {
        let correct = 0;
        questions.forEach((question, index) => {
            const userAnswers = quizResults[index] || [];
            const correctAnswers = question.options.filter(o => o.correct).map(o => o.text);

            if (question.type === 'multiple-choice') {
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

    if (showResults) {
        return <QuizResultsView questions={questions} results={quizResults} onReset={handleReset} />;
    }

    const currentQuestion = questions?.[currentQuestionIndex];
    const currentAnswers = quizResults[currentQuestionIndex] || [];
    const isAnswered = currentAnswers.length > 0;
    const isCorrect = isCurrentAnswerCorrect();

    return (
        <div className="flex flex-col justify-center items-center min-h-full bg-muted/30 p-4">
            <Card className="w-full max-w-2xl">
                <CardHeader className="text-center">
                    <div className="text-sm text-muted-foreground mb-2">
                        Question {currentQuestionIndex + 1} of {questions?.length}
                    </div>
                    <div className="text-2xl font-bold">
                        {currentQuestion?.question}
                    </div>
                </CardHeader>
                <CardContent>
                    <QuizQuestion
                        question={currentQuestion}
                        questionIndex={currentQuestionIndex}
                        selectedAnswers={quizResults[currentQuestionIndex] || []}
                        onAnswerChange={(answers) => {
                            setQuizResults({
                                ...quizResults,
                                [currentQuestionIndex]: answers
                            });
                            setShowFeedback(false);
                        }}
                        showFeedback={showFeedback}
                    />
                    {!isAnswered && !showFeedback && (
                        <p className="text-sm text-muted-foreground mt-4 text-center">
                            Please select an answer to continue
                        </p>
                    )}
                    {showFeedback && (
                        <div className={`mt-4 p-4 rounded-lg border-2 ${isCorrect ? 'bg-green-50 border-green-500' : 'bg-red-50 border-red-500'}`}>
                            <div className="flex items-center gap-2">
                                {isCorrect ? (
                                    <>
                                        <CheckCircle2 className="h-5 w-5 text-green-600" />
                                        <span className="font-semibold text-green-700">Correct!</span>
                                    </>
                                ) : (
                                    <>
                                        <XCircle className="h-5 w-5 text-red-600" />
                                        <span className="font-semibold text-red-700">Incorrect</span>
                                    </>
                                )}
                            </div>
                            {!isCorrect && (
                                <p className="mt-2 text-sm text-gray-700">
                                    Correct answer(s): {currentQuestion.options.filter(o => o.correct).map(o => o.text).join(', ')}
                                </p>
                            )}
                        </div>
                    )}
                </CardContent>
            </Card>
            <div className="flex justify-between w-full max-w-2xl gap-2">
                <Button
                    className="mt-4"
                    onClick={goToPreviousQuestion}
                    disabled={currentQuestionIndex === 0}
                    variant="outline"
                >
                    Previous
                </Button>
                {!showFeedback ? (
                    <Button
                        className="mt-4"
                        onClick={checkAnswer}
                        disabled={!isAnswered}
                    >
                        Check Answer
                    </Button>
                ) : currentQuestionIndex < questions?.length - 1 ? (
                    <Button
                        className="mt-4"
                        onClick={goToNextQuestion}
                    >
                        Next Question
                    </Button>
                ) : (
                    <Button
                        className="mt-4"
                        onClick={handleSubmit}
                    >
                        View Final Results
                    </Button>
                )}
            </div>
        </div>
    );
};
