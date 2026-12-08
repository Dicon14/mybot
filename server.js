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
