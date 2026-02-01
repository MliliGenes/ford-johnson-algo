
import { StepType, StateSnapshot, Pair } from '../types';

export const generateJacobsthal = (limit: number): number[] => {
  const seq = [0, 1];
  while (seq[seq.length - 1] < limit) {
    const next = seq[seq.length - 1] + 2 * seq[seq.length - 2];
    seq.push(next);
  }
  return seq;
};

export const getInsertionOrder = (pendSize: number): number[] => {
  if (pendSize <= 0) return [];
  const jacobsthal = generateJacobsthal(pendSize + 1);
  const result: number[] = [];
  const used = new Set<number>();

  for (let i = 3; i < jacobsthal.length; i++) {
    const upper = Math.min(jacobsthal[i] - 1, pendSize - 1);
    const lower = jacobsthal[i - 1];
    for (let j = upper; j >= lower; j--) {
      if (!used.has(j)) {
        result.push(j);
        used.add(j);
      }
    }
  }

  for (let j = 0; j < pendSize; j++) {
    if (!used.has(j)) result.push(j);
  }
  
  return result;
};

export const createAlgorithmTrace = (initialInput: number[]): StateSnapshot[] => {
  const snapshots: StateSnapshot[] = [];
  let comparisonCount = 0;

  const pushSnapshot = (snap: Partial<StateSnapshot>) => {
    const last = snapshots[snapshots.length - 1] || {
      stepType: StepType.INITIAL,
      description: 'Starting input',
      input: [...initialInput],
      pairs: [],
      straggler: null,
      mainChain: [],
      pend: [],
      insertingElement: null,
      searchRange: null,
      currentJacobsthal: null,
      comparisonCount: 0,
      insertedIndices: []
    };
    snapshots.push({ ...last, ...snap, comparisonCount });
  };

  pushSnapshot({
    stepType: StepType.INITIAL,
    description: `We start with the input: ${initialInput.join(' ')}`,
    pseudoCode: `input = [${initialInput.join(', ')}]\noutput = []`
  });

  // Step 1: Pairing
  const pairs: Pair[] = [];
  let straggler: number | null = null;
  for (let i = 0; i < initialInput.length; i += 2) {
    if (i + 1 < initialInput.length) {
      const a = initialInput[i];
      const b = initialInput[i + 1];
      comparisonCount++;
      pairs.push({
        small: Math.min(a, b),
        big: Math.max(a, b),
        id: `pair-${i}`
      });
    } else {
      straggler = initialInput[i];
    }
  }

  pushSnapshot({
    stepType: StepType.PAIRING,
    description: 'Group input into pairs and sort each pair so the smaller number is first.',
    pseudoCode: `foreach (a, b) in input:\n  if a > b: swap(a, b)\n  pairs.push({small: a, big: b})`,
    pairs: [...pairs],
    straggler
  });

  // Step 2: Sort Pairs by Big elements
  const sortedPairs = [...pairs].sort((a, b) => {
    comparisonCount++;
    return a.big - b.big;
  });

  pushSnapshot({
    stepType: StepType.SORT_PAIRS,
    description: 'Sort the pairs based on their larger (second) elements using recursive merge sort.',
    pseudoCode: `pairs = recursive_sort(pairs, key: big)`,
    pairs: [...sortedPairs]
  });

  // Step 3: Main Chain & Pend
  const firstSmall = sortedPairs[0].small;
  const mainChain = [firstSmall, ...sortedPairs.map(p => p.big)];
  const pend = sortedPairs.slice(1).map(p => p.small);
  
  pushSnapshot({
    stepType: StepType.BUILD_CHAIN,
    description: 'Construct the Main Chain using the first small element and all the larger elements.',
    pseudoCode: `main_chain = [pairs[0].small]\nforeach p in pairs:\n  main_chain.push(p.big)\npend = [p.small for p in pairs[1:]]`,
    mainChain: [...mainChain],
    pend: [...pend]
  });

  // Step 4: Jacobsthal Order Insertion
  const insertionIndices = getInsertionOrder(pend.length);
  const insertedIndices: number[] = [];

  for (const pendIdx of insertionIndices) {
    const elementToInsert = pend[pendIdx];
    const pairValue = sortedPairs[pendIdx + 1].big;
    const rightBoundaryIdx = mainChain.indexOf(pairValue);
    
    pushSnapshot({
      stepType: StepType.INSERTION,
      description: `Inserting pending element ${elementToInsert} using Jacobsthal order.`,
      pseudoCode: `order = jacobsthal_order(pend.length)\nforeach i in order:\n  val = pend[i]\n  limit = main_chain.index(pair[i+1].big)\n  binary_insert(val, main_chain, 0, limit)`,
      insertingElement: elementToInsert,
      searchRange: [0, rightBoundaryIdx],
      insertedIndices: [...insertedIndices]
    });

    let low = 0;
    let high = rightBoundaryIdx;
    while (low <= high) {
      comparisonCount++;
      const mid = Math.floor((low + high) / 2);
      if (mainChain[mid] < elementToInsert) {
        low = mid + 1;
      } else {
        high = mid - 1;
      }
    }
    
    mainChain.splice(low, 0, elementToInsert);
    insertedIndices.push(pendIdx);

    pushSnapshot({
      description: `Inserted ${elementToInsert} into the main chain.`,
      mainChain: [...mainChain],
      insertingElement: null,
      searchRange: null,
      insertedIndices: [...insertedIndices]
    });
  }

  // Step 6: Straggler
  if (straggler !== null) {
    pushSnapshot({
      stepType: StepType.STRAGGLER,
      description: 'Finally, insert the straggler using binary search across the entire chain.',
      pseudoCode: `if exists straggler S:\n  binary_insert(S, main_chain, 0, len(main_chain))`,
      insertingElement: straggler,
      searchRange: [0, mainChain.length - 1]
    });

    let low = 0;
    let high = mainChain.length - 1;
    while (low <= high) {
      comparisonCount++;
      const mid = Math.floor((low + high) / 2);
      if (mainChain[mid] < straggler) {
        low = mid + 1;
      } else {
        high = mid - 1;
      }
    }
    mainChain.splice(low, 0, straggler);

    pushSnapshot({
      description: `Straggler ${straggler} inserted. Sorting complete!`,
      mainChain: [...mainChain],
      insertingElement: null,
      searchRange: null,
      stepType: StepType.COMPLETED
    });
  } else {
    pushSnapshot({
      stepType: StepType.COMPLETED,
      description: 'Sorting complete!',
      pseudoCode: `return main_chain`
    });
  }

  return snapshots;
};
