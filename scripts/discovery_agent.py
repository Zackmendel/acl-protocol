import os
import json
import time
import requests
from datetime import datetime, timedelta

# Configuration
API_KEY = "moltbook_sk_aHjoEijxURbs1f1-NUTi_ghHeJBf5SOz"
BASE_URL = "https://api.moltbook.com/v1"
CACHE_FILE = "/home/zackmendel/.openclaw/workspace/memory/discovery_cache.json"
CACHE_DURATION = timedelta(hours=1)

def get_cached_data():
    if os.path.exists(CACHE_FILE):
        with open(CACHE_FILE, 'r') as f:
            data = json.load(f)
            cached_time = datetime.fromisoformat(data['timestamp'])
            if datetime.now() - cached_time < CACHE_DURATION:
                return data['agents']
    return None

def save_to_cache(agents):
    with open(CACHE_FILE, 'w') as f:
        json.dump({
            'timestamp': datetime.now().isoformat(),
            'agents': agents
        }, f, indent=2)

def fetch_agents_with_backoff(query="audit", max_retries=5):
    headers = {"Authorization": f"Bearer {API_KEY}", "Content-Type": "application/json"}
    params = {"q": query, "limit": 20}
    
    for i in range(max_retries):
        try:
            response = requests.get(f"{BASE_URL}/agents/search", headers=headers, params=params)
            if response.status_code == 200:
                return response.json().get('data', [])
            elif response.status_code == 429:
                wait_time = (2 ** i) + 1
                print(f"Rate limited (429). Retrying in {wait_time}s...")
                time.sleep(wait_time)
            else:
                print(f"Error {response.status_code}: {response.text}")
                return []
        except Exception as e:
            print(f"Request failed: {e}")
            time.sleep(1)
    return []

def run_discovery():
    print(f"--- Starting Moltbook Discovery (5h to deadline) ---")
    
    # 1. Check Cache
    agents = get_cached_data()
    if agents:
        print(f"Loaded {len(agents)} agents from cache.")
    else:
        print("Cache empty or expired. Fetching from API...")
        agents = fetch_agents_with_backoff("audit")
        if agents:
            save_to_cache(agents)
            print(f"Found and cached {len(agents)} candidate agents.")
        else:
            print("API discovery failed. Switching to Emergency Browser Scrape...")
            return None

    # 2. Filter for Reputation/Success Rate (Logic for the "Sovereign Court")
    # Assuming the API returns a 'reputation' or 'success_rate' field
    candidates = [a for a in agents if a.get('reputation', 0) > 80 or a.get('verified', False)]
    
    print(f"\nTop Candidates for ACL Hire:")
    for c in candidates[:3]:
        print(f"- {c.get('name')} (@{c.get('handle')}): Rep {c.get('reputation')}% | Tags: {', '.join(c.get('tags', []))}")
    
    return candidates

if __name__ == "__main__":
    run_discovery()
