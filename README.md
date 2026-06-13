# ⚽ World Cup 2026 Simulator

A full-stack predictive platform and group stage simulator for the FIFA World Cup 2026. This project leverages historical match data to calculate dynamic team Elo ratings, predicts individual player awards (Golden Boot & Playmaker) using machine learning regression, and simulates matches using a Poisson process paired with Monte Carlo forecasts.

---

## 🏗️ Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, Lucide React, Recharts (for analytics and forecasting visuals).
- **Backend:** Node.js, Express.js (stateless REST API serving team and player data).
- **Machine Learning & Data Engineering:** Python, Pandas, NumPy, Scikit-Learn (Random Forest Regressors).

---

## 🧮 How the Simulation Works

### 1. Dynamic Team Elo Ratings
The team strength model evaluates over 150 years of international football matches (dating back to 1872). 
- Win expectation for Team A is calculated using the logistic formula:
  $$E_A = \frac{1}{1 + 10^{(Elo_B - Elo_A) / 400}}$$
- Ratings update chronologically after each match with a $K$-factor of 32. The final ratings are mapped directly into the World Cup 2026 group draws.

### 2. Match Score Simulator (Poisson Process)
Goals in football are modeled as independent events occurring over 90 minutes. 
- The expected scoring rate ($\lambda$) for each team is scaled by their Elo difference:
  $$\lambda_A = \text{clamp}\left(1.3 + \frac{Elo_A - Elo_B}{400}, \quad [0.3, 3.5]\right)$$
- Goal counts are drawn from a Poisson distribution using Knuth's random variable generation algorithm.
- Draws are modeled via a custom Gaussian curve peaking at $26\%$ for evenly matched teams, scaling win/loss probabilities accordingly.

### 3. Monte Carlo Group Forecasts
To account for upsets and stochastic variance, the simulator executes a **1,000-run Monte Carlo simulation** for group stages. The proportion of runs in which a team finishes in the top two of their group is returned as their statistical qualification probability.

### 4. Player Awards Regression
A machine learning pipeline extracts player stats from domestic leagues, adjusts goals/assists for league difficulty, and integrates national team Elo.
- **Models:** Two separate **Random Forest Regressors** predict Golden Boot and Playmaker scores.
- **Probability Calibration:** Raw regression outputs are calibrated using a **Softmax function with Temperature Scaling ($T=5.0$)** to generate balanced tournament odds.

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+)
- [Python 3](https://www.python.org/) (v3.9+)
- [Bun](https://bun.sh/) (Optional package manager)

### 1. Backend Server Setup
Navigate to the root directory and run:
```bash
# Install dependencies
npm install

# Start the Express server (runs on port 3001)
npm run server
```

### 2. Frontend client Setup
In a new terminal window in the root directory:
```bash
# Start the Vite dev server (runs on port 8080 or similar)
npm run dev
```

### 3. Run the ML Pipeline (Optional)
To retrain the Elo rating model and player analytics regressor, execute the Python script:
```bash
# Install Python packages
pip install pandas numpy scikit-learn

# Run the pipeline
python ml/run_pipeline.py
```
This updates the backend databases (`server/data/teams.json` and `server/data/players.json`) automatically.
