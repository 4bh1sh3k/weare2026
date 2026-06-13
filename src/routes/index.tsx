import { createFileRoute } from "@tanstack/react-router";
import { motion, useScroll, useTransform } from "motion/react";
import { useRef, useState, useMemo, useEffect } from "react";
import { Preloader } from "@/components/Preloader";
import { Marquee } from "@/components/Marquee";
import { SmoothScroll } from "@/components/SmoothScroll";
import { SideNav } from "@/components/SideNav";
import { Countdown } from "@/components/Countdown";
import { Placeholder } from "@/components/Placeholder";
import { Trophy, Play, RefreshCw, ChevronDown, Check, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/")({
  component: Index,
});

const HASHTAGS = ["#SOMOS26", "#FIFAWORLDCUP", "#WEARE26", "#WEARENYNJ"];
const HERO_LINE = "HOME OF THE FINAL";

interface Team {
  name: string;
  code: string;
  elo: number;
  p?: number;
  w?: number;
  d?: number;
  l?: number;
  gd?: number;
  pts?: number;
  qualifyProb?: number;
}

const GROUPS_DATA: Record<string, Team[]> = {
  A: [
    { name: "Mexico", code: "MEX", elo: 1860 },
    { name: "South Korea", code: "KOR", elo: 1752 },
    { name: "Czech Republic", code: "CZE", elo: 1740 },
    { name: "South Africa", code: "RSA", elo: 1620 },
  ],
  B: [
    { name: "Switzerland", code: "SUI", elo: 1889 },
    { name: "Canada", code: "CAN", elo: 1784 },
    { name: "Bosnia & Herzegovina", code: "BIH", elo: 1650 },
    { name: "Qatar", code: "QAT", elo: 1580 },
  ],
  C: [
    { name: "Brazil", code: "BRA", elo: 1984 },
    { name: "Morocco", code: "MAR", elo: 1821 },
    { name: "Scotland", code: "SCO", elo: 1767 },
    { name: "Haiti", code: "HAI", elo: 1450 },
  ],
  D: [
    { name: "Turkey", code: "TUR", elo: 1902 },
    { name: "United States", code: "USA", elo: 1790 },
    { name: "Australia", code: "AUS", elo: 1783 },
    { name: "Paraguay", code: "PAR", elo: 1833 },
  ],
  E: [
    { name: "Ecuador", code: "ECU", elo: 1933 },
    { name: "Germany", code: "GER", elo: 1923 },
    { name: "Ivory Coast", code: "CIV", elo: 1710 },
    { name: "Curacao", code: "CUW", elo: 1490 },
  ],
  F: [
    { name: "Netherlands", code: "NED", elo: 1961 },
    { name: "Japan", code: "JPN", elo: 1904 },
    { name: "Sweden", code: "SWE", elo: 1810 },
    { name: "Tunisia", code: "TUN", elo: 1690 },
  ],
  G: [
    { name: "Belgium", code: "BEL", elo: 1867 },
    { name: "Iran", code: "IRN", elo: 1760 },
    { name: "Egypt", code: "EGY", elo: 1700 },
    { name: "New Zealand", code: "NZL", elo: 1530 },
  ],
  H: [
    { name: "Spain", code: "ESP", elo: 2165 },
    { name: "Uruguay", code: "URU", elo: 1892 },
    { name: "Saudi Arabia", code: "KSA", elo: 1610 },
    { name: "Cape Verde", code: "CPV", elo: 1630 },
  ],
  I: [
    { name: "France", code: "FRA", elo: 2081 },
    { name: "Norway", code: "NOR", elo: 1912 },
    { name: "Senegal", code: "SEN", elo: 1878 },
    { name: "Iraq", code: "IRQ", elo: 1550 },
  ],
  J: [
    { name: "Argentina", code: "ARG", elo: 2113 },
    { name: "Austria", code: "AUT", elo: 1827 },
    { name: "Algeria", code: "ALG", elo: 1743 },
    { name: "Jordan", code: "JOR", elo: 1500 },
  ],
  K: [
    { name: "Colombia", code: "COL", elo: 1975 },
    { name: "Portugal", code: "POR", elo: 1984 },
    { name: "Uzbekistan", code: "UZB", elo: 1727 },
    { name: "Congo DR", code: "COD", elo: 1600 },
  ],
  L: [
    { name: "England", code: "ENG", elo: 2020 },
    { name: "Croatia", code: "CRO", elo: 1930 },
    { name: "Panama", code: "PAN", elo: 1737 },
    { name: "Ghana", code: "GHA", elo: 1610 },
  ],
};

