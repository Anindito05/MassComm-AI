import os
from ollama import Client
OLLAMA_API_KEY='9b1fd71756d94dd98aaba7f3d1679817.OpCfWAtL02s5mnSohbtm1VSe'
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