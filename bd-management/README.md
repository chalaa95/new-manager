# Boosto BD Management

## Quick Start — Just Double-Click!

### Windows
Double-click **`start.bat`**

### Mac
1. Open Terminal in this folder
2. Run: `chmod +x start.sh`
3. Double-click **`start.sh`** or run `./start.sh`

### Linux
1. Open Terminal in this folder
2. Run: `chmod +x start.sh`
3. Run: `./start.sh`

---

## Manual Start (if scripts don't work)

```bash
npm install
npm start
```

The app opens at **http://localhost:3000**

---

## Requirements
- [Node.js](https://nodejs.org/) (v16 or higher)

---

## Default Login
Any email + password works (mock login for now).

---

## Project Structure
```
src/
  themes/          # Color themes (default + dark)
  context/         # Auth + Data state
  utils/           # Database + constants
  components/      # Reusable UI components
  pages/           # 8 pages (Dashboard, Sales, Products, etc.)
```
