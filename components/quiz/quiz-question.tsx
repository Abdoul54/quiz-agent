import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Question } from './types';
import { MediaRenderer } from './media-renderer';

interface QuizQuestionProps {
    question: Question;
    questionIndex: number;
    selectedAnswers: string[];
    onAnswerChange: (answers: string[]) => void;
    showFeedback?: boolean;
}

export const QuizQuestion = ({
    question,
    questionIndex,
    selectedAnswers,
    onAnswerChange,
    showFeedback = false,
}: QuizQuestionProps) => {
    const getOptionClassName = (optionText: string, isCorrect: boolean) => {
        if (!showFeedback) {
            return "flex items-center gap-2 p-2 w-full border rounded-md cursor-pointer hover:bg-muted";
        }

        const isSelected = selectedAnswers.includes(optionText);

        if (isCorrect) {
            return `flex items-center gap-2 p-2 w-full border-2 rounded-md ${isSelected ? 'bg-green-100 border-green-500' : 'bg-green-50 border-green-300'
                }`;
        }

        if (isSelected && !isCorrect) {
            return "flex items-center gap-2 p-2 w-full border-2 rounded-md bg-red-100 border-red-500";
        }

        return "flex items-center gap-2 p-2 w-full border rounded-md opacity-50";
    };

    return (
        <div className="space-y-4">
            {/* Media section */}
            <MediaRenderer media={question?.media} />

            {/* Multiple Choice */}
            {question?.type === "multiple-choice" && question?.options.map((option) => (
                <Label
                    key={option.text}
                    htmlFor={`${questionIndex}-${option.text}`}
                    className={getOptionClassName(option.text, option.correct)}
                >
                    <Checkbox
                        id={`${questionIndex}-${option.text}`}
                        checked={selectedAnswers.includes(option.text)}
                        onCheckedChange={(value) => {
                            if (showFeedback) return; // Disable changes after feedback
                            if (value) {
                                onAnswerChange([...selectedAnswers, option.text]);
                            } else {
                                onAnswerChange(selectedAnswers.filter((o) => o !== option.text));
                            }
                        }}
                        disabled={showFeedback}
                    />
                    {option.text}
                </Label>
            ))}

            {/* True/False or Single Choice */}
            {(question?.type === "true-false" || question?.type === "single-choice") && (
                <RadioGroup
                    value={selectedAnswers[0] || ""}
                    onValueChange={(value) => {
                        if (showFeedback) return; // Disable changes after feedback
                        onAnswerChange([value]);
                    }}
                    disabled={showFeedback}
                >
                    {question?.options.map((option) => (
                        <div
                            key={option.text}
                            className={getOptionClassName(option.text, option.correct)}
                        >
                            <RadioGroupItem
                                value={option.text}
                                id={`${questionIndex}-${option.text}`}
                                disabled={showFeedback}
                            />
                            <Label
                                htmlFor={`${questionIndex}-${option.text}`}
                                className="w-full cursor-pointer"
                            >
                                {option.text}
                            </Label>
                        </div>
                    ))}
                </RadioGroup>
            )}
        </div>
    );
};
