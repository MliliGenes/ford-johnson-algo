
export enum StepType {
  INITIAL = 'INITIAL',
  PAIRING = 'PAIRING',
  SORT_PAIRS = 'SORT_PAIRS',
  BUILD_CHAIN = 'BUILD_CHAIN',
  JACOBSTHAL_ORDER = 'JACOBSTHAL_ORDER',
  INSERTION = 'INSERTION',
  STRAGGLER = 'STRAGGLER',
  COMPLETED = 'COMPLETED'
}

export interface Pair {
  small: number;
  big: number;
  id: string;
}

export interface StateSnapshot {
  stepType: StepType;
  description: string;
  pseudoCode?: string;
  input: number[];
  pairs: Pair[];
  straggler: number | null;
  mainChain: number[];
  pend: number[];
  insertingElement: number | null;
  searchRange: [number, number] | null; // Start and end indices in mainChain
  currentJacobsthal: number | null;
  comparisonCount: number;
  insertedIndices: number[]; // Indices of pend already inserted
}

export interface JacobsthalValue {
  n: number;
  value: number;
}
