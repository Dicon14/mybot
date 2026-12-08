const express = require('express');
const cors = require('cors');
const TelegramBot = require('node-telegram-bot-api');

const TOKEN = (process.env.BOT_TOKEN || '').trim().replace(/^["']|["']$/g, '');
if (!TOKEN) { console.error('BOT_TOKEN missing'); process.exit(1); }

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
    list: [
      // { name: 'اسم العرض', code: 'الكود', info: 'تفاصيل إضافية' }
      // مثال:
      // { name: '2 جيجا أسبوعيًا', code: '#111#', info: 'صالح 7 أيام' },
    ]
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
    return `لا توجد عروض مضافة حاليًا لـ ${op ? op.title : key}.`;
  }
  let text = `${op.title}\n\n`;
  op.list.forEach((o) => {
    text += `🎁 ${o.name}\nالكود: \`${o.code}\`\n${o.info ? o.info + '\n' : ''}\n`;
  });
  return text;
}

const mainMenu = {
  reply_markup: {
    keyboard: [
      ['📶 عروض الأنترنت'],
    ],
    resize_keyboard: true
  }
};

const offersMenu = {
  reply_markup: {
    inline_keyboard: [
      [{ text: '📶 Djezzy', callback_data: 'offers_djezzy' }],
      [{ text: '📶 Mobilis', callback_data: 'offers_mobilis' }],
      [{ text: '📶 Ooredoo', callback_data: 'offers_ooredoo' }],
    ]
