# 🚀 Pelle Pelottoman Verstas

> *"Much code, very wow!"* - A goofy platform to collect and rate vibe-coded hackathon submissions

![Retro](https://img.shields.io/badge/style-RETRO-ff00ff?style=for-the-badge)
![Node.js](https://img.shields.io/badge/Node.js-18+-green?style=for-the-badge&logo=node.js)
![Docker](https://img.shields.io/badge/Docker-Ready-blue?style=for-the-badge&logo=docker)

## ✨ Features

- 🎨 **Retro CRT-style UI** with scanlines, neon colors, and glitch effects
- ⭐ **Star rating system** with confetti and meme explosions for 5-star ratings!
- 📄 **HTML file uploads** - Submit your entire vibe-coded projects
- 🔍 **Search & Sort** - Find projects by title, author, or description
- 💾 **Persistent storage** - Server-side JSON database
- 🐳 **Docker ready** - One-command deployment

## 🏃 Quick Start

### Local Development

```bash
# Install dependencies
npm install

# Start the server (with hot reload)
npm run dev

# Or production mode
npm start
```

Open http://localhost:3000 in your browser.

### Docker

```bash
# Build and run
docker-compose up -d

# View logs
docker-compose logs -f

# Stop
docker-compose down
```

## 📁 Project Structure

```
pelle-pelottoman-verstas/
├── server/
│   └── index.js        # Express.js backend
├── public/
│   └── index.html      # Retro frontend (inline CSS/JS)
├── projects/           # Uploaded HTML files
├── data/
│   └── projects.json   # Project database
├── Dockerfile
├── docker-compose.yml
└── package.json
```

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/projects` | Get all projects |
| GET | `/api/projects/:id` | Get single project |
| POST | `/api/projects` | Create new project |
| PUT | `/api/projects/:id` | Update project (rating, etc.) |
| DELETE | `/api/projects/:id` | Delete project |
| POST | `/api/projects/:id/html` | Upload HTML file |
| GET | `/api/projects/:id/html` | Get HTML file |
| GET | `/health` | Health check |

## ☁️ Azure Deployment

See the detailed Azure Container Apps deployment guide below.

### Suggested Azure Resource Name
**`pelle-pelottoman-verstas`** or **`vibecoder-showcase`**

### Quick Azure CLI Deployment

```bash
# Login to Azure
az login

# Create resource group
az group create --name rg-pelle-pelottoman --location northeurope

# Create Container Registry
az acr create --resource-group rg-pelle-pelottoman \
  --name pellepelottomanacr --sku Basic

# Build and push image
az acr build --registry pellepelottomanacr \
  --image pelle-pelottoman-verstas:latest .

# Create Container Apps environment
az containerapp env create \
  --name pelle-env \
  --resource-group rg-pelle-pelottoman \
  --location northeurope

# Deploy Container App
az containerapp create \
  --name pelle-pelottoman-verstas \
  --resource-group rg-pelle-pelottoman \
  --environment pelle-env \
  --image pellepelottomanacr.azurecr.io/pelle-pelottoman-verstas:latest \
  --target-port 3000 \
  --ingress external \
  --registry-server pellepelottomanacr.azurecr.io \
  --min-replicas 0 \
  --max-replicas 3
```

## 🎮 30-Second Demo Script

1. **Open**: "Welcome to Pelle Pelottoman Verstas - the most EPIC place to showcase hackathon submissions!"
2. **Hover**: "Check out these RADICAL hover effects with spinning neon borders!"
3. **Rate**: "Let me give this 5 stars..." *(click 5th star - MEME EXPLOSION!)*
4. **View**: "Click VIEW to see project details!"
5. **Add**: "Submit new vibe-coded creations with optional HTML uploads!"
6. **Search**: "Search by author, title, or category!"

## 🛠️ Tech Stack

- **Backend**: Node.js + Express.js
- **Frontend**: Vanilla HTML/CSS/JS with retro styling
- **Storage**: JSON file-based (easily replaceable with database)
- **Icons**: Remix Icons
- **Fonts**: VT323, Press Start 2P, Comic Neue

## 📝 License

MIT - Go wild, have fun! 🎉

---

*Built with ☕ and vibes for hackathon shenanigans*
