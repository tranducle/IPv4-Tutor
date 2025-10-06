
import React from 'react';
import { PROBLEM_TYPES } from '../constants';
import { ProblemDefinition } from '../types';
import { Button } from './common/Button';
import { Card } from './common/Card';

interface HomeViewProps {
  onStartPractice: (problemType: ProblemDefinition) => void;
  onShowReview: (problemType: ProblemDefinition) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({ onStartPractice, onShowReview }) => {
  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">Welcome!</h1>
        <p className="mt-4 text-lg text-slate-400">Select a topic to practice or review the concepts.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {PROBLEM_TYPES.map((pt) => (
          <Card key={pt.id} className="flex flex-col justify-between">
            <div>
              <h2 className="text-xl font-semibold text-indigo-400">{pt.title}</h2>
              <p className="mt-2 text-slate-400">{pt.description}</p>
            </div>
            <div className="mt-6 flex flex-col sm:flex-row sm:space-x-2 space-y-2 sm:space-y-0">
              <Button onClick={() => onStartPractice(pt)} className="w-full">
                Practice
              </Button>
              <Button onClick={() => onShowReview(pt)} variant="secondary" className="w-full">
                Review
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
