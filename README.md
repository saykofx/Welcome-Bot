# WelcomeBot

A small Discord bot that sends a welcome card when someone joins a server. The card and the message can be configured per server with a `/config` command.

## Features

- Welcome card generated on join (avatar, title, subtitle, member count)
- Custom background (URL or a file in `assets/backgrounds/`)
- Custom message text with `{user}`, `{server}`, `{count}` placeholders
- Per-server settings stored in `data/settings.json`
- French and English

## Requirements

- [Bun](https://bun.sh/)
- A Discord application with a bot token
- The **Server Members Intent** enabled in the Discord developer portal

## Install

```bat
install.bat
```

Or manually:

```sh
bun install
```

## Configuration

Copy `.env.example` to `.env` and set your token:

```env
DISCORD_TOKEN=your_token_here
```

## Usage

```bat
start.bat
```

Or:

```sh
bun run start
```

### Commands

All configuration is done through `/config` (requires "Manage Server" permission):

- `/config salon` — set the channel for welcome messages
- `/config texte` — set the message text (`{user}`, `{server}`, `{count}`)
- `/config titre` — text shown on the card
- `/config sous-titre` — smaller text under the title
- `/config image` — background image (URL or a filename from `assets/backgrounds/`)
- `/config langue` — `fr` or `en`
- `/config activer` — enable or disable welcome messages
- `/config apercu` — preview the card
- `/config voir` — show the current config

## Notes

- Put custom background images in `assets/backgrounds/`. If no background is found, the card uses a plain gradient.
- You can drop a `.ttf` or `.otf` font in `assets/fonts/` (named `font.ttf` / `font.otf`) to change the card font.
- Settings are saved to `data/settings.json`. The `data/` folder is created automatically on first run.

## License

MIT
