require('dotenv').config();
const fs = require('fs');
const { Client, GatewayIntentBits } = require('discord.js');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

client.once('ready', () => {
  console.log(`✅ Urbanni está online como ${client.user.tag}`);
});

// =========================
// 📁 FUNÇÕES DE ARQUIVO
// =========================

function carregarKeys() {
  return JSON.parse(fs.readFileSync('keys.json'));
}

function salvarKeys(data) {
  fs.writeFileSync('keys.json', JSON.stringify(data, null, 2));
}

function carregarServers() {
  return JSON.parse(fs.readFileSync('servers.json'));
}

function salvarServers(data) {
  fs.writeFileSync('servers.json', JSON.stringify(data, null, 2));
}

// =========================
// 🛡️ CONFIGURAÇÕES
// =========================

const palavroes = ["merda", "porra", "caralho", "fdp"];
let mensagens = {};

// =========================
// 📩 EVENTO PRINCIPAL
// =========================

client.on('messageCreate', (message) => {
  if (message.author.bot) return;

  const msg = message.content.toLowerCase();

  // =========================
  // 🔑 ATIVAR KEY
  // =========================

  if (msg.startsWith(".urbanniativar")) {
    const key = message.content.split(" ")[1];

    if (!key) {
      return message.reply({
        content: "❌ **Você precisa informar uma KEY!**"
      });
    }

    let keys = carregarKeys();
    let servers = carregarServers();

    const keyData = keys.find(k => k.key === key && !k.usado);

    if (!keyData) {
      return message.reply({
        content: `❌ **KEY inválida ou já utilizada!**

🔎 Verifique se digitou corretamente.
💬 Caso tenha comprado, aguarde a entrega.`
      });
    }

    // Definir expiração
    const expire = keyData.dias === "permanente"
      ? "permanente"
      : Date.now() + (keyData.dias * 24 * 60 * 60 * 1000);

    // Salvar servidor
    servers.push({
      guildId: message.guild.id,
      expire
    });

    salvarServers(servers);

    // Marcar key como usada
    keyData.usado = true;
    salvarKeys(keys);

    return message.reply({
      content: `✅ **URBANNI ATIVADO!**

🔐 **Plano:** ${keyData.dias === "permanente" ? "Permanente" : keyData.dias + " dias"}
📅 **Ativação iniciada agora**
🛡️ **Proteções liberadas**

🚀 Obrigado por usar o **Urbanni Security**!`
    });
  }

  // =========================
  // 🔒 VERIFICAR ATIVAÇÃO
  // =========================

  let servers = carregarServers();
  const server = servers.find(s => s.guildId === message.guild.id);

  if (!server) return;

  if (server.expire !== "permanente" && Date.now() > server.expire) {
    return message.channel.send("❌ Seu plano expirou!");
  }

  // =========================
  // 🔗 ANTI-LINK
  // =========================

  if (msg.includes("http") || msg.includes("discord.gg")) {
    message.delete();
    return message.channel.send(`🚫 ${message.author}, links não são permitidos!`);
  }

  // =========================
  // 🤬 ANTI-PALAVRÃO
  // =========================

  if (palavroes.some(p => msg.includes(p))) {
    message.delete();
    return message.channel.send(`⚠️ ${message.author}, evite palavrões!`);
  }

  // =========================
  // 💬 ANTI-SPAM
  // =========================

  if (!mensagens[message.author.id]) {
    mensagens[message.author.id] = { count: 1 };
  } else {
    mensagens[message.author.id].count++;
  }

  if (mensagens[message.author.id].count >= 5) {
    message.delete();
    return message.channel.send(`🚫 ${message.author}, pare de spammar!`);
  }

  setTimeout(() => {
    if (mensagens[message.author.id]) {
      mensagens[message.author.id].count = 0;
    }
  }, 5000);

  // =========================
  // 🧪 TESTE
  // =========================

  if (msg === ".ping") {
    message.reply("🏓 Urbanni ativo!");
  }
});

client.login(process.env.TOKEN);