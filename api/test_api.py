import requests

url = "http://127.0.0.1:8000/api/chat"
history = [
    {"role": "user", "content": "How do I encash a National Prize Bond?"},
    {"role": "assistant", "content": "You can encash a National Prize Bond at SBP BSC field offices, National Savings Centers, or designated commercial bank branches, in any quantity."},
    {"role": "user", "content": "is it same for premium prize bond"},
    {"role": "assistant", "content": "No, a Premium Prize Bond can only be encashed at the original office of issue, regardless of when the bond was purchased."}
]

payload = {
    "message": "How do I encash a National Prize Bond?",
    "history": []
}
response = requests.post(url, json=payload)
print(response.json())
