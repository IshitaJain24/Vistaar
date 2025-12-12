from flask import Flask, render_template, request, jsonify, redirect, url_for

app = Flask(__name__)

# ====================================================================
# --- 1. EXPANDED SCHEMES DATA (Internal Database) ---
# ====================================================================
SCHEMES_DATA = [
    # --- AGRICULTURE ---
    {
        "scheme_id": "101", "name": "PM-KISAN",
        "description": "Income support of ₹6,000/year for all land-holding farmer families.",
        "category": "Agriculture", "required_income": -1, "required_age": 18, "required_state": "ANY", "benefit_value": 6000
    },
    # --- HEALTH ---
    {
        "scheme_id": "102", "name": "Ayushman Bharat",
        "description": "Health insurance coverage of up to ₹5 lakh per family per year for secondary care.",
        "category": "Health", "required_income": 500000, "required_age": -1, "required_state": "ANY", "benefit_value": 500000
    },
    # --- EDUCATION ---
    {
        "scheme_id": "103", "name": "Pre-Matric Scholarship",
        "description": "Scholarship for students in grades 9-10 from SC/ST/OBC categories.",
        "category": "Education", "required_income": 250000, "required_age": 13, "required_state": "ANY", "benefit_value": 3000
    },
    # --- EMPLOYMENT & SKILLS ---
    {
        "scheme_id": "104", "name": "Rajasthan Unemployment Allowance",
        "description": "Monthly allowance of ₹3,500 for unemployed youth in Rajasthan.",
        "category": "Employment", "required_income": 200000, "required_age": 21, "required_state": "Rajasthan", "benefit_value": 42000
    },
    {
        "scheme_id": "107", "name": "PM Kaushal Vikas Yojana",
        "description": "Free industry-relevant skill training for school dropouts and unemployed youth.",
        "category": "Skills", "required_income": -1, "required_age": 15, "required_state": "ANY", "benefit_value": 8000
    },
    # --- WOMEN ---
    {
        "scheme_id": "105", "name": "Ladli Behna Yojana",
        "description": "Financial assistance of ₹1,250/month for women in Madhya Pradesh.",
        "category": "Women", "required_income": 250000, "required_age": 23, "required_state": "Madhya Pradesh", "benefit_value": 15000
    },
    {
        "scheme_id": "108", "name": "Sukanya Samriddhi Yojana",
        "description": "High-interest savings scheme for the girl child (parents apply).",
        "category": "Women", "required_income": -1, "required_age": 0, "required_state": "ANY", "benefit_value": 50000
    },
    # --- HOUSING ---
    {
        "scheme_id": "109", "name": "PMAY - Gramin",
        "description": "Financial aid of ₹1.2 lakh for constructing pucca houses in rural areas.",
        "category": "Housing", "required_income": 150000, "required_age": 21, "required_state": "ANY", "benefit_value": 120000
    },
    {
        "scheme_id": "110", "name": "PMAY - Urban",
        "description": "Interest subsidy on home loans for first-time urban homebuyers.",
        "category": "Housing", "required_income": 1800000, "required_age": 21, "required_state": "ANY", "benefit_value": 267000
    },
    # --- PENSION & SENIOR CITIZENS ---
    {
        "scheme_id": "106", "name": "Delhi Pension Scheme",
        "description": "Monthly pension of ₹2,500 for senior citizens in Delhi.",
        "category": "Pension", "required_income": 100000, "required_age": 60, "required_state": "Delhi", "benefit_value": 30000
    },
    {
        "scheme_id": "111", "name": "Atal Pension Yojana",
        "description": "Guaranteed pension of ₹1,000-₹5,000/month after age 60 for unorganized sector.",
        "category": "Pension", "required_income": -1, "required_age": 18, "required_state": "ANY", "benefit_value": 60000
    },
    {
        "scheme_id": "112", "name": "Indira Gandhi Widow Pension",
        "description": "Monthly pension support for widows living below poverty line.",
        "category": "Pension", "required_income": 60000, "required_age": 40, "required_state": "ANY", "benefit_value": 3600
    }
]

# --- 2. Core Eligibility Logic ---
def find_eligible_schemes(user_data):
    try:
        user_income = int(user_data.get('income', 0))
        user_age = int(user_data.get('age', 0))
        user_state = user_data.get('state', 'ANY')
    except ValueError:
        return []

    eligible_schemes = []

    for scheme in SCHEMES_DATA:
        is_eligible = True
        
        # Rule 1: Income (-1 means unlimited)
        if scheme['required_income'] != -1 and user_income > scheme['required_income']:
            is_eligible = False
            
        # Rule 2: Age Check
        if scheme['required_age'] != -1:
            if user_age < scheme['required_age'] and scheme['category'] != "Women": 
                is_eligible = False

        # Rule 3: State Check
        if scheme['required_state'] != 'ANY' and user_state.lower() != scheme['required_state'].lower():
            is_eligible = False

        if is_eligible:
            scheme_copy = scheme.copy()
            scheme_copy['alert'] = "ACTION REQUIRED NOW: Click to Start Application."
            scheme_copy['status_color'] = 'green'
            eligible_schemes.append(scheme_copy)

    return eligible_schemes

# --- 3. Flask Routes ---

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/find_schemes', methods=['POST'])
def find_schemes_api():
    try:
        user_input = request.get_json()
        schemes = find_eligible_schemes(user_input)
        return jsonify(schemes)
    except Exception as e:
        return jsonify([])

@app.route('/developers')
def developers():
    team_members = [
        {"name": "Akshat Jain", "role": "Backend Dev", "color": "#0056D2"},
        {"name": "Chhavi Sharma", "role": "Frontend Dev", "color": "#FF6B00"},
        {"name": "Khushi Gupta", "role": "Strategy", "color": "#10B981"},
        {"name": "Aarushi Goyal", "role": "Finance", "color": "#8B5CF6"}
    ]
    return render_template('developers.html', members=team_members)

@app.route('/guide/<scheme_id>')
def guide(scheme_id):
    found_scheme = next((item for item in SCHEMES_DATA if item["scheme_id"] == str(scheme_id)), None)
    if not found_scheme: return "Scheme not found.", 404
    steps = ["Step 1: Check Documents.", "Step 2: Visit Portal.", "Step 3: Apply."]
    return render_template('guidance.html', scheme=found_scheme, steps=steps)

@app.route('/schemes')
def all_schemes():
    categories = sorted(list(set([s['category'] for s in SCHEMES_DATA])))
    return render_template('schemes.html', schemes=SCHEMES_DATA, categories=categories)

@app.route('/impact')
def impact(): return render_template('impact.html')

@app.route('/contact')
def contact(): return render_template('contact.html')

@app.route('/track')
def track(): return render_template('tracker.html')

@app.route('/login')
def login(): return render_template('login.html')

if __name__ == '__main__':
    app.run(debug=True)