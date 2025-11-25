# Excel Copilot Clone

A Microsoft Copilot-inspired Excel add-in with Claude AI integration and cloud storage connectivity.

## Features

- 🤖 **Claude AI Integration**: Powered by Anthropic's Claude Sonnet 4.5 for intelligent Excel assistance
- ☁️ **Cloud Storage**: Connect to OneDrive, Google Drive, and Dropbox
- 📊 **Excel Integration**: Analyze data, generate formulas, and create visualizations
- 🎨 **Copilot-like UI**: Familiar Microsoft Copilot design language
- 🔧 **Custom Functions**: Excel functions like COPILOT.ASK(), COPILOT.ANALYZE()

## Prerequisites

- Node.js 16 or higher
- Excel for Microsoft 365 or Excel on the web
- Anthropic API key

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   ```bash
   cp .env.example .env
   # Edit .env and add your ANTHROPIC_API_KEY
   ```

3. **Start the development server:**
   ```bash
   npm run dev-server
   ```

4. **Sideload the add-in in Excel:**
   ```bash
   npm start
   ```

## Important Disclaimers

⚠️ **This project is for personal use and experimentation only.**

- Microsoft Copilot is a trademark of Microsoft Corporation
- This project is not affiliated with Microsoft
- Inspired by Microsoft Copilot design but created independently
- AI powered by Anthropic Claude, not Microsoft's AI
