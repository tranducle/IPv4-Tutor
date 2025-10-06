
import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { PracticeView } from './components/PracticeView';
import { ReviewView } from './components/ReviewView';
import { PROBLEM_TYPES } from './constants';
import { generateQuestion } from './services/geminiService';
import { Feedback, ProblemDefinition, Question } from './types';

type AppView = 'home' | 'practice' | 'review';

const App: React.FC = () => {
  const [view, setView] = useState<AppView>('home');
  const [currentProblemType, setCurrentProblemType] = useState<ProblemDefinition | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchQuestion = useCallback(async (problemType: ProblemDefinition) => {
    setIsLoading(true);
    setFeedback(null);
    setCurrentQuestion(null);
    setError(null);
    try {
      const question = await generateQuestion(problemType);
      setCurrentQuestion(question);
    } catch (e: unknown) {
        if (e instanceof Error) {
            setError(e.message);
        } else {
            setError("An unknown error occurred.");
        }
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleStartPractice = (problemType: ProblemDefinition) => {
    setCurrentProblemType(problemType);
    setView('practice');
    fetchQuestion(problemType);
  };
  
  const handleRandomPractice = () => {
    const randomIndex = Math.floor(Math.random() * PROBLEM_TYPES.length);
    const randomType = PROBLEM_TYPES[randomIndex];
    setCurrentProblemType(randomType);
    setView('practice');
    fetchQuestion(randomType);
  };

  const handleShowReview = (problemType: ProblemDefinition) => {
    setCurrentProblemType(problemType);
    setView('review');
  };

  const handleGoHome = () => {
    setView('home');
    setCurrentProblemType(null);
    setCurrentQuestion(null);
    setFeedback(null);
    setError(null);
  };
  
  const handleContinue = () => {
      if(currentProblemType){
          fetchQuestion(currentProblemType);
      }
  };

  const handleAnswerSubmit = (answerIndex: number) => {
    if (currentQuestion) {
      const isCorrect = answerIndex === currentQuestion.correctAnswerIndex;
      setFeedback({
        isCorrect,
        correctAnswer: currentQuestion.options[currentQuestion.correctAnswerIndex],
        explanation: currentQuestion.explanation,
        keyTakeaway: currentQuestion.keyTakeaway,
      });
    }
  };
  
  const renderView = () => {
    switch (view) {
      case 'practice':
        if (currentProblemType) {
          return (
            <PracticeView
              problemType={currentProblemType}
              question={currentQuestion}
              isLoading={isLoading}
              feedback={feedback}
              error={error}
              onAnswerSubmit={handleAnswerSubmit}
              onContinue={handleContinue}
              onRandom={handleRandomPractice}
              onSwitchType={handleGoHome}
            />
          );
        }
        return null;
      case 'review':
        if (currentProblemType) {
          return <ReviewView problemType={currentProblemType} onBack={handleGoHome} />;
        }
        return null;
      case 'home':
      default:
        return <HomeView onStartPractice={handleStartPractice} onShowReview={handleShowReview} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col">
      <Header onHomeClick={handleGoHome} />
      <main className="py-8 px-4 flex-grow">
        <div className="max-w-4xl mx-auto">
          {renderView()}
        </div>
      </main>
      <footer className="text-center py-4 text-slate-500 text-sm border-t border-slate-700">
        <p>Author: Tran Duc Le - UWStout</p>
      </footer>
    </div>
  );
};

export default App;
