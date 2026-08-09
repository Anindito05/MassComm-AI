# backend/app/services/twilio_service.py
import os
from twilio.rest import Client
from dotenv import load_dotenv

BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ENV_PATH = os.path.join(BASE_DIR, ".env")
load_dotenv(dotenv_path=ENV_PATH, override=True)

def send_sms(to_phone: str, body: str) -> bool:
    """Dispatches an SMS message using Twilio API."""
    
    account_sid = os.getenv("TWILIO_ACCOUNT_SID")
    auth_token = os.getenv("TWILIO_AUTH_TOKEN")
    from_phone = os.getenv("TWILIO_PHONE_NUMBER")

    if not account_sid or not auth_token or not from_phone:
        print(f" Twilio Error - Missing Keys -> SID: {bool(account_sid)}, Token: {bool(auth_token)}, Phone: {bool(from_phone)}")
        return False

    try:
        client = Client(account_sid, auth_token)
        clean_phone = to_phone.replace(" ", "").replace("-", "").replace("(", "").replace(")", "")
        formatted_phone = clean_phone if clean_phone.startswith("+") else f"+91{clean_phone}"        
        message = client.messages.create(
            body=body,
            from_=from_phone,
            to=formatted_phone
        )
        print(f"Twilio SMS sent successfully to {formatted_phone}! SID: {message.sid}")
        return True
    except Exception as e:
        print(f" Failed to send Twilio SMS to {to_phone}. Error: {e}")
        return False