// Poisson goal generator based on Elo-derived scoring rate (lambda)
function poisson(lambda: number): number {
  const L = Math.exp(-lambda);
  let k = 0;
  let p = 1;
  do {
    k++;
    p *= Math.random();
  } while (p > L && k < 10);
  return k - 1;
}

function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.1]);

  return (
    <section ref={ref} className="relative h-screen overflow-hidden bg-brand text-brand-foreground">
      <motion.div style={{ y, scale }} className="absolute inset-0">
        <Placeholder kind="video" src="/hero.mp4" label="Hero reel" aspect="auto" className="!h-full !rounded-none" />
      </motion.div>
      <div className="absolute inset-0 bg-brand/20" />
      <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center">
        <motion.h1
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 2.2, duration: 1, ease: [0.22, 1, 0.36, 1] }}
          className="font-display text-[clamp(2.5rem,9vw,9rem)] leading-[0.9]"
        >
          {HERO_LINE}
        </motion.h1>
      </div>
    </section>
  );
}

function ScrollingHero() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const x = useTransform(scrollYProgress, [0, 1], ["10%", "-40%"]);
  return (
    <section ref={ref} className="overflow-hidden bg-background py-24">
      <motion.div style={{ x }} className="font-display whitespace-nowrap text-brand text-[clamp(4rem,16vw,16rem)] leading-none">
        {HERO_LINE} — {HERO_LINE}
      </motion.div>
    </section>
  );
}

function Intro() {
  return (
    <section className="mx-auto max-w-5xl px-6 py-32">
      <p className="font-display text-brand text-[clamp(1.6rem,3.4vw,3.2rem)] leading-tight">
        And we are one. Welcome to where the beautiful game lives in our streets
        and our souls. From the City Skyline to the Jersey Shoreline, we are a
        soccer-impassioned metropolis, ready to host a tournament unlike any other.
      </p>
    </section>
  );
}

function Gallery() {
  return (
    <section className="bg-muted py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-12 flex items-center justify-between gap-8">
          <h2 className="font-display text-brand text-[clamp(2rem,5vw,5rem)] leading-none">
            Back in the U.S.<br />for the first time<br />since 1994
          </h2>
          <div className="size-24 shrink-0 animate-spin-slow rounded-full border border-brand text-brand text-[10px] uppercase tracking-widest">
            <div className="relative flex h-full w-full items-center justify-center">
              <span>★ wheel ★</span>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-12 gap-4">
          <Placeholder label="Skyline" className="col-span-12 md:col-span-8" aspect="16/9" />
          <Placeholder label="Fans" className="col-span-12 md:col-span-4" aspect="3/4" />
          <Placeholder label="Stadium" className="col-span-6 md:col-span-5" aspect="4/3" />
          <Placeholder label="Streets" className="col-span-6 md:col-span-4" aspect="4/3" />
          <Placeholder label="Trophy" className="col-span-12 md:col-span-3" aspect="3/4" />
        </div>
      </div>
    </section>
  );
}

function CountdownSection() {
  return (
    <section className="bg-background py-32">
      <div className="mx-auto flex max-w-5xl flex-col items-center px-6 text-center">
        <Countdown />
      </div>
    </section>
  );
}

