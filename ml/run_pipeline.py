import pandas as pd
import numpy as np
import json
import os
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error, r2_score

def main():
    print("Starting World Cup 2026 Elo ML Pipeline...")
    
    # 1. Extraction
    print("Step 1: Extracting matches from GitHub source...")
    url = "https://raw.githubusercontent.com/martj42/international_results/master/results.csv"
    try:
        df = pd.read_csv(url)
        print(f"Success! Loaded {len(df)} historical matches.")
    except Exception as e:
        print(f"Error downloading dataset: {e}")
        return

    # 2. Cleaning
    print("Step 2: Cleaning and preparing historical data...")
    df['date'] = pd.to_datetime(df['date'])
    df_clean = df.dropna(subset=['home_score', 'away_score']).copy()
    df_clean['home_score'] = df_clean['home_score'].astype(int)
    df_clean['away_score'] = df_clean['away_score'].astype(int)
    print(f"Cleaned! Prepared {len(df_clean)} historical matches for training.")

    # 3. Model Training (Chronological Elo loop starting from 1872)
    print("Step 3: Training dynamic Elo rating model since 1872...")
    elos = {}
    
    def get_elo(team):
        return elos.get(team, 1500.0)

    K_FACTOR = 32
    for idx, row in df_clean.sort_values('date').iterrows():
        home = row['home_team']
        away = row['away_team']
        h_score = row['home_score']
        a_score = row['away_score']
        
        elo_h = get_elo(home)
        elo_a = get_elo(away)
        
        # Expected score
        exp_h = 1.0 / (1.0 + 10.0 ** ((elo_a - elo_h) / 400.0))
        exp_a = 1.0 - exp_h
        
        # Actual outcome
        if h_score > a_score:
            act_h = 1.0
            act_a = 0.0
        elif h_score < a_score:
            act_h = 0.0
            act_a = 1.0
        else:
            act_h = 0.5
            act_a = 0.5
            
        # Update ratings
        elos[home] = elo_h + K_FACTOR * (act_h - exp_h)
        elos[away] = elo_a + K_FACTOR * (act_a - exp_a)
        
    print(f"Training complete! Rated {len(elos)} national teams across history.")

    # 4. Group mapping & Export
    print("Step 4: Grouping teams and exporting database...")
    GROUPS = {
        "A": ["Mexico", "South Korea", "Czech Republic", "South Africa"],
        "B": ["Switzerland", "Canada", "Bosnia & Herzegovina", "Qatar"],
        "C": ["Brazil", "Morocco", "Scotland", "Haiti"],
        "D": ["Turkey", "United States", "Australia", "Paraguay"],
        "E": ["Ecuador", "Germany", "Ivory Coast", "Curacao"],
        "F": ["Netherlands", "Japan", "Sweden", "Tunisia"],
        "G": ["Belgium", "Iran", "Egypt", "New Zealand"],
        "H": ["Spain", "Uruguay", "Saudi Arabia", "Cape Verde"],
        "I": ["France", "Norway", "Senegal", "Iraq"],
        "J": ["Argentina", "Austria", "Algeria", "Jordan"],
        "K": ["Colombia", "Portugal", "Uzbekistan", "Congo DR"],
        "L": ["England", "Croatia", "Panama", "Ghana"]
    }

    def clean_name(name):
        mapping = {
            "Bosnia & Herzegovina": "Bosnia and Herzegovina",
            "Curacao": "Curaçao",
            "Congo DR": "DR Congo"
        }
        return mapping.get(name, name)

    CODES = {
        "Mexico": "MEX", "South Korea": "KOR", "Czech Republic": "CZE", "South Africa": "RSA",
        "Switzerland": "SUI", "Canada": "CAN", "Bosnia & Herzegovina": "BIH", "Qatar": "QAT",
        "Brazil": "BRA", "Morocco": "MAR", "Scotland": "SCO", "Haiti": "HAI",
        "Turkey": "TUR", "United States": "USA", "Australia": "AUS", "Paraguay": "PAR",
        "Ecuador": "ECU", "Germany": "GER", "Ivory Coast": "CIV", "Curacao": "CUW",
        "Netherlands": "NED", "Japan": "JPN", "Sweden": "SWE", "Tunisia": "TUN",
        "Belgium": "BEL", "Iran": "IRN", "Egypt": "EGY", "New Zealand": "NZL",
        "Spain": "ESP", "Uruguay": "URU", "Saudi Arabia": "KSA", "Cape Verde": "CPV",
        "France": "FRA", "Norway": "NOR", "Senegal": "SEN", "Iraq": "IRQ",
        "Argentina": "ARG", "Austria": "AUT", "Algeria": "ALG", "Jordan": "JOR",
        "Colombia": "COL", "Portugal": "POR", "Uzbekistan": "UZB", "Congo DR": "COD",
        "England": "ENG", "Croatia": "CRO", "Panama": "PAN", "Ghana": "GHA"
    }

    web_database = {}
    for group, team_list in GROUPS.items():
        web_database[group] = []
        for team in team_list:
            csv_name = clean_name(team)
            rating = round(get_elo(csv_name))
            
            web_database[group].append({
                "name": team,
                "code": CODES.get(team, team[:3].upper()),
                "elo": rating
            })

    script_dir = os.path.dirname(os.path.abspath(__file__))
    output_path = os.path.abspath(os.path.join(script_dir, "..", "server", "data", "teams.json"))
    with open(output_path, "w") as f:
        json.dump(web_database, f, indent=2)
    print(f"Success! Newly trained model exported to: {output_path}")

    # 5. Player Analytics (Softmax regression based on league difficulty)
    print("Step 5: Training Player Analytics Model (Softmax with difficulty multipliers)...")

    # Load CSV dataset
    csv_path = os.path.abspath(os.path.join(script_dir, "players_data_light-2025_2026.csv"))
    if not os.path.exists(csv_path):
        print(f"Error: Dataset not found at {csv_path}")
        return

    try:
        player_df = pd.read_csv(csv_path)
        print(f"Loaded player performance dataset with {len(player_df)} players.")
    except Exception as e:
        print(f"Error loading player dataset: {e}")
        return

    # Country mapping (reverse of CODES)
    NATION_TO_COUNTRY = {v: k for k, v in CODES.items()}
    # Extra safety codes mapping
    NATION_TO_COUNTRY.update({
        "ENG": "England", "GER": "Germany", "ESP": "Spain", "FRA": "France", "ARG": "Argentina",
        "BRA": "Brazil", "BEL": "Belgium", "NED": "Netherlands", "POR": "Portugal", "COL": "Colombia",
        "ITA": "Italy", "URU": "Uruguay", "CRO": "Croatia", "NOR": "Norway", "SEN": "Senegal",
        "MAR": "Morocco", "USA": "United States", "MEX": "Mexico", "KOR": "South Korea", "JPN": "Japan"
    })

    def map_nation_to_country(nation_str):
        if not isinstance(nation_str, str):
            return None
        parts = nation_str.split()
        if len(parts) == 0:
            return None
        code = parts[-1].upper()
        return NATION_TO_COUNTRY.get(code, None)

    # Decode and clean player names to look standard
    def clean_player_name(name):
        if not isinstance(name, str):
            return ""
        name = name.strip()
        if "Mbapp" in name:
            return "Kylian Mbappé"
        if "Daz" in name or "D\u00edaz" in name or "Diaz" in name:
            return "Luis Díaz"
        if "Martnez" in name or "Mart\u00ednez" in name:
            return "Lautaro Martínez"
        if "Lepaul" in name:
            return "Esteban Lepaul"
        if "Fernandes" in name:
            return "Bruno Fernandes"
        if "Olise" in name:
            return "Michael Olise"
        if "Ryerson" in name:
            return "Julian Ryerson"
        if "Cherki" in name:
            return "Rayan Cherki"
        if "Yamal" in name:
            return "Lamine Yamal"
        if "Bowen" in name:
            return "Jarrod Bowen"
        if "Ilic" in name or "Ili\u0107" in name:
            return "Andrej Ilić"
        if "Milla" in name:
            return "Luis Milla"
        
        # General backup replacement of unicode character
        name = name.replace("\ufffd", "e")
        return name

    # Exclusion list for players not called up to their national teams
    EXCLUDED_PLAYERS = ["Esteban Lepaul"]

    # Process all players in the dataset to construct feature matrices for ML training
    features_list = []
    y_scorers_list = []
    y_assisters_list = []
    players_records = []

    for idx, row in player_df.iterrows():
        raw_name = row.get("Player")
        nation_str = row.get("Nation")
        pos = row.get("Pos")
        squad = row.get("Squad")
        comp = row.get("Comp")
        gls = row.get("Gls", 0)
        ast = row.get("Ast", 0)
        age = row.get("Age", 25.0)

        # Skip players with null fields
        if pd.isna(raw_name) or pd.isna(nation_str):
            continue

        country = map_nation_to_country(nation_str)
        # We only want players whose national teams are in our World Cup database
        if not country or country not in CODES:
            continue

        # Map league difficulty
        comp_str = str(comp).lower()
        if "premier league" in comp_str:
            league = "Premier League"
            difficulty = 1.00
        elif "la liga" in comp_str:
            league = "La Liga"
            difficulty = 0.95
        elif "bundesliga" in comp_str:
            league = "Bundesliga"
            difficulty = 0.90
        elif "serie a" in comp_str:
            league = "Serie A"
            difficulty = 0.90
        elif "ligue 1" in comp_str:
            league = "Ligue 1"
            difficulty = 0.90
        else:
            league = "Other"
            difficulty = 0.70

        clean_name_val = clean_player_name(raw_name)
        if clean_name_val in EXCLUDED_PLAYERS:
            continue

        # Standardize numeric values
        goals = int(gls) if not pd.isna(gls) else 0
        assists = int(ast) if not pd.isna(ast) else 0
        player_age = float(age) if not pd.isna(age) else 25.0

        team_name = clean_name(country)
        team_elo = get_elo(team_name)

        # Append features (Goals, Assists, League Difficulty, Country Elo, Age)
        features_list.append([goals, assists, difficulty, team_elo, player_age])
        
        # Calculate target scores for regression model to learn from
        scorer_target = (goals * difficulty * 0.8) + (team_elo * 0.002)
        assister_target = (assists * difficulty * 0.8) + (team_elo * 0.002)
        
        y_scorers_list.append(scorer_target)
        y_assisters_list.append(assister_target)

        # Keep metadata record
        players_records.append({
            "name": clean_name_val,
            "country": country,
            "club": squad,
            "league": league,
            "goals_league": goals,
            "goals_ucl": 0,
            "goals_cup": 0,
            "assists_league": assists,
            "assists_ucl": 0,
            "assists_cup": 0,
            "difficulty": difficulty,
            "avatar": ""
        })

    # Convert to numpy arrays for ML model training
    X = np.array(features_list)
    y_scorers = np.array(y_scorers_list)
    y_assisters = np.array(y_assisters_list)

    print(f"\nTraining dataset successfully compiled with {len(X)} World Cup candidate players.")

    # 1. Train Scorer model (Random Forest Regressor)
    print("Training Random Forest Regressor for Goal Scoring Projections...")
    X_train_s, X_test_s, y_train_s, y_test_s = train_test_split(X, y_scorers, test_size=0.2, random_state=42)
    model_scorer = RandomForestRegressor(n_estimators=100, random_state=42)
    model_scorer.fit(X_train_s, y_train_s)
    
    # Evaluate Scorer model
    preds_s = model_scorer.predict(X_test_s)
    mse_s = mean_squared_error(y_test_s, preds_s)
    r2_s = r2_score(y_test_s, preds_s)
    print(f"Scorer Model trained. Test MSE: {mse_s:.4f}, Test R^2: {r2_s:.4f}")

    # 2. Train Assister model (Random Forest Regressor)
    print("Training Random Forest Regressor for Playmaker Projections...")
    X_train_a, X_test_a, y_train_a, y_test_a = train_test_split(X, y_assisters, test_size=0.2, random_state=42)
    model_assister = RandomForestRegressor(n_estimators=100, random_state=42)
    model_assister.fit(X_train_a, y_train_a)
    
    # Evaluate Assister model
    preds_a = model_assister.predict(X_test_a)
    mse_a = mean_squared_error(y_test_a, preds_a)
    r2_a = r2_score(y_test_a, preds_a)
    print(f"Assister Model trained. Test MSE: {mse_a:.4f}, Test R^2: {r2_a:.4f}")

    # Predict scores for all players using the trained models
    scorer_predictions = model_scorer.predict(X)
    assister_predictions = model_assister.predict(X)

    for i, p in enumerate(players_records):
        p["scorer_score"] = float(scorer_predictions[i])
        p["assister_score"] = float(assister_predictions[i])

    # Sort and pick top 5 scorers
    top_scorers = sorted(players_records, key=lambda x: x["scorer_score"], reverse=True)[:5]
    # Sort and pick top 5 assisters
    top_assisters = sorted(players_records, key=lambda x: x["assister_score"], reverse=True)[:5]

    # Softmax function with temperature scaling (T = 5.0) to smooth predictions
    def softmax_temp(scores, T=5.0):
        scaled_scores = scores / T
        exp_scores = np.exp(scaled_scores - np.max(scaled_scores))
        return exp_scores / exp_scores.sum()

    # Process Scorers
    scorer_scores = np.array([p["scorer_score"] for p in top_scorers])
    scorer_probs = softmax_temp(scorer_scores, T=5.0)
    for idx, p in enumerate(top_scorers):
        p["probability"] = int(round(scorer_probs[idx] * 100))
        p["adjusted_score"] = float(round(p["scorer_score"], 2))
        del p["scorer_score"]
        del p["assister_score"]

    # Process Assisters
    assister_scores = np.array([p["assister_score"] for p in top_assisters])
    assister_probs = softmax_temp(assister_scores, T=5.0)
    for idx, p in enumerate(top_assisters):
        p["probability"] = int(round(assister_probs[idx] * 100))
        p["adjusted_score"] = float(round(p["assister_score"], 2))
        del p["scorer_score"]
        del p["assister_score"]

    # Export to players.json
    players_data = {
        "scorers": top_scorers,
        "assisters": top_assisters
    }

    players_output_path = os.path.abspath(os.path.join(script_dir, "..", "server", "data", "players.json"))
    with open(players_output_path, "w") as f:
        json.dump(players_data, f, indent=2)

    print("\n--- Model Projections (Temperature-Scaled Softmax from RandomForest) ---")
    print("Top Scorer (Golden Boot) Probabilities:")
    for p in top_scorers:
        print(f"  * {p['name']} ({p['country']}): {p['probability']}% (Score: {p['adjusted_score']})")

    print("\nTop Assister (Playmaker) Probabilities:")
    for p in top_assisters:
        print(f"  * {p['name']} ({p['country']}): {p['probability']}% (Score: {p['adjusted_score']})")

    print(f"\nSuccess! Player Analytics exported to: {players_output_path}")

if __name__ == "__main__":
    main()
