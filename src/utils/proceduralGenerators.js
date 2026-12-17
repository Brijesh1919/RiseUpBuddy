import { VOCABULARY_PACKS } from '../constants/learningData';

function shuffleArray(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function makeNumericDistractors(answer, spread = 8) {
  const set = new Set([answer]);
  let guard = 0;
  while (set.size < 4 && guard < 40) {
    guard += 1;
    const offset = randInt(-spread, spread);
    const candidate = answer + (offset === 0 ? 3 : offset);
    if (candidate > 0) set.add(candidate);
  }
  return shuffleArray([...set]).map(String);
}

function generateArithmeticQuestion(level = 1) {
  const ops = level >= 2 ? ['+', '-', '×'] : ['+', '-'];
  const op = ops[randInt(0, ops.length - 1)];
  let a;
  let b;
  let answer;

  if (op === '+') {
    a = randInt(14, 45 + level * 10);
    b = randInt(12, 39 + level * 10);
    answer = a + b;
  } else if (op === '-') {
    a = randInt(35, 85 + level * 12);
    b = randInt(11, a - 5);
    answer = a - b;
  } else {
    a = randInt(6, 14 + level * 2);
    b = randInt(4, 12);
    answer = a * b;
  }

  return {
    id: `proc-math-${Date.now()}-${randInt(100, 999)}`,
    type: 'mcq',
    prompt: `Quick Mental Math: What is ${a} ${op} ${b}?`,
    options: makeNumericDistractors(answer, op === '×' ? 12 : 7),
    correctAnswer: String(answer),
    explanation: `${a} ${op} ${b} = ${answer}.`,
  };
}

function generateSequenceQuestion(level = 1) {
  const start = randInt(2, 12);
  const step = randInt(3, 7 + level * 2);
  const accel = level >= 3 ? randInt(1, 2) : 0;

  const seq = [start];
  for (let i = 1; i <= 4; i += 1) {
    seq.push(seq[i - 1] + step + (i - 1) * accel);
  }
  const nextVal = seq[4];
  const shown = seq.slice(0, 4).join(', ');

  return {
    id: `proc-seq-${Date.now()}-${randInt(100, 999)}`,
    type: 'fill_blank',
    prompt: `Find the next number in the pattern: ${shown}, ____`,
    options: makeNumericDistractors(nextVal, 6),
    correctAnswer: String(nextVal),
    explanation:
      accel === 0
        ? `Each step adds +${step}, so ${seq[3]} + ${step} = ${nextVal}.`
        : `The gap grows by +${accel} each step, giving ${nextVal}.`,
  };
}

function generatePercentQuestion() {
  const percents = [10, 20, 25, 50];
  const pct = percents[randInt(0, percents.length - 1)];
  const base = randInt(2, 12) * 20;
  const answer = (pct / 100) * base;

  return {
    id: `proc-pct-${Date.now()}-${randInt(100, 999)}`,
    type: 'mcq',
    prompt: `Practical Math: What is ${pct}% of ${base}?`,
    options: makeNumericDistractors(answer, 10),
    correctAnswer: String(answer),
    explanation: `${pct}% of ${base} = (${pct} / 100) × ${base} = ${answer}.`,
  };
}

function generateVocabQuestions() {
  const allWords = shuffleArray(VOCABULARY_PACKS.flatMap((p) => p.words));
  const target = allWords[0];
  const distractors = allWords.slice(1, 4).map((w) => w.meaning);

  const mcq = {
    id: `proc-voc-${Date.now()}-${randInt(100, 999)}`,
    type: 'mcq',
    prompt: `Vocabulary Spark: What does "${target.word}" mean?`,
    options: shuffleArray([target.meaning, ...distractors]),
    correctAnswer: target.meaning,
    explanation: `${target.word} (${target.partOfSpeech}): ${target.meaning}`,
  };

  const matchWords = allWords.slice(4, 7);
  const matching = {
    id: `proc-match-${Date.now()}-${randInt(100, 999)}`,
    type: 'matching',
    prompt: 'Match each word to its synonym:',
    pairs: matchWords.map((w) => ({
      left: w.word,
      right: w.synonyms?.[0] || w.partOfSpeech,
    })),
    explanation: 'Connecting words with synonyms builds fast recall.',
  };

  return [mcq, matching];
}

/**
 * Generates a fresh 5-question procedural quiz every time it is called.
 */
export function generateEndlessQuizSet(playerLevel = 1) {
  const [vocabMcq, vocabMatch] = generateVocabQuestions();
  return {
    id: `endless-${Date.now()}`,
    title: 'Endless Brain Mix',
    category: 'Infinite Procedural',
    xpReward: 45,
    practiceBonusXp: 15,
    isProcedural: true,
    questions: [
      generateArithmeticQuestion(playerLevel),
      generateSequenceQuestion(playerLevel),
      vocabMcq,
      generatePercentQuestion(),
      vocabMatch,
    ],
  };
}
