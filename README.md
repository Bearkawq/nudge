# Nudge

Nudge is a small browser extension that adds a quick course-correction button under supported AI chat boxes.

It is meant for the tiny message you want to send without derailing a longer AI task:

- "Make it red instead of blue."
- "Do not touch that file."
- "Pause before patching."
- "Keep it local."

## Current target

Nudge currently injects on:

- `https://chatgpt.com/*`
- `https://chat.openai.com/*`

## What it does

- Adds a `↩ Nudge` button below the chat composer, right-aligned.
- Opens a small popover for a short course correction.
- Shows `sending ...` while saving.
- Shows a green `👍` after the nudge is stored.
- Stores recent nudges locally in browser extension storage.

## What it does not do yet

- It does not control model internals.
- It does not guarantee mid-generation steering inside any third-party chat service.
- It does not send data to a cloud backend.

## Install for local testing

1. Open `chrome://extensions` or `brave://extensions`.
2. Enable Developer mode.
3. Click **Load unpacked**.
4. Select this folder.
5. Open or refresh ChatGPT.
6. Look under the chat box for `↩ Nudge`.

## Privacy

Nudge stores nudge text locally in your browser extension storage. It has no cloud backend in this version.

See `PRIVACY.md`.

## License

MIT. See `LICENSE`.
