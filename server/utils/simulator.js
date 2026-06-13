// Poisson goal generator based on expected value (lambda)
export function poisson(lambda) {
  const L = Math.exp(-lambda);
  let k = 0;
  let p = 1;
  do {
    k++;
    p *= Math.random();
  } while (p > L && k < 10);
  return k - 1;
}

// Predict win/draw/loss probabilities and simulate a match score
export function predictMatch(teamA, teamB) {
  const diff = teamA.elo - teamB.elo;

  // Standard Elo expected outcomes (excluding draws)
  const expectedA = 1 / (1 + Math.pow(10, -diff / 400));
  const expectedB = 1 - expectedA;

  // Draw probability: peaks at 26% when skill gap is 0, declines as gap widens
  const pDraw = 0.26 * Math.exp(-Math.pow(diff / 500, 2));

  // Scale win/loss probabilities into the remaining probability space (1 - pDraw)
  const pWinA = expectedA * (1 - pDraw);
  const pWinB = expectedB * (1 - pDraw);
  const sum = pWinA + pDraw + pWinB;

  const winAProb = Math.round((pWinA / sum) * 100);
  const drawProb = Math.round((pDraw / sum) * 100);
  const winBProb = Math.round((pWinB / sum) * 100);

  // Simulate actual goals using Poisson distribution
  // Average goal rate is ~1.3, shifted by Elo difference
  const lambdaA = Math.max(0.3, Math.min(3.5, 1.3 + (diff / 400)));
  const lambdaB = Math.max(0.3, Math.min(3.5, 1.3 - (diff / 400)));

  const goalsA = poisson(lambdaA);
  const goalsB = poisson(lambdaB);

  return {
    probabilities: {
      winA: winAProb,
      draw: drawProb,
      winB: winBProb
    },
    simulatedScore: {
      goalsA,
      goalsB
    }
  };
}

// Simulates a single round-robin group stage (6 matches)
export function simulateGroupOnce(groupTeams) {
  // Create shallow copy of teams to avoid modifying original database
  const teams = groupTeams.map(t => ({
    ...t,
    p: 0,
    w: 0,
    d: 0,
    l: 0,
    gd: 0,
    pts: 0
  }));

  // 6 round-robin matches indices for 4 teams
  const matchups = [
    [0, 1], [2, 3],
    [0, 2], [1, 3],
    [0, 3], [1, 2]
  ];

  const matchResults = [];

  matchups.forEach(([idxA, idxB]) => {
    const teamA = teams[idxA];
    const teamB = teams[idxB];

    const { simulatedScore } = predictMatch(teamA, teamB);
    const goalsA = simulatedScore.goalsA;
    const goalsB = simulatedScore.goalsB;

    matchResults.push({
      home: teamA.name,
      away: teamB.name,
      homeGoals: goalsA,
      awayGoals: goalsB
    });

    teamA.p++;
    teamB.p++;
    teamA.gd += (goalsA - goalsB);
    teamB.gd += (goalsB - goalsA);

    if (goalsA > goalsB) {
      teamA.w++;
      teamB.l++;
      teamA.pts += 3;
    } else if (goalsA < goalsB) {
      teamB.w++;
      teamA.l++;
      teamB.pts += 3;
    } else {
      teamA.d++;
      teamB.d++;
      teamA.pts += 1;
      teamB.pts += 1;
    }
  });

  // Sort standings by: 1. Points, 2. Goal Difference, 3. Elo rating
  teams.sort((a, b) => {
    if (b.pts !== a.pts) return b.pts - a.pts;
    if (b.gd !== a.gd) return b.gd - a.gd;
    return b.elo - a.elo;
  });

  return {
    standings: teams,
    matches: matchResults
  };
}

// Runs 1,000 Monte Carlo group stage simulations to calculate qualification rates
export function simulateGroupMonteCarlo(groupTeams, runs = 1000) {
  const qualifyCounts = {};
  groupTeams.forEach(t => {
    qualifyCounts[t.name] = 0;
  });

  for (let r = 0; r < runs; r++) {
    const { standings } = simulateGroupOnce(groupTeams);
    qualifyCounts[standings[0].name]++;
    qualifyCounts[standings[1].name]++;
  }

  const qualifyProbabilities = {};
  groupTeams.forEach(t => {
    qualifyProbabilities[t.name] = Math.round((qualifyCounts[t.name] / runs) * 100);
  });

  return qualifyProbabilities;
}
