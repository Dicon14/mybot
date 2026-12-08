const express = require('express');
const cors = require('cors');
const TelegramBot = require('node-telegram-bot-api');

const TOKEN = process.env.BOT_TOKEN;
if (!TOKEN) { console.error('BOT_TOKEN missing'); process.exit(1); }

const bot = new TelegramBot(TOKEN, { polling: true });
const app = express();
app.use(cors());
app.use(express.json());

bot.onText(/\/id/, (msg) => {
  bot.sendMessage(msg.chat.id, 'رقم الدردشة: ' + msg.chat.id);
});

bot.on('message', (msg) => {
  if (msg.text && msg.text.startsWith('/')) return;
  bot.sendMessage(msg.chat.id, 'وصلتني رسالتك: ' + msg.text);
});

app.get('/', (req, res) => res.send('OK'));

app.post('/api/send', async (req, res) => {
  try {
    const chatId = req.body.chatId || process.env.CHAT_ID;
    await bot.sendMessage(chatId, String(req.body.text || ''));
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ ok: false });
  }
});

app.listen(process.env.PORT || 3000, () => console.log('Server running'));