function GroupStandings() {
  const [activeGroup, setActiveGroup] = useState<string>("A");
  const [standings, setStandings] = useState<Team[]>(() => {
    return GROUPS_DATA["A"].map((t) => ({ ...t, p: 0, w: 0, d: 0, l: 0, gd: 0, pts: 0, qualifyProb: 0 }));
  });
  const [matchesSimulated, setMatchesSimulated] = useState<{ home: string; away: string; homeGoals: number; awayGoals: number }[]>([]);
  const [isSimulating, setIsSimulating] = useState(false);

  const resetGroup = (groupKey: string) => {
    setActiveGroup(groupKey);
    setStandings(
      GROUPS_DATA[groupKey].map((t) => ({ ...t, p: 0, w: 0, d: 0, l: 0, gd: 0, pts: 0, qualifyProb: 0 }))
    );
    setMatchesSimulated([]);
  };

  useEffect(() => {
    const fetchInitialStandings = async () => {
      try {
        const res = await fetch("http://localhost:3001/api/teams");
        if (!res.ok) return;
        const data = await res.json();
        if (data && data[activeGroup]) {
          setStandings(
            data[activeGroup].map((t: Team) => ({ ...t, p: 0, w: 0, d: 0, l: 0, gd: 0, pts: 0, qualifyProb: 0 }))
          );
        }
      } catch (err) {
        console.error("Error fetching initial standings:", err);
      }
    };
    fetchInitialStandings();
  }, [activeGroup]);

  const runSingleSimulation = async () => {
    setIsSimulating(true);
    try {
      const res = await fetch("http://localhost:3001/api/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ groupKey: activeGroup })
      });
      const data = await res.json();
      const updatedStandings = data.singleSimulation.standings.map(t => ({
        ...t,
        qualifyProb: data.monteCarlo[t.name] || 0
      }));
      setStandings(updatedStandings);
      setMatchesSimulated(data.singleSimulation.matches);
    } catch (err) {
      console.error("Simulation error:", err);
    } finally {
      setIsSimulating(false);
    }
  };

  const runMonteCarlo = async () => {
    setIsSimulating(true);
    try {
      const res = await fetch("http://localhost:3001/api/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ groupKey: activeGroup })
      });
      const data = await res.json();
      setStandings((prev) => {
        return prev.map((t) => ({
          ...t,
          qualifyProb: data.monteCarlo[t.name] || 0
        })).sort((a, b) => {
          if ((b.pts || 0) !== (a.pts || 0)) return (b.pts || 0) - (a.pts || 0);
          if ((b.gd || 0) !== (a.gd || 0)) return (b.gd || 0) - (a.gd || 0);
          return b.elo - a.elo;
        });
      });
    } catch (err) {
      console.error("Monte Carlo error:", err);
    } finally {
      setIsSimulating(false);
    }
  };

  return (
    <section className="bg-brand py-24 text-brand-foreground relative overflow-hidden">
      <div className="mx-auto max-w-7xl px-6 relative z-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="text-xs uppercase tracking-[0.3em] opacity-80 mb-2">Simulated Forecast</div>
            <h2 className="font-display text-[clamp(2.5rem,7vw,7rem)] leading-none">
              Group Standings
            </h2>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={runSingleSimulation}
              className="inline-flex items-center gap-2 rounded-full border border-brand-foreground/30 bg-brand-foreground/10 px-5 py-2 text-xs font-semibold uppercase tracking-wider text-brand-foreground hover:bg-brand-foreground hover:text-brand transition cursor-pointer"
            >
              <Play className="size-3.5 fill-current" />
              Simulate Matches
            </button>
            <button
              onClick={runMonteCarlo}
              disabled={isSimulating}
              className="inline-flex items-center gap-2 rounded-full bg-brand-foreground px-5 py-2 text-xs font-semibold uppercase tracking-wider text-brand hover:opacity-90 transition disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`size-3.5 ${isSimulating ? 'animate-spin' : ''}`} />
              Run Monte Carlo (1,000x)
            </button>
          </div>
        </div>

        {/* Group Selector */}
        <div className="flex gap-2 overflow-x-auto pb-4 mb-8 no-scrollbar scroll-smooth">
          {Object.keys(GROUPS_DATA).map((g) => (
            <button
              key={g}
              onClick={() => resetGroup(g)}
              className={`px-4 py-2 text-sm font-semibold rounded-full border transition shrink-0 cursor-pointer ${
                activeGroup === g
                  ? "bg-brand-foreground text-brand border-brand-foreground"
                  : "bg-transparent text-brand-foreground/75 border-brand-foreground/20 hover:border-brand-foreground/50"
              }`}
            >
              Group {g}
            </button>
          ))}
        </div>

        {/* Standings Grid */}
        <div className="grid gap-8 lg:grid-cols-[2fr_1fr]">
          <div className="bg-black/20 backdrop-blur rounded-xl border border-brand-foreground/10 p-6 overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[500px]">
              <thead>
                <tr className="border-b border-brand-foreground/10 text-xs uppercase tracking-wider opacity-70">
                  <th className="py-3 w-12 text-center">Pos</th>
                  <th className="py-3">Team</th>
                  <th className="py-3 text-center w-12">P</th>
                  <th className="py-3 text-center w-12">W</th>
                  <th className="py-3 text-center w-12">D</th>
                  <th className="py-3 text-center w-12">L</th>
                  <th className="py-3 text-center w-16">GD</th>
                  <th className="py-3 text-center w-16">PTS</th>
                  <th className="py-3 text-right pr-4">Projected Qualify %</th>
                </tr>
              </thead>
              <tbody>
                {standings.map((t, idx) => (
                  <tr key={t.name} className="border-b border-brand-foreground/5 text-sm hover:bg-brand-foreground/5 transition">
                    <td className="py-4 text-center font-bold text-brand-foreground/80">{idx + 1}</td>
                    <td className="py-4 font-display text-lg flex items-center gap-3">
                      <span className="text-xs font-semibold px-2 py-0.5 rounded bg-brand-foreground/10 tracking-widest">{t.code}</span>
                      {t.name}
                    </td>
                    <td className="py-4 text-center font-mono">{t.p ?? 0}</td>
                    <td className="py-4 text-center font-mono opacity-80">{t.w ?? 0}</td>
                    <td className="py-4 text-center font-mono opacity-80">{t.d ?? 0}</td>
                    <td className="py-4 text-center font-mono opacity-80">{t.l ?? 0}</td>
                    <td className="py-4 text-center font-mono font-semibold">{t.gd && t.gd > 0 ? `+${t.gd}` : t.gd ?? 0}</td>
                    <td className="py-4 text-center font-bold text-lg">{t.pts ?? 0}</td>
                    <td className="py-4 text-right pr-4">
                      <div className="flex items-center justify-end gap-3">
                        <span className="font-mono font-bold text-xs">{(t.qualifyProb ?? 0) > 0 ? `${t.qualifyProb}%` : "—"}</span>
                        <div className="w-24 bg-brand-foreground/20 rounded-full h-1.5 overflow-hidden">
                          <div
                            className="bg-brand-foreground h-full rounded-full transition-all duration-500"
                            style={{ width: `${t.qualifyProb ?? 0}%` }}
                          />
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Simulated Matches Result Board */}
          <div className="bg-black/10 backdrop-blur rounded-xl border border-brand-foreground/10 p-6 flex flex-col justify-between">
            <div>
              <h3 className="font-display text-xl mb-4 tracking-wide border-b border-brand-foreground/10 pb-2">Matchday Ticker</h3>
              {matchesSimulated.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center text-brand-foreground/50 text-xs">
                  <Trophy className="size-8 mb-2 opacity-30 animate-pulse" />
                  <span>Click "Simulate Matches" to play out the group matches.</span>
                </div>
              ) : (
                <div className="space-y-3 font-mono text-xs max-h-[250px] overflow-y-auto pr-1">
                  {matchesSimulated.map((m, i) => (
                    <div key={i} className="flex justify-between items-center py-2 px-3 rounded bg-black/25">
                      <span className="w-5/12 text-left truncate">{m.home}</span>
                      <span className="w-2/12 text-center font-bold bg-brand-foreground/15 px-2 py-0.5 rounded text-sm">
                        {m.homeGoals} - {m.awayGoals}
                      </span>
                      <span className="w-5/12 text-right truncate">{m.away}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            {matchesSimulated.length > 0 && (
              <div className="mt-4 pt-4 border-t border-brand-foreground/10 text-[10px] uppercase tracking-widest opacity-60 text-center font-mono">
                Scores simulated using Elo-based Poisson probability
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function MatchPredictor() {
  const [dbTeams, setDbTeams] = useState<Team[]>([]);

  useEffect(() => {
    const fetchTeams = async () => {
      try {
        const res = await fetch("http://localhost:3001/api/teams");
        if (!res.ok) return;
        const data = await res.json();
        const list: Team[] = [];
        Object.values(data).forEach((groupTeams: any) => {
          groupTeams.forEach((t: any) => {
            list.push(t);
          });
        });
        setDbTeams(list.sort((a, b) => a.name.localeCompare(b.name)));
      } catch (err) {
        console.error("Failed to load predictor teams from server:", err);
      }
    };
    fetchTeams();
  }, []);

  const allTeams = useMemo(() => {
    if (dbTeams.length > 0) return dbTeams;
    const list: Team[] = [];
    Object.values(GROUPS_DATA).forEach((groupTeams) => {
      groupTeams.forEach((t) => {
        if (!list.find((existing) => existing.name === t.name)) {
          list.push(t);
        }
      });
    });
    return list.sort((a, b) => a.name.localeCompare(b.name));
  }, [dbTeams]);

  const [teamA, setTeamA] = useState<Team>(allTeams.find((t) => t.name === "Brazil") || allTeams[0]);
  const [teamB, setTeamB] = useState<Team>(allTeams.find((t) => t.name === "Morocco") || allTeams[1]);

  useEffect(() => {
    if (dbTeams.length > 0) {
      const updatedA = dbTeams.find(t => t.name === teamA.name);
      const updatedB = dbTeams.find(t => t.name === teamB.name);
      if (updatedA) setTeamA(updatedA);
      if (updatedB) setTeamB(updatedB);
    }
  }, [dbTeams]);
  const [simulatedScore, setSimulatedScore] = useState<{ goalsA: number; goalsB: number } | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [probs, setProbs] = useState({ winA: 33, draw: 34, winB: 33 });

  useEffect(() => {
    const fetchPrediction = async () => {
      try {
        const res = await fetch("http://localhost:3001/api/predict", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ teamAName: teamA.name, teamBName: teamB.name })
        });
        if (!res.ok) throw new Error("Server returned status " + res.status);
        const data = await res.json();
        if (data && data.probabilities) {
          setProbs(data.probabilities);
        }
        setSimulatedScore(null);
      } catch (err) {
        console.error("Fetch prediction error:", err);
      }
    };
    fetchPrediction();
  }, [teamA, teamB]);

  const TRENDING_MATCHUPS = [
    { home: "Brazil", away: "Morocco" },
    { home: "France", away: "Norway" },
    { home: "United States", away: "Turkey" },
    { home: "Argentina", away: "Algeria" },
    { home: "Germany", away: "Ecuador" }
  ];

  const handleSelectTrending = (homeName: string, awayName: string) => {
    const a = allTeams.find((t) => t.name === homeName);
    const b = allTeams.find((t) => t.name === awayName);
    if (a && b) {
      setTeamA(a);
      setTeamB(b);
      setSimulatedScore(null);
    }
  };

  const simulateMatchPrediction = async () => {
    setIsSimulating(true);
    setSimulatedScore(null);
    try {
      const res = await fetch("http://localhost:3001/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teamAName: teamA.name, teamBName: teamB.name })
      });
      if (!res.ok) throw new Error("Server returned status " + res.status);
      const data = await res.json();
      if (data && data.simulatedScore) {
        setSimulatedScore(data.simulatedScore);
      }
    } catch (err) {
      console.error("Simulation prediction error:", err);
    } finally {
      setIsSimulating(false);
    }
  };

  return (
    <section className="bg-background py-24 relative overflow-hidden border-t border-brand/10">
      <div className="mx-auto max-w-7xl px-6 relative z-10">
        <div className="mb-12">
          <div className="text-xs uppercase tracking-[0.3em] text-brand/70 mb-2">Simulation Engine</div>
          <h2 className="font-display text-brand text-[clamp(2.5rem,7vw,7rem)] leading-none">
            Match Predictor
          </h2>
        </div>

        <div className="grid gap-12 lg:grid-cols-[2fr_1fr]">
          <div className="flex flex-col justify-between border border-brand/20 bg-muted/30 backdrop-blur rounded-2xl p-8">
            <div className="grid grid-cols-3 items-center gap-4 text-center mb-8">
              <div className="flex flex-col items-center gap-3">
                <span className="text-xs uppercase font-mono tracking-widest text-brand bg-brand/10 px-3 py-1 rounded">TEAM A</span>
                <select
                  value={teamA.name}
                  onChange={(e) => {
                    const found = allTeams.find((t) => t.name === e.target.value);
                    if (found) { setTeamA(found); setSimulatedScore(null); }
                  }}
                  className="font-display text-xl md:text-3xl text-brand text-center bg-transparent border-b border-brand/20 focus:border-brand py-2 outline-none w-full cursor-pointer max-w-[200px]"
                >
                  {allTeams.map((t) => (
                    <option key={t.name} value={t.name} className="bg-background text-foreground text-base font-sans">
                      {t.name}
                    </option>
                  ))}
                </select>
                <span className="text-xs font-semibold text-muted-foreground font-mono">Elo Rating: {teamA.elo}</span>
              </div>

              <div className="flex flex-col items-center justify-center">
                <span className="font-display text-4xl text-brand/30 animate-pulse">VS</span>
              </div>

              <div className="flex flex-col items-center gap-3">
                <span className="text-xs uppercase font-mono tracking-widest text-brand bg-brand/10 px-3 py-1 rounded">TEAM B</span>
                <select
                  value={teamB.name}
                  onChange={(e) => {
                    const found = allTeams.find((t) => t.name === e.target.value);
                    if (found) { setTeamB(found); setSimulatedScore(null); }
                  }}
                  className="font-display text-xl md:text-3xl text-brand text-center bg-transparent border-b border-brand/20 focus:border-brand py-2 outline-none w-full cursor-pointer max-w-[200px]"
                >
                  {allTeams.map((t) => (
                    <option key={t.name} value={t.name} className="bg-background text-foreground text-base font-sans">
                      {t.name}
                    </option>
                  ))}
                </select>
                <span className="text-xs font-semibold text-muted-foreground font-mono">Elo Rating: {teamB.elo}</span>
              </div>
            </div>

            <div className="mb-8">
              <div className="flex justify-between text-xs font-mono font-bold text-brand mb-2">
                <span>{teamA.name} Win: {probs.winA}%</span>
                <span>Draw: {probs.draw}%</span>
                <span>{teamB.name} Win: {probs.winB}%</span>
              </div>
              <div className="w-full h-4 bg-muted border border-brand/10 rounded-full flex overflow-hidden">
                <div
                  className="bg-brand h-full transition-all duration-500"
                  style={{ width: `${probs.winA}%` }}
                />
                <div
                  className="bg-brand/40 h-full border-x border-background transition-all duration-500"
                  style={{ width: `${probs.draw}%` }}
                />
                <div
                  className="bg-muted-foreground/30 h-full transition-all duration-500"
                  style={{ width: `${probs.winB}%` }}
                />
              </div>
            </div>

            <div className="flex flex-col items-center justify-center p-6 bg-brand/5 border border-brand/10 rounded-xl mb-8 min-h-[140px]">
              {isSimulating ? (
                <div className="flex flex-col items-center gap-2">
                  <RefreshCw className="size-8 text-brand animate-spin" />
                  <span className="text-xs font-mono tracking-widest text-brand uppercase">Running simulation...</span>
                </div>
              ) : simulatedScore ? (
                <div className="text-center">
                  <div className="font-display text-5xl md:text-6xl text-brand tracking-wide flex items-center justify-center gap-4">
                    <span>{simulatedScore.goalsA}</span>
                    <span className="text-brand/30 text-3xl font-sans font-normal">-</span>
                    <span>{simulatedScore.goalsB}</span>
                  </div>
                  <div className="text-xs font-mono text-muted-foreground uppercase tracking-widest mt-3">
                    Simulated Final Score
                  </div>
                </div>
              ) : (
                <div className="text-center max-w-sm">
                  <p className="text-xs font-mono text-muted-foreground leading-relaxed">
                    Ready to compute goal probabilities using Poisson-calibrated rating difference.
                  </p>
                </div>
              )}
            </div>

            <button
              onClick={simulateMatchPrediction}
              disabled={isSimulating}
              className="w-full rounded-full bg-brand text-brand-foreground py-4 text-sm font-semibold uppercase tracking-widest hover:opacity-90 transition disabled:opacity-50 cursor-pointer"
            >
              Simulate Head-To-Head Match
            </button>
          </div>

          <div className="flex flex-col gap-6">
            <h3 className="font-display text-brand text-2xl tracking-wide border-b border-brand/10 pb-2">Trending Matches</h3>
            <ul className="space-y-4">
              {TRENDING_MATCHUPS.map((p, i) => (
                <li
                  key={i}
                  onClick={() => handleSelectTrending(p.home, p.away)}
                  className="border-t border-brand/10 pt-4 cursor-pointer group hover:bg-brand/5 p-3 rounded transition"
                >
                  <div className="text-xs uppercase tracking-widest text-muted-foreground font-mono flex items-center gap-2">
                    <span>{String(i + 1).padStart(2, "0")}</span>
                    <span>·</span>
                    <span>Elo Projection</span>
                  </div>
                  <div className="font-display text-brand text-2xl flex items-center justify-between mt-1">
                    <span>{p.home} v. {p.away}</span>
                    <ArrowRight className="size-5 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition text-brand" />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

interface PlayerStats {
  name: string;
  country: string;
  club: string;
  league: string;
  goals_league?: number;
  goals_ucl?: number;
  goals_cup?: number;
  assists_league?: number;
  assists_ucl?: number;
  assists_cup?: number;
  difficulty?: number;
  avatar?: string;
  probability: number;
  adjusted_score?: number;
}

interface PlayerData {
  scorers: PlayerStats[];
  assisters: PlayerStats[];
}

const DEFAULT_SCORERS = [
  { name: "Harry Kane", country: "England", club: "Bayern Munich", league: "Bundesliga", probability: 39 },
  { name: "Erling Haaland", country: "Norway", club: "Manchester City", league: "Premier League", probability: 23 },
  { name: "Kylian Mbappé", country: "France", club: "Real Madrid", league: "La Liga", probability: 20 },
  { name: "Igor Thiago", country: "Brazil", club: "Brentford", league: "Premier League", probability: 11 },
  { name: "Deniz Undav", country: "Germany", club: "Stuttgart", league: "Bundesliga", probability: 6 }
];

const DEFAULT_ASSISTERS = [
  { name: "Bruno Fernandes", country: "Portugal", club: "Manchester Utd", league: "Premier League", probability: 35 },
  { name: "Michael Olise", country: "France", club: "Bayern Munich", league: "Bundesliga", probability: 26 },
  { name: "Julian Ryerson", country: "Norway", club: "Dortmund", league: "Bundesliga", probability: 14 },
  { name: "Luis Díaz", country: "Colombia", club: "Bayern Munich", league: "Bundesliga", probability: 14 },
  { name: "Rayan Cherki", country: "France", club: "Manchester City", league: "Premier League", probability: 12 }
];

function PlayerAnalytics() {
  const [playerData, setPlayerData] = useState<PlayerData | null>(null);

  useEffect(() => {
    const fetchPlayerData = async () => {
      try {
        const res = await fetch("http://localhost:3001/api/players");
        if (!res.ok) throw new Error("Failed to load player statistics");
        const data = await res.json();
        setPlayerData(data);
      } catch (err) {
        console.error("Error loading player data from backend:", err);
      }
    };
    fetchPlayerData();
  }, []);

  const scorers = useMemo(() => {
    const list = playerData && playerData.scorers && playerData.scorers.length > 0
      ? playerData.scorers
      : DEFAULT_SCORERS;
    return [...list].sort((a, b) => b.probability - a.probability);
  }, [playerData]);

  const assisters = useMemo(() => {
    const list = playerData && playerData.assisters && playerData.assisters.length > 0
      ? playerData.assisters
      : DEFAULT_ASSISTERS;
    return [...list].sort((a, b) => b.probability - a.probability);
  }, [playerData]);

  return (
    <section className="bg-muted py-24 border-t border-brand/10">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-12">
          <div className="text-xs uppercase tracking-[0.3em] text-brand/70 mb-2">Player Intelligence</div>
          <h2 className="font-display text-brand text-[clamp(2.5rem,7vw,7rem)] leading-none mb-4">
            Player Analytics
          </h2>
          <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
            Softmax Projected Win Probabilities for World Cup Individual Honors
          </p>
        </div>

        <div className="grid gap-12 lg:grid-cols-2">
          {/* Golden Boot (Goals) Table */}
          <div className="bg-black/10 backdrop-blur-md rounded-2xl border border-brand/10 p-6 md:p-8">
            <h3 className="font-display text-2xl text-brand mb-6 border-b border-brand/10 pb-3 flex items-center justify-between">
              <span>Golden Boot Candidates</span>
              <span className="text-xs font-mono font-normal text-muted-foreground uppercase tracking-widest">
                Goals Projection
              </span>
            </h3>
            <div className="space-y-4">
              {scorers.map((p, idx) => {
                const isTop = idx === 0;
                return (
                  <div
                    key={p.name}
                    className={`flex items-center justify-between py-4 border-b border-brand/5 last:border-none transition hover:bg-brand/5 px-4 rounded-xl ${
                      isTop ? "bg-brand/5 border-l-4 border-l-brand" : ""
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      {/* Rank */}
                      <span className={`font-mono text-sm w-6 shrink-0 ${isTop ? "font-bold text-brand" : "text-muted-foreground"}`}>
                        {String(idx + 1).padStart(2, "0")}
                      </span>

                      {/* Default Empty Image Placeholder */}
                      <div
                        className={`rounded-full border border-brand/20 bg-muted/20 flex items-center justify-center shrink-0 transition-all duration-300 ${
                          isTop ? "size-16" : "size-11"
                        }`}
                      >
                        <svg
                          className={`text-brand/35 transition-all duration-300 ${isTop ? "size-8" : "size-5"}`}
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                          />
                        </svg>
                      </div>

                      {/* Name and Details */}
                      <div>
                        <h4
                          className={`font-display text-brand leading-snug transition-all duration-300 ${
                            isTop ? "text-2xl font-bold" : "text-base font-semibold"
                          }`}
                        >
                          {p.name}
                        </h4>
                        <p className="text-xs text-muted-foreground">
                          {p.club} · {p.country}
                        </p>
                      </div>
                    </div>

                    {/* Probability percentage */}
                    <div className="text-right shrink-0">
                      <span
                        className={`font-mono font-bold text-brand block transition-all duration-300 ${
                          isTop ? "text-3xl" : "text-lg"
                        }`}
                      >
                        {p.probability}%
                      </span>
                      <span className="text-[8px] uppercase font-mono tracking-widest text-muted-foreground block">
                        Probability
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Golden Ball / Playmaker (Assists) Table */}
          <div className="bg-black/10 backdrop-blur-md rounded-2xl border border-brand/10 p-6 md:p-8">
            <h3 className="font-display text-2xl text-brand mb-6 border-b border-brand/10 pb-3 flex items-center justify-between">
              <span>Playmaker Candidates</span>
              <span className="text-xs font-mono font-normal text-muted-foreground uppercase tracking-widest">
                Assists Projection
              </span>
            </h3>
            <div className="space-y-4">
              {assisters.map((p, idx) => {
                const isTop = idx === 0;
                return (
                  <div
                    key={p.name}
                    className={`flex items-center justify-between py-4 border-b border-brand/5 last:border-none transition hover:bg-brand/5 px-4 rounded-xl ${
                      isTop ? "bg-brand/5 border-l-4 border-l-brand" : ""
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      {/* Rank */}
                      <span className={`font-mono text-sm w-6 shrink-0 ${isTop ? "font-bold text-brand" : "text-muted-foreground"}`}>
                        {String(idx + 1).padStart(2, "0")}
                      </span>

                      {/* Default Empty Image Placeholder */}
                      <div
                        className={`rounded-full border border-brand/20 bg-muted/20 flex items-center justify-center shrink-0 transition-all duration-300 ${
                          isTop ? "size-16" : "size-11"
                        }`}
                      >
                        <svg
                          className={`text-brand/35 transition-all duration-300 ${isTop ? "size-8" : "size-5"}`}
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                          />
                        </svg>
                      </div>

                      {/* Name and Details */}
                      <div>
                        <h4
                          className={`font-display text-brand leading-snug transition-all duration-300 ${
                            isTop ? "text-2xl font-bold" : "text-base font-semibold"
                          }`}
                        >
                          {p.name}
                        </h4>
                        <p className="text-xs text-muted-foreground">
                          {p.club} · {p.country}
                        </p>
                      </div>
                    </div>

                    {/* Probability percentage */}
                    <div className="text-right shrink-0">
                      <span
                        className={`font-mono font-bold text-brand block transition-all duration-300 ${
                          isTop ? "text-3xl" : "text-lg"
                        }`}
                      >
                        {p.probability}%
                      </span>
                      <span className="text-[8px] uppercase font-mono tracking-widest text-muted-foreground block">
                        Probability
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Contact() {
  return (
    <section className="bg-background py-24">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 lg:grid-cols-2">
        <div>
          <h2 className="font-display text-brand text-[clamp(2.5rem,7vw,7rem)] leading-none">
            Contact Us
          </h2>
          <ul className="mt-8 space-y-4 text-sm text-muted-foreground">
            <li>Find ticket details and how to purchase them here.</li>
            <li>To be considered for future supplier opportunities, complete our interest form.</li>
            <li>Media team: mediainquiries@example.com</li>
            <li>Join the Volunteer Community today.</li>
          </ul>
        </div>
        <form className="space-y-4">
          {["Name", "Email", "Subject"].map((f) => (
            <input
              key={f}
              placeholder={f}
              className="w-full border-b border-brand/30 bg-transparent py-3 text-brand outline-none placeholder:text-brand/40 focus:border-brand"
            />
          ))}
          <textarea
            rows={5}
            placeholder="Message"
            className="w-full border-b border-brand/30 bg-transparent py-3 text-brand outline-none placeholder:text-brand/40 focus:border-brand"
          />
          <button
            type="button"
            className="rounded-full bg-brand px-8 py-3 text-sm font-semibold uppercase tracking-widest text-brand-foreground transition hover:opacity-90 cursor-pointer"
          >
            Send
          </button>
        </form>
      </div>
    </section>
  );
}

function Sponsors() {
  const items = ["ONYX", "PAUL · WEISS", "PSEG", "HMH", "BMS", "SI", "RELATED"];
  return (
    <section className="bg-brand py-12 text-brand-foreground">
      <Marquee
        items={items}
        speed="slow"
        separator={<span className="mx-12 opacity-50">●</span>}
        className="font-display text-2xl md:text-4xl"
      />
    </section>
  );
}

function Footer() {
  return (
    <footer className="bg-brand py-16 text-brand-foreground">
      <div className="mx-auto max-w-7xl px-6">
        <div className="font-display text-[clamp(3rem,10vw,10rem)] leading-none">#WEARE26</div>
        <div className="mt-8 flex flex-wrap justify-between gap-6 text-xs uppercase tracking-widest opacity-80">
          <span>© 2026 NYNJ Host Committee</span>
          <span>Privacy · Terms · Accessibility</span>
        </div>
      </div>
    </footer>
  );
}

function Index() {
  return (
    <main className="relative bg-background">
      <Preloader />
      <SmoothScroll />
      <SideNav />

      <div className="sticky top-0 z-30 border-b border-brand/20 bg-background/90 backdrop-blur">
        <Marquee
          items={HASHTAGS}
          speed="normal"
          className="py-3 font-display text-brand text-sm tracking-widest"
          separator={<span className="mx-6">·</span>}
        />
      </div>

      <Hero />
      <ScrollingHero />
      <Intro />
      <Gallery />
      <CountdownSection />
      <GroupStandings />
      <MatchPredictor />
      <PlayerAnalytics />
      <Contact />
      <Sponsors />
      <Footer />
    </main>
  );
}
