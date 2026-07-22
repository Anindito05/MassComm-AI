import os
from ollama import Client
OLLAMA_API_KEY='xyz'
client = Client(
    host="https://ollama.com",
    headers={'Authorization': 'Bearer ' + OLLAMA_API_KEY}
)

messages = [
  {
    'role': 'user',
    'content': 'Why is the sky blue?',
  },
]

for part in client.chat('gemma4:cloud', messages=messages, stream=True):
  print(part['message']['content'], end='', flush=True)
