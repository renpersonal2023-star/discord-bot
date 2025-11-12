# Discord Queue Bot

## Overview
A simple Discord bot that manages a queue system with persistent storage. The bot runs 24/7 and maintains the queue across restarts using JSON file storage.

## Features
- `/addpos [user]` - Adds a user to the queue
- `/showqueue` - Displays the current queue with positions
- `/remove [user]` - Removes a user from the queue
- Persistent queue storage using JSON file
- Simple, clean interface

## Project Structure
- `bot.js` - Main bot file with Discord client and command handlers
- `queue.json` - Persistent storage for queue data (auto-generated)
- `package.json` - Node.js dependencies

## Dependencies
- Node.js 20
- discord.js library
- Discord integration (connector)

## Configuration
The bot requires a `DISCORD_BOT_TOKEN` environment variable which is provided through the Discord integration.

## Recent Changes
- Initial setup with queue management commands (Nov 12, 2025)
- Added persistent storage to prevent data loss on restart
- Implemented slash commands for modern Discord interface
