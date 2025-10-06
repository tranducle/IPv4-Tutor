import React from 'react';
import { ProblemDefinition, ProblemTypeId } from '../types';
import { Button } from './common/Button';
import { Card } from './common/Card';
import { CidrVisualizer } from './common/CidrVisualizer';
import { AddressCalculatorVisualizer } from './common/AddressCalculatorVisualizer';

interface ReviewViewProps {
  problemType: ProblemDefinition;
  onBack: () => void;
}

export const ReviewView: React.FC<ReviewViewProps> = ({ problemType, onBack }) => {
  const showCidrVisualizer = 
    problemType.id === ProblemTypeId.CIDR_TO_SUBNET ||
    problemType.id === ProblemTypeId.SUBNET_TO_CIDR;
    
  const showAddressCalculator = 
    problemType.id === ProblemTypeId.NETWORK_ADDRESS ||
    problemType.id === ProblemTypeId.BROADCAST_ADDRESS;

  return (
    <div className="space-y-6">
      <Card>
        <h1 className="text-3xl font-bold text-indigo-400">{problemType.title}</h1>
        <p className="mt-2 text-lg text-slate-400">{problemType.description}</p>
      </Card>

      {showCidrVisualizer && (
        <Card>
          <h2 className="text-2xl font-semibold mb-4 text-slate-200">Interactive Visualizer</h2>
          <CidrVisualizer />
        </Card>
      )}

      {showAddressCalculator && (
        <Card>
          <h2 className="text-2xl font-semibold mb-4 text-slate-200">Interactive Calculator</h2>
          <AddressCalculatorVisualizer 
            mode={problemType.id === ProblemTypeId.NETWORK_ADDRESS ? 'network' : 'broadcast'}
          />
        </Card>
      )}

      <Card>
        <h2 className="text-2xl font-semibold mb-4 text-slate-200">Core Concept</h2>
        <p className="whitespace-pre-wrap text-slate-300 leading-relaxed">{problemType.reviewContent.explanation.trim()}</p>
      </Card>
      <Card>
        <h2 className="text-2xl font-semibold mb-4 text-slate-200">Worked Example</h2>
        <div className="bg-slate-900 p-4 rounded-md font-mono text-slate-300 whitespace-pre-wrap">
          {problemType.reviewContent.example.trim()}
        </div>
      </Card>
      <div className="text-center">
        <Button onClick={onBack} variant="secondary">
          Back to Home
        </Button>
      </div>
    </div>
  );
};