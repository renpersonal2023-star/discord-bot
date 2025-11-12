const { Client, GatewayIntentBits, SlashCommandBuilder, REST, Routes } = require('discord.js');
const fs = require('fs');
const path = require('path');

const QUEUE_FILE = path.join(__dirname, 'queue.json');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
  ]
});

function loadQueue() {
  try {
    if (fs.existsSync(QUEUE_FILE)) {
      const data = fs.readFileSync(QUEUE_FILE, 'utf8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Error loading queue:', error);
  }
  return [];
}

function saveQueue(queue) {
  try {
    fs.writeFileSync(QUEUE_FILE, JSON.stringify(queue, null, 2));
  } catch (error) {
    console.error('Error saving queue:', error);
  }
}

let queue = loadQueue();

client.once('ready', async () => {
  console.log(`✅ Bot is ready! Logged in as ${client.user.tag}`);
  console.log(`📋 Loaded ${queue.length} users from queue`);
  
  const commands = [
    new SlashCommandBuilder()
      .setName('addpos')
      .setDescription('Add a user to the queue')
      .addUserOption(option =>
        option.setName('user')
          .setDescription('The user to add to the queue')
          .setRequired(true)
      ),
    new SlashCommandBuilder()
      .setName('showqueue')
      .setDescription('Show the current queue'),
    new SlashCommandBuilder()
      .setName('remove')
      .setDescription('Remove a user from the queue')
      .addUserOption(option =>
        option.setName('user')
          .setDescription('The user to remove from the queue')
          .setRequired(true)
      )
  ].map(command => command.toJSON());

  const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_BOT_TOKEN);

  try {
    console.log('🔄 Registering slash commands...');
    await rest.put(
      Routes.applicationCommands(client.user.id),
      { body: commands }
    );
    console.log('✅ Slash commands registered successfully!');
  } catch (error) {
    console.error('Error registering commands:', error);
  }
});

client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand()) return;

  const { commandName } = interaction;

  if (commandName === 'addpos') {
    const user = interaction.options.getUser('user');
    
    const existingIndex = queue.findIndex(u => u.id === user.id);
    if (existingIndex !== -1) {
      await interaction.reply(`❌ ${user.username} is already in the queue at position ${existingIndex + 1}!`);
      return;
    }

    queue.push({
      id: user.id,
      username: user.username,
      tag: user.tag
    });
    
    saveQueue(queue);
    
    await interaction.reply(`✅ Added ${user.username} to the queue at position ${queue.length}!`);
  }

  if (commandName === 'showqueue') {
    if (queue.length === 0) {
      await interaction.reply('📋 The queue is currently empty!');
      return;
    }

    let queueList = '📋 **Current Queue:**\n\n';
    queue.forEach((user, index) => {
      queueList += `**${index + 1}.** ${user.username}\n`;
    });
    
    await interaction.reply(queueList);
  }

  if (commandName === 'remove') {
    const user = interaction.options.getUser('user');
    
    const index = queue.findIndex(u => u.id === user.id);
    if (index === -1) {
      await interaction.reply(`❌ ${user.username} is not in the queue!`);
      return;
    }

    queue.splice(index, 1);
    saveQueue(queue);
    
    await interaction.reply(`✅ Removed ${user.username} from the queue!`);
  }
});

if (!process.env.DISCORD_BOT_TOKEN) {
  console.error('❌ DISCORD_BOT_TOKEN is not set! Please add your bot token.');
  process.exit(1);
}

client.login(process.env.DISCORD_BOT_TOKEN);
