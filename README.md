# OpenAI Chatbot

Terminalinis chatbotas naudojantis OpenAI API.

## Instaliavimas

1. Įdiekite priklausomybes:
```bash
npm install
```

2. Sukurkite `.env` failą ir pridėkite savo OpenAI API raktą:
```bash
cp .env.example .env
```

Tada redaguokite `.env` failą ir įrašykite savo API raktą:
```
OPENAI_API_KEY=sk-your-api-key-here
```

## Naudojimas

Paleiskite chatbotą:
```bash
npm start
```

Arba tiesiogiai:
```bash
node chatbot.js
```

## Kaip naudotis

- Įveskite savo klausimą arba žinutę
- Chatbotas atsakys
- Įveskite `exit` arba `quit` kad išeitumėte

## Pastabos

- Chatbotas naudoja GPT-3.5-turbo modelį
- Pokalbio istorija saugoma sesijos metu
- API raktas saugomas `.env` faile (nepridėkite jo į git!)
