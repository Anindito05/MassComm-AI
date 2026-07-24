from twilio.rest import Client
from app.config import settings

def send_sms(to_phone: str, body: str) -> bool:
    """Dispatches an SMS message using Twilio API."""
    if not settings.twilio_account_sid or not settings.twilio_auth_token or not settings.twilio_phone_number:
        print("Twilio credentials missing in config/env. Skipping SMS dispatch.")
        return False

    try:
        client = Client(settings.twilio_account_sid, settings.twilio_auth_token)
        formatted_phone = to_phone if to_phone.startswith("+") else f"+91{to_phone.strip()}"
        
        message = client.messages.create(
            body=body,
            from_=settings.twilio_phone_number,
            to=formatted_phone
        )
        print(f"Twilio SMS sent successfully to {formatted_phone}! SID: {message.sid}")
        return True
    except Exception as e:
        print(f"Failed to send Twilio SMS to {to_phone}. Error: {e}")
        return False