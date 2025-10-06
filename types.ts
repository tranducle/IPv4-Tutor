
export enum ProblemTypeId {
  CIDR_TO_SUBNET = 'CIDR_TO_SUBNET',
  SUBNET_TO_CIDR = 'SUBNET_TO_CIDR',
  NETWORK_ADDRESS = 'NETWORK_ADDRESS',
  USABLE_IPS = 'USABLE_IPS',
  BROADCAST_ADDRESS = 'BROADCAST_ADDRESS',
  IP_IN_SUBNET = 'IP_IN_SUBNET',
  SUBNET_FOR_HOSTS = 'SUBNET_FOR_HOSTS',
  IP_RANGE = 'IP_RANGE',
  SMALLEST_SUBNET_FOR_TWO_IPS = 'SMALLEST_SUBNET_FOR_TWO_IPS',
}

export interface ProblemDefinition {
  id: ProblemTypeId;
  title: string;
  description: string;
  reviewContent: {
    explanation: string;
    example: string;
  };
}

export interface Question {
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
  keyTakeaway: string;
}

export interface Feedback {
  isCorrect: boolean;
  correctAnswer: string;
  explanation: string;
  keyTakeaway: string;
}
