import React, { useState } from 'react';
import { Feedback, ProblemDefinition, Question } from '../types';
import { Button } from './common/Button';
import { Card } from './common/Card';
import { CheckCircleIcon, XCircleIcon } from './common/Icons';
import { Loader } from './common/Loader';

interface PracticeViewProps {
  problemType: ProblemDefinition;
  question: Question | null;
  isLoading: boolean;
  feedback: Feedback | null;
  error: string | null;
  onAnswerSubmit: (answerIndex: number) => void;
  onContinue: () => void;
  onRandom: () => void;
  onSwitchType: () => void;
}

export const PracticeView: React.FC<PracticeViewProps> = ({
  problemType,
  question,
  isLoading,
  feedback,
  error,
  onAnswerSubmit,
  onContinue,
  onRandom,
  onSwitchType,
}) => {
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);

  const handleSubmit = () => {
    if (selectedAnswer !== null) {
      onAnswerSubmit(selectedAnswer);
    }
  };
  
  const handleContinue = () => {
    setSelectedAnswer(null);
    onContinue();
  };

  const handleRandom = () => {
    setSelectedAnswer(null);
    onRandom();
  };

  if (isLoading) {
    return <Card><Loader /></Card>;
  }

  if (error) {
    return (
        <Card className="text-center">
            <h2 className="text-xl font-bold text-red-400">An Error Occurred</h2>
            <p className="mt-2 text-slate-300">{error}</p>
            <div className="mt-6 flex justify-center space-x-2">
                <Button onClick={handleContinue}>Try Again</Button>
                <Button onClick={onSwitchType} variant="secondary">Change Topic</Button>
            </div>
        </Card>
    );
  }

  if (!question) {
    return (
      <Card className="text-center">
        <p>No question loaded. Please try again.</p>
        <Button onClick={onContinue} className="mt-4">Start</Button>
      </Card>
    );
  }

  return (
    <Card>
      <h2 className="text-lg font-semibold text-indigo-400 mb-4">Topic: {problemType.title}</h2>
      <p className="text-xl text-slate-200 mb-6">{question.question}</p>

      {!feedback && (
        <div className="space-y-3">
          {question.options.map((option, index) => (
            <button
              key={index}
              onClick={() => setSelectedAnswer(index)}
              className={`w-full text-left p-4 rounded-md border-2 transition-all duration-200 ${
                selectedAnswer === index
                  ? 'bg-indigo-900/50 border-indigo-500'
                  : 'bg-slate-700/50 border-slate-600 hover:border-indigo-600'
              }`}
            >
              <span className="font-mono">{option}</span>
            </button>
          ))}
          <Button onClick={handleSubmit} disabled={selectedAnswer === null} className="w-full mt-6">
            Submit Answer
          </Button>
        </div>
      )}

      {feedback && (
        <div className="mt-6 space-y-6">
          <div
            className={`flex items-center p-4 rounded-md ${
              feedback.isCorrect ? 'bg-green-900/50 border-green-500' : 'bg-red-900/50 border-red-500'
            } border`}
          >
            {feedback.isCorrect ? (
              <CheckCircleIcon className="w-8 h-8 text-green-400 mr-4" />
            ) : (
              <XCircleIcon className="w-8 h-8 text-red-400 mr-4" />
            )}
            <div>
              <h3 className="text-xl font-bold">{feedback.isCorrect ? 'Correct!' : 'Incorrect'}</h3>
              {!feedback.isCorrect && <p>The correct answer is: <span className="font-mono">{feedback.correctAnswer}</span></p>}
            </div>
          </div>
          
          <div className="space-y-4">
              <div>
                  <h4 className="font-semibold text-lg text-indigo-300 mb-2">Detailed Explanation</h4>
                  <p className="text-slate-300 whitespace-pre-wrap">{feedback.explanation}</p>
              </div>
              <div>
                  <h4 className="font-semibold text-lg text-indigo-300 mb-2">Key Takeaway</h4>
                  <p className="italic text-slate-400">"{feedback.keyTakeaway}"</p>
              </div>
          </div>

          <div className="border-t border-slate-700 pt-6 flex flex-col md:flex-row md:justify-between space-y-2 md:space-y-0 md:space-x-2">
            <Button onClick={handleContinue} className="w-full md:w-auto">Continue with {problemType.title}</Button>
            <Button onClick={handleRandom} variant="secondary" className="w-full md:w-auto">Random Problem Type</Button>
            <Button onClick={onSwitchType} variant="ghost" className="w-full md:w-auto">Back to Home</Button>
          </div>
        </div>
      )}
    </Card>
  );
};