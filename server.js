const express = require('express');
const cors = require('cors');
const TelegramBot = require('node-telegram-bot-api');

const TOKEN = (process.env.BOT_TOKEN || '').trim().replace(/^["']|["']$/g, '');
if (!TOKEN) {
  console.error('BOT_TOKEN missing');
  process.exit(1);
}

const bot = new TelegramBot(TOKEN, { polling: true });
const app = express();
app.use(cors());
app.use(express.json());

// ====================================================
// عدّل العروض هنا فقط. أضف أو احذف أسطرًا بنفس الشكل.
// ====================================================
const OFFERS = {
  djezzy: {
    title: '📶 Djezzy',
    list: []
  },
  mobilis: {
    title: '📶 Mobilis',
    list: []
  },
  ooredoo: {
    title: '📶 Ooredoo',
    list: []
  }
};
// ====================================================

function formatOperator(key) {
  const op = OFFERS[key];
  if (!op || op.list.length === 0) {
    return 'لا توجد عروض مضافة حاليًا لـ ' + (op ? op.title : key) + '.';
  }
  let text = op.title + '\n\n';
  op.list.forEach(function (o) {
    text += '🎁 ' + o.name + '\n' + 'الكود: `' + o.code + '`\n';
    if (o.info) text += o.info + '\n';
    text += '\n';
  });
  return text;
}

const mainMenu = {
  reply_markup: {
    keyboard: [['📶 عروض الأنترنت']],
    resize_keyboard: true
  }
};

const offersMenu = {
  reply_markup: {
    inline_keyboard: [
      [{ text: '📶 Djezzy', callback_data: 'offers_djezzy' }],
      [{ text: '📶 Mobilis', callback_data: 'offers_mobilis' }],
      [{ text: '📶 Ooredoo', callback_data: 'offers_ooredoo' }]
    ]
  }
};

bot.onText(/\/start/, function (msg) {
  bot.sendMessage(
    msg.chat.id,
    'مرحبا بك 👋\nاختر من القائمة بالأسفل لعرض الأكواد الرسمية للعروض.',
    mainMenu
  );
});

bot.onText(/\/offers/, function (msg) {
  bot.sendMessage(msg.chat.id, 'اختر المشغّل:', offersMenu);
});

bot.onText(/\/id/, function (msg) {
  bot.sendMessage(msg.chat.id, 'رقم الدردشة: ' + msg.chat.id);
});

bot.on('message', function (msg) {
  if (!msg.text) return;
  if (msg.text === '📶 عروض الأنترنت') {
    bot.sendMessage(msg.chat.id, 'اختر المشغّل:', offersMenu);
  }
});

bot.on('callback_query', function (query) {
  const chatId = query.message.chat.id;
  const data = query.data;
  if (data === 'offers_djezzy') {
    bot.sendMessage(chatId, formatOperator('djezzy'), { parse_mode: 'Markdown' });
  }
  if (data === 'offers_mobilis') {
    bot.sendMessage(chatId, formatOperator('mobilis'), { parse_mode: 'Markdown' });
  }
  if (data === 'offers_ooredoo') {
    bot.sendMessage(chatId, formatOperator('ooredoo'), { parse_mode: 'Markdown' });
  }
  bot.answerCallbackQuery(query.id);
});

app.get('/', function (req, res) {
  res.send('OK');
});

app.post('/api/send', async function (req, res) {
  try {
    const chatId = req.body.chatId || process.env.CHAT_ID;
    await bot.sendMessage(chatId, String(req.body.text || ''));
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ ok: false });
  }
});

app.listen(process.env.PORT || 3000, function () {
  console.log('Server running');
});
