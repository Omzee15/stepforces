import { Problem } from '@/types/problem';

export const mockProblems: Problem[] = [
  {
    id: '1',
    contest_id: 1,
    index: 'A',
    name: 'Theatre Square',
    rating: 1000,
    tags: ['math'],
    statement: `Theatre Square in the capital city of Berland has a rectangular shape with the size n × m meters. On the occasion of the city's anniversary, a decision was made to pave the Square with square granite flagstones. Each flagstone is of the size a × a.

What is the least number of flagstones needed to pave the Square? It's allowed to cover the surface larger than the Theatre Square, but the Square has to be covered. It's not allowed to break the flagstones. The sides of flagstones should be parallel to the sides of the Square.`,
    input_spec: 'The input contains three positive integer numbers in the first line: n, m and a (1 ≤ n, m, a ≤ 10^9).',
    output_spec: 'Write the needed number of flagstones.',
    samples: [
      { input: '6 6 4', output: '4' }
    ],
    time_limit: '1 second',
    memory_limit: '256 megabytes',
    solved_count: 245892,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '2',
    contest_id: 4,
    index: 'A',
    name: 'Watermelon',
    rating: 800,
    tags: ['brute force', 'math'],
    statement: `One hot summer day Pete and his friend Billy decided to buy a watermelon. They chose the biggest and the ripest one, in their opinion. After that the watermelon was weighed, and the scales showed w kilos. They decided to split it in such a way that each of them would get a part of even weight (that is, either half of the watermelon would be of even weight). After all, this way they would be sure that each of them is getting the same number of slices of the watermelon. Pete and Billy are great mathematicians.`,
    input_spec: 'The first (and the only) input line contains integer number w (1 ≤ w ≤ 100) — the weight of the watermelon bought by the boys.',
    output_spec: 'Print YES, if the boys can split the watermelon, and NO otherwise.',
    samples: [
      { input: '8', output: 'YES' }
    ],
    time_limit: '1 second',
    memory_limit: '64 megabytes',
    solved_count: 512341,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '3',
    contest_id: 71,
    index: 'A',
    name: 'Way Too Long Words',
    rating: 800,
    tags: ['strings'],
    statement: `Sometimes some words like "localization" or "internationalization" are so long that writing them many times in one text is quite tiresome. Let's consider a word too long, if its length is strictly more than 10 characters. All too long words should be replaced with a special abbreviation.

This abbreviation is made like this: we write down the first and the last letter of a word and between them we write the number of letters between the first and the last letters. That number is in decimal system and doesn't contain any leading zeroes.`,
    input_spec: 'The first line contains an integer n (1 ≤ n ≤ 100). Each of the following n lines contains one word. All the words consist of lowercase Latin letters and possess the lengths of from 1 to 100 characters.',
    output_spec: 'Print exactly n lines. The i-th line should contain the result of replacing of the i-th word from the input data.',
    samples: [
      { input: '4\nword\nlocalization\ninternationalization\npneumonoultramicroscopicsilicovolcanoconiosis', output: 'word\nl10n\ni18n\np43s' }
    ],
    time_limit: '1 second',
    memory_limit: '256 megabytes',
    solved_count: 398234,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '4',
    contest_id: 158,
    index: 'A',
    name: 'Next Round',
    rating: 800,
    tags: ['implementation'],
    statement: `"Contestant who earns a score equal to or greater than the k-th place finisher's score will advance to the next round, as long as the contestant earns a positive score..." — anass is on some codeforces round problems.

The k-th place finisher's score is non-negative.`,
    input_spec: 'The first line of the input file contains two integers n and k (1 ≤ k ≤ n ≤ 50) separated by a single space — the number of participants and the "advancing criterion" respectively.',
    output_spec: 'Output the number of participants who advance to the next round.',
    samples: [
      { input: '8 5\n10 9 8 7 7 7 5 5', output: '6' },
      { input: '4 2\n0 0 0 0', output: '0' }
    ],
    time_limit: '3 seconds',
    memory_limit: '256 megabytes',
    solved_count: 287651,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '5',
    contest_id: 50,
    index: 'A',
    name: 'Domino piling',
    rating: 800,
    tags: ['greedy', 'math'],
    statement: 'You are given a rectangular board of M × N squares. Also you are given an unlimited number of standard domino pieces of 2 × 1 squares. You are allowed to rotate the pieces. You are asked to place as many dominoes as possible on the board so as to meet the following conditions:\n\n1. Each domino completely covers two squares.\n2. No two dominoes overlap.\n3. Each domino lies entirely inside the board. It is allowed to touch the edges of the board.',
    input_spec: 'In a single line you are given two integers M and N — board sizes in squares (1 ≤ M ≤ N ≤ 16).',
    output_spec: 'Output one number — the maximal number of dominoes, which can be placed.',
    samples: [
      { input: '2 4', output: '4' },
      { input: '3 3', output: '4' }
    ],
    time_limit: '2 seconds',
    memory_limit: '256 megabytes',
    solved_count: 201456,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '6',
    contest_id: 116,
    index: 'A',
    name: 'Tram',
    rating: 800,
    tags: ['implementation'],
    statement: `Linear Kingdom has exactly one tram line. It has n stops, numbered from 1 to n in the order of tram's movement. At the i-th stop ai passengers exit the tram, while bi passengers enter it. The tram is empty before it arrives at the first stop.`,
    input_spec: 'The first line contains a single number n (2 ≤ n ≤ 1000) — the number of tram stops.',
    output_spec: 'Print a single integer denoting the minimum possible capacity of the tram (0 is allowed).',
    samples: [
      { input: '4\n0 3\n2 5\n4 2\n4 0', output: '6' }
    ],
    time_limit: '2 seconds',
    memory_limit: '256 megabytes',
    solved_count: 175234,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '7',
    contest_id: 231,
    index: 'A',
    name: 'Team',
    rating: 800,
    tags: ['brute force', 'greedy'],
    statement: `One day three best friends Petya, Vasya and Tonya decided to form a team and take part in programming contests. Petya is the smartest of them, and he always evaluates problems correctly. Vasya is too optimistic and he always underestimates the complexity of problems. Tonya is too pessimistic and he always overestimates the difficulty of problems.`,
    input_spec: 'The first line contains a single integer n (1 ≤ n ≤ 1000) — the number of problems.',
    output_spec: 'Print the number of problems the friends will solve together.',
    samples: [
      { input: '3\n1 1 0\n1 1 1\n1 0 0', output: '2' }
    ],
    time_limit: '2 seconds',
    memory_limit: '256 megabytes',
    solved_count: 324567,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '8',
    contest_id: 1352,
    index: 'C',
    name: 'K-th Not Divisible by n',
    rating: 1200,
    tags: ['binary search', 'math'],
    statement: `You are given two positive integers n and k. Print the k-th positive integer that is not divisible by n.

For example, if n=3, and k=7, then all numbers that are not divisible by 3 are: 1, 2, 4, 5, 7, 8, 10, 11, 13.... The 7-th number among them is 10.`,
    input_spec: 'The first line contains an integer t (1 ≤ t ≤ 1000) — the number of test cases in the input. Next, t test cases are given, one per line.',
    output_spec: 'For each test case, print the k-th positive integer that is not divisible by n.',
    samples: [
      { input: '6\n3 7\n4 12\n2 1000000000\n7 97\n1000000000 1000000000\n2 1', output: '10\n15\n1999999999\n113\n1000000001\n1' }
    ],
    time_limit: '1 second',
    memory_limit: '256 megabytes',
    solved_count: 89234,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '9',
    contest_id: 1353,
    index: 'B',
    name: 'Two Arrays And Swaps',
    rating: 800,
    tags: ['greedy', 'sortings'],
    statement: `You are given two arrays a and b both consisting of n positive (greater than zero) integers. You are also given an integer k.

In one move, you can choose two indices i and j (1 ≤ i, j ≤ n) and swap ai and bj (i.e. ai becomes bj and vice versa). Note that i and j can be equal or different (in particular, swap a2 with b2 or swap a3 and b9 both are acceptable moves).`,
    input_spec: 'The first line of the input contains one integer t (1 ≤ t ≤ 200) — the number of test cases. Then t test cases follow.',
    output_spec: 'For each test case, print the answer — the maximum possible sum of elements in a after performing k (or fewer) moves.',
    samples: [
      { input: '5\n2 1\n1 2\n3 4\n5 5\n5 6 7 8 9\n1 2 3 4 5\n5 2\n1 2 3 4 5\n10 9 10 10 9\n4 0\n2 2 4 3\n2 4 2 3', output: '6\n39\n20\n10' }
    ],
    time_limit: '1 second',
    memory_limit: '256 megabytes',
    solved_count: 112456,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '10',
    contest_id: 1360,
    index: 'D',
    name: 'Buying Shovels',
    rating: 1400,
    tags: ['math', 'number theory'],
    statement: `Polycarp wants to buy exactly n shovels. The shop sells packages with shovels. The store has k types of packages: the package of the i-th type consists of exactly i shovels (1 ≤ i ≤ k). The store has an infinite number of packages of each type.

Polycarp wants to choose one type of packages and then buy several (one or more) packages of this type. What is the smallest number of packages Polycarp will have to buy to get exactly n shovels?`,
    input_spec: 'The first line contains an integer t (1 ≤ t ≤ 100) — the number of test cases in the input. Then, t test cases follow, one per line.',
    output_spec: 'Print t answers to the test cases. Each answer is a positive integer — the minimum number of packages.',
    samples: [
      { input: '5\n8 7\n8 1\n6 10\n999999733 999999732\n999999733 999999733', output: '2\n8\n1\n999999733\n1' }
    ],
    time_limit: '1 second',
    memory_limit: '256 megabytes',
    solved_count: 67234,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

export const allTags = [
  'math',
  'brute force',
  'strings',
  'implementation',
  'greedy',
  'binary search',
  'sortings',
  'number theory',
  'dp',
  'graphs',
  'trees',
  'constructive algorithms',
  'data structures',
  'two pointers',
  'dfs and similar',
  'bfs',
];
