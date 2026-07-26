# backend/app/services/test.py same folder of twilio_service.py and ai_service.py
import os
from dotenv import load_dotenv

print("--- STARTING ENV TEST ---")

# 1. Calculate the exact path

# 1. Calculate the exact absolute path to your backend folder
BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ENV_PATH = os.path.join(BASE_DIR, ".env")

# 2. Force load from that exact path
load_dotenv(dotenv_path=ENV_PATH)

print(f"Looking for .env file at: {ENV_PATH}")
print(f"Does this file actually exist on Windows? : {os.path.exists(ENV_PATH)}")

# Check if Windows accidentally named it .env.txt
txt_path = ENV_PATH + ".txt"
if os.path.exists(txt_path):
    print(f"⚠️ WARNING: Windows hid the extension! Your file is named .env.txt")

# 2. Try to load it
loaded = load_dotenv(dotenv_path=ENV_PATH)
print(f"Did dotenv successfully load variables? : {loaded}")

# 3. Print the variables (masking the sensitive parts for safety)
sid = os.getenv("TWILIO_ACCOUNT_SID")
token = os.getenv("TWILIO_AUTH_TOKEN")
phone = os.getenv("TWILIO_PHONE_NUMBER")

print(f"\n--- TWILIO VARIABLES ---")
print(f"SID   : {'Found' if sid else 'MISSING'} ({str(sid)[:5]}...)")
print(f"Token : {'Found' if token else 'MISSING'}")
print(f"Phone : {phone if phone else 'MISSING'}")
print("------------------------")