// Telegram setup helper (never prints your bot token).
//   npm run telegram          shows the bot's name and the chats it can see, with their chat IDs
//   npm run telegram -- test  sends a test alert to TELEGRAM_CHAT_ID
// Reads TELEGRAM_BOT_TOKEN (and TELEGRAM_CHAT_ID) from .env.local.
import { readFileSync } from "fs";
import path from "path";

const env = Object.fromEntries(
  readFileSync(path.join(process.cwd(), ".env.local"), "utf8")
    .split(/\r?\n/)
    .filter((l) => l && !l.startsWith("#") && l.includes("="))
    .map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).trim()]),
);
const token = env.TELEGRAM_BOT_TOKEN;
if (!token) {
  console.log("TELEGRAM_BOT_TOKEN is not in .env.local yet. Create a bot with @BotFather in Telegram, then add the line:\n  TELEGRAM_BOT_TOKEN=<the token BotFather gives you>");
  process.exit(1);
}
const api = (method, body) =>
  fetch(`https://api.telegram.org/bot${token}/${method}`, body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : undefined).then((r) => r.json());

const me = await api("getMe");
if (!me.ok) {
  console.log("Telegram didn’t accept the token. Copy it again from @BotFather (no spaces) and save .env.local.");
  process.exit(1);
}
console.log(`Bot: @${me.result.username} (${me.result.first_name})`);

if (process.argv[2] === "test") {
  if (!env.TELEGRAM_CHAT_ID) {
    console.log("Add TELEGRAM_CHAT_ID to .env.local first (run `npm run telegram` to find it).");
    process.exit(1);
  }
  const r = await api("sendMessage", { chat_id: env.TELEGRAM_CHAT_ID, text: "Test alert from the Iligan Cheesecake House website. New bookings, cake orders, inquiries and Black Card applications will show up here." });
  console.log(r.ok ? "Test message sent. Check the Telegram group." : `Telegram said: ${r.description}`);
  process.exit(r.ok ? 0 : 1);
}

const up = await api("getUpdates");
const chats = new Map();
for (const u of up.result ?? []) {
  const c = (u.message ?? u.my_chat_member ?? u.channel_post ?? u.edited_message)?.chat;
  if (c) chats.set(c.id, c);
}
if (!chats.size) {
  console.log("\nNo chats yet. Add the bot to your staff group, send any message in the group (e.g. “hello”), then run this again.");
  process.exit(0);
}
console.log("\nChats the bot can see:");
for (const c of chats.values()) console.log(`  ${c.title ?? [c.first_name, c.last_name].filter(Boolean).join(" ")} (${c.type})  →  TELEGRAM_CHAT_ID=${c.id}`);
console.log("\nCopy the line for your staff group into .env.local, then run: npm run telegram -- test");
