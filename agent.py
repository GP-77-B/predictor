from groq import Groq

# 🔑 Add your Groq API key here
client = Groq(api_key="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")

def run_ai_agent(input1, input2):
    try:
        prompt = f"""
        You are an intelligent AI agent.

Problem Statement:
[PASTE YOUR PS HERE]

User Inputs:
- Input 1: {input1}
- Input 2: {input2}

Give:
- Summary
- Key Insights
- Recommendations
"""
        response = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[
                {"role": "user", "content": prompt}
            ]
        )

        return response.choices[0].message.content

    except Exception as e:
        return f"Error: {str(e)}"