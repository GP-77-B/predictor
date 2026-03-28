import os
import json
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
from groq import Groq

# Load env
load_dotenv()

# Initialize Groq
client = Groq(api_key=os.getenv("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"))

app = Flask(__name__)
CORS(app)


@app.route('/')
def home():
    return jsonify({"message": "Backend running 🚀"})


@app.route('/predict', methods=['POST'])
def predict():
    try:
        data = request.json

        age = data.get('age')
        sleep = data.get('sleep_hours')
        diet = data.get('diet')
        activity = data.get('activity_level')
        bp = data.get('blood_pressure')

        prompt = f"""
You are a professional health AI.

Give SHORT, CLEAR output.

Return ONLY JSON.

Health Data:
Age: {age}
Sleep: {sleep}
Diet: {diet}
Activity: {activity}
BP: {bp}

{{
  "biological_age": 25,
  "age_difference": "Short explanation",
  "health_risks_5_10_years": "Short summary",
  "personalized_recommendations": [
    "Short advice",
    "Short advice",
    "Short advice"
  ],
  "weekly_plan": [
    "Mon: short task",
    "Tue: short task",
    "Wed: short task",
    "Thu: short task",
    "Fri: short task",
    "Sat: short task",
    "Sun: short task"
  ]
}}
"""

        response = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[{"role": "user", "content": prompt}]
        )

        text = response.choices[0].message.content.strip()

        # Extract JSON safely
        start = text.find("{")
        end = text.rfind("}") + 1
        result = json.loads(text[start:end])

        return jsonify(result)

    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == '__main__':
    app.run(debug=True)