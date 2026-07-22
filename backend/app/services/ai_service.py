import json
import re
import asyncio
from ollama import Client
from app.config import settings

def _sync_generate_call(location: str, event: str, severity: str, details: str) -> str:
    """Runs the exact synchronous setup from your working pyt.py test."""
    
    prompt = f"""You are MassComm AI, a highly compliant, empathetic crisis communication system.
    
    EVENT DETAILS:
    - Location: {location}
    - What happened: {event}
    - Severity: {severity}
    - Additional Details: {details}
    
    INSTRUCTIONS:
    1. Draft a clear, actionable emergency alert in English. Keep it under 3 sentences.
    2. Translate the English message accurately into the Indian regional languages below.
    3. You MUST return ONLY valid JSON.
    
    REQUIRED JSON FORMAT:
    {{
      "title": "<Generate a concise title>",
      "other-detail": "{details}",
      "translations": {{
        "en": "<English message>",
        "en-as": "<Assamese translation>",
        "en-bn": "<Bengali translation>",
        "en-gu": "<Gujarati translation>",
        "en-hi": "<Hindi translation>",
        "en-kn": "<Kannada translation>",
        "en-ml": "<Malayalam translation>",
        "en-mr": "<Marathi translation>",
        "en-or": "<Odia translation>",
        "en-pa": "<Punjabi translation>",
        "en-ta": "<Tamil translation>",
        "en-te": "<Telugu translation>"
      }}
    }}
    """

    # Using the exact same Client configuration as your working pyt.py script
    client = Client(
        host=settings.ollama_api_url,
        headers={'Authorization': 'Bearer ' + settings.ollama_api_key}
    )

    messages = [{'role': 'user', 'content': prompt}]

    # We removed format='json' in case the cloud provider rejects that specific flag
    response = client.chat(model=settings.ollama_model, messages=messages)
    return response['message']['content']

async def generate_multilingual_campaign(location: str, event: str, severity: str, details: str) -> dict:
    try:
        # Run the sync call in a background thread so FastAPI doesn't freeze
        raw_text = await asyncio.to_thread(_sync_generate_call, location, event, severity, details)
        
        # Print what the AI actually said to the terminal so we can see it!
        print("\n--- RAW AI RESPONSE ---")
        print(raw_text)
        print("-----------------------\n")
        
        # Smart Regex to extract ONLY the JSON dictionary, ignoring any conversational text
        json_match = re.search(r'\{.*\}', raw_text, re.DOTALL)
        
        if not json_match:
            raise Exception("The AI did not return a valid JSON structure.")
            
        clean_json = json_match.group(0)
        return json.loads(clean_json)
        
    except json.JSONDecodeError as e:
        print(f"JSON Parsing Error: {e}")
        raise Exception("The AI returned invalid JSON formatting. Try generating again.")
    except Exception as e:
        print(f"AI Generation Error: {e}")
        raise Exception(str(e))