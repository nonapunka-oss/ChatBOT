import OpenAI from 'openai';
import readline from 'readline';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// ANSI color codes
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',
  bgBlue: '\x1b[44m',
  bgPurple: '\x1b[45m',
  bgCyan: '\x1b[46m',
  bgWhite: '\x1b[47m',
  bgGray: '\x1b[100m',
  blue: '\x1b[34m',
  purple: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m',
  gray: '\x1b[90m',
  black: '\x1b[30m',
};

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Check if API key is set
if (!process.env.OPENAI_API_KEY) {
  console.error('❌ Klaida: OPENAI_API_KEY nerastas!');
  console.log('Prašome sukurti .env failą su OPENAI_API_KEY=your_api_key');
  process.exit(1);
}

// Create readline interface for terminal input
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

// Conversation history
const conversationHistory = [];

// Clear screen and set up chat window
function clearScreen() {
  process.stdout.write('\x1b[2J\x1b[0f');
}

// Draw header
function drawHeader() {
  const header = `${colors.bgBlue}${colors.white}${colors.bright}  AI  ${colors.reset} ${colors.bright}Smart Assistant${colors.reset} ${colors.gray}● Online${colors.reset}`;
  const separator = `${colors.gray}${'─'.repeat(60)}${colors.reset}`;
  console.log(header);
  console.log(separator);
}

// Draw message bubble
function drawMessage(text, isUser = false) {
  const maxWidth = 50;
  const words = text.split(' ');
  const lines = [];
  let currentLine = '';

  // Word wrap
  for (const word of words) {
    if ((currentLine + word).length <= maxWidth) {
      currentLine += (currentLine ? ' ' : '') + word;
    } else {
      if (currentLine) lines.push(currentLine);
      currentLine = word;
    }
  }
  if (currentLine) lines.push(currentLine);

  // Draw each line
  lines.forEach((line, index) => {
    const padding = ' '.repeat(Math.max(0, maxWidth - line.length));
    if (isUser) {
      // User message (right aligned, blue background)
      console.log(`${' '.repeat(10)}${colors.bgBlue}${colors.white} ${line}${padding} ${colors.reset}`);
    } else {
      // Bot message (left aligned, light background)
      console.log(`${colors.bgGray}${colors.black} ${line}${padding} ${colors.reset}`);
    }
  });
  console.log(''); // Empty line between messages
}

// Function to get user input with styled prompt
function getUserInput() {
  return new Promise((resolve) => {
    const prompt = `${colors.gray}${'─'.repeat(60)}${colors.reset}\n${colors.bright}${colors.blue}👤 Jūs:${colors.reset} `;
    rl.question(prompt, (answer) => {
      resolve(answer);
    });
  });
}

// Function to send message to OpenAI
async function sendMessage(userMessage) {
  try {
    // Add user message to history
    conversationHistory.push({
      role: 'user',
      content: userMessage,
    });

    // Send to OpenAI
    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: conversationHistory,
      temperature: 0.7,
    });

    const assistantMessage = completion.choices[0].message.content;
    
    // Add assistant response to history
    conversationHistory.push({
      role: 'assistant',
      content: assistantMessage,
    });

    return assistantMessage;
  } catch (error) {
    console.error(`${colors.bright}${colors.red}❌ Klaida:${colors.reset} ${error.message}`);
    return null;
  }
}

// Main chat loop
async function startChat() {
  clearScreen();
  drawHeader();
  
  // Welcome message
  drawMessage('Sveiki! Kaip galiu jums padėti šiandien?', false);

  while (true) {
    const userInput = await getUserInput();

    // Check for exit commands
    if (userInput.toLowerCase() === 'exit' || userInput.toLowerCase() === 'quit') {
      console.log(`\n${colors.gray}${'─'.repeat(60)}${colors.reset}`);
      console.log(`${colors.bright}👋 Iki pasimatymo!${colors.reset}\n`);
      rl.close();
      break;
    }

    // Skip empty messages
    if (!userInput.trim()) {
      continue;
    }

    // Show user message
    drawMessage(userInput, true);

    // Show thinking indicator
    process.stdout.write(`${colors.gray}🤔 Galvoju...${colors.reset}`);

    const response = await sendMessage(userInput);

    if (response) {
      // Clear the "thinking" line
      process.stdout.write('\r' + ' '.repeat(20) + '\r');
      // Show bot response
      drawMessage(response, false);
    }
  }
}

// Start the chatbot
startChat().catch((error) => {
  console.error(`${colors.bright}${colors.red}❌ Netikėta klaida:${colors.reset} ${error}`);
  rl.close();
  process.exit(1);
});
