import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Question, QuizResults } from './types';
import { MediaRenderer } from './media-renderer';

interface QuizResultsProps {
    questions: Question[];
    results: QuizResults;
    onReset: () => void;
}

export const QuizResultsView = ({ questions, results, onReset }: QuizResultsProps) => {
    const calculateScore = () => {
        let correct = 0;
        questions.forEach((question, index) => {
            const userAnswers = results[index] || [];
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
                            {score} / {questions.length}
                        </p>
                        <p className="text-muted-foreground">
                            {score === questions.length
                                ? "Perfect score! 🎉"
                                : score >= questions.length / 2
                                    ? "Good job! 👍"
                                    : "Keep practicing! 💪"}
                        </p>
                    </div>

                    <div className="space-y-4 mt-6 h-64 overflow-y-auto">
                        {questions.map((question, index) => {
                            const userAnswers = results[index] || [];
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

                    <Button onClick={onReset} className="w-full mt-4">
                        Retake Quiz
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
};
