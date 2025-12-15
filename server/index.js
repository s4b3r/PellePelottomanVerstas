const express = require('express');
const path = require('path');
const fs = require('fs').promises;
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve static files from public folder
app.use(express.static(path.join(__dirname, '../public')));

// Serve project HTML files
app.use('/projects', express.static(path.join(__dirname, '../projects')));

// Data file path
const DATA_FILE = path.join(__dirname, '../data/projects.json');
const PROJECTS_DIR = path.join(__dirname, '../projects');

// Ensure data directory exists
async function ensureDirectories() {
    const dataDir = path.join(__dirname, '../data');
    try {
        await fs.mkdir(dataDir, { recursive: true });
        await fs.mkdir(PROJECTS_DIR, { recursive: true });
    } catch (err) {
        // Directories exist
    }
}

// Load projects from JSON file
async function loadProjects() {
    try {
        const data = await fs.readFile(DATA_FILE, 'utf-8');
        return JSON.parse(data);
    } catch (err) {
        // Return sample data if file doesn't exist
        return getSampleData();
    }
}

// Save projects to JSON file
async function saveProjects(projects) {
    await ensureDirectories();
    await fs.writeFile(DATA_FILE, JSON.stringify(projects, null, 2));
}

// Sample data
function getSampleData() {
    return [
        {
            id: "sample-1",
            title: "AI Art Generator 🎨",
            author: "Sarah Chen",
            url: "https://github.com/CompVis/stable-diffusion",
            image: "https://picsum.photos/seed/aiart/400/300",
            description: "Generate stunning artwork using machine learning. Much art, very neural, wow!",
            category: "AI/ML",
            rating: 4,
            createdAt: Date.now() - 86400000 * 2,
            hasHtmlFile: false
        },
        {
            id: "sample-2",
            title: "Weather Dashboard 🌤️",
            author: "Mike Johnson",
            url: "https://github.com/topics/weather-dashboard",
            image: "https://picsum.photos/seed/weather/400/300",
            description: "Beautiful weather visualization with animated charts. Is it gonna rain? Who knows!",
            category: "Data Viz",
            rating: 5,
            createdAt: Date.now() - 86400000,
            hasHtmlFile: false
        },
        {
            id: "sample-3",
            title: "Retro Snake Game 🐍",
            author: "Emma Wilson",
            url: "https://github.com/topics/snake-game",
            image: "https://picsum.photos/seed/snake/400/300",
            description: "Classic snake game with neon graphics. Nokia called, they want their game back!",
            category: "Game",
            rating: 3,
            createdAt: Date.now() - 86400000 * 3,
            hasHtmlFile: false
        },
        {
            id: "sample-4",
            title: "Markdown Editor Pro 📝",
            author: "David Lee",
            url: "https://github.com/topics/markdown-editor",
            image: "https://picsum.photos/seed/markdown/400/300",
            description: "Real-time markdown preview with syntax highlighting. For when Notepad won't cut it!",
            category: "Tool",
            rating: 4,
            createdAt: Date.now() - 86400000 * 4,
            hasHtmlFile: false
        },
        {
            id: "sample-5",
            title: "Task Flow Manager 📋",
            author: "Lisa Park",
            url: "https://github.com/topics/task-manager",
            image: "https://picsum.photos/seed/tasks/400/300",
            description: "Kanban-style task management. Because sticky notes are so 2010!",
            category: "Web App",
            rating: 0,
            createdAt: Date.now(),
            hasHtmlFile: false
        },
        {
            id: "sample-6",
            title: "Color Palette AI 🎨",
            author: "James Brown",
            url: "https://github.com/topics/color-palette",
            image: "https://picsum.photos/seed/colors/400/300",
            description: "AI-powered color palette generator. No more arguing about hex codes!",
            category: "Tool",
            rating: 5,
            createdAt: Date.now() - 86400000 * 5,
            hasHtmlFile: false
        }
    ];
}

// ============ API ROUTES ============

// GET all projects
app.get('/api/projects', async (req, res) => {
    try {
        const projects = await loadProjects();
        res.json(projects);
    } catch (err) {
        console.error('Error loading projects:', err);
        res.status(500).json({ error: 'Failed to load projects' });
    }
});

// GET single project
app.get('/api/projects/:id', async (req, res) => {
    try {
        const projects = await loadProjects();
        const project = projects.find(p => p.id === req.params.id);
        if (!project) {
            return res.status(404).json({ error: 'Project not found' });
        }
        res.json(project);
    } catch (err) {
        console.error('Error loading project:', err);
        res.status(500).json({ error: 'Failed to load project' });
    }
});

// POST create new project
app.post('/api/projects', async (req, res) => {
    try {
        const projects = await loadProjects();
        const newProject = {
            id: uuidv4(),
            title: req.body.title,
            author: req.body.author,
            url: req.body.url || null,
            image: req.body.image || null,
            description: req.body.description || '',
            category: req.body.category || 'Other',
            rating: 0,
            createdAt: Date.now(),
            hasHtmlFile: false
        };
        
        projects.unshift(newProject);
        await saveProjects(projects);
        res.status(201).json(newProject);
    } catch (err) {
        console.error('Error creating project:', err);
        res.status(500).json({ error: 'Failed to create project' });
    }
});

// PUT update project (for rating updates)
app.put('/api/projects/:id', async (req, res) => {
    try {
        const projects = await loadProjects();
        const index = projects.findIndex(p => p.id === req.params.id);
        if (index === -1) {
            return res.status(404).json({ error: 'Project not found' });
        }
        
        // Update allowed fields
        if (req.body.rating !== undefined) {
            projects[index].rating = req.body.rating;
        }
        if (req.body.title !== undefined) {
            projects[index].title = req.body.title;
        }
        if (req.body.description !== undefined) {
            projects[index].description = req.body.description;
        }
        if (req.body.url !== undefined) {
            projects[index].url = req.body.url;
        }
        if (req.body.image !== undefined) {
            projects[index].image = req.body.image;
        }
        if (req.body.category !== undefined) {
            projects[index].category = req.body.category;
        }
        
        await saveProjects(projects);
        res.json(projects[index]);
    } catch (err) {
        console.error('Error updating project:', err);
        res.status(500).json({ error: 'Failed to update project' });
    }
});

// DELETE project
app.delete('/api/projects/:id', async (req, res) => {
    try {
        let projects = await loadProjects();
        const project = projects.find(p => p.id === req.params.id);
        if (!project) {
            return res.status(404).json({ error: 'Project not found' });
        }
        
        // Delete associated HTML file if exists
        if (project.hasHtmlFile) {
            const htmlPath = path.join(PROJECTS_DIR, `${project.id}.html`);
            try {
                await fs.unlink(htmlPath);
            } catch (err) {
                // File might not exist
            }
        }
        
        projects = projects.filter(p => p.id !== req.params.id);
        await saveProjects(projects);
        res.json({ success: true });
    } catch (err) {
        console.error('Error deleting project:', err);
        res.status(500).json({ error: 'Failed to delete project' });
    }
});

// POST upload HTML file for a project
app.post('/api/projects/:id/html', async (req, res) => {
    try {
        const projects = await loadProjects();
        const index = projects.findIndex(p => p.id === req.params.id);
        if (index === -1) {
            return res.status(404).json({ error: 'Project not found' });
        }
        
        const htmlContent = req.body.html;
        if (!htmlContent) {
            return res.status(400).json({ error: 'HTML content required' });
        }
        
        // Save HTML file
        await ensureDirectories();
        const htmlPath = path.join(PROJECTS_DIR, `${req.params.id}.html`);
        await fs.writeFile(htmlPath, htmlContent);
        
        // Update project
        projects[index].hasHtmlFile = true;
        await saveProjects(projects);
        
        res.json({ success: true, path: `/projects/${req.params.id}.html` });
    } catch (err) {
        console.error('Error uploading HTML:', err);
        res.status(500).json({ error: 'Failed to upload HTML' });
    }
});

// GET project HTML file
app.get('/api/projects/:id/html', async (req, res) => {
    try {
        const htmlPath = path.join(PROJECTS_DIR, `${req.params.id}.html`);
        const content = await fs.readFile(htmlPath, 'utf-8');
        res.type('html').send(content);
    } catch (err) {
        res.status(404).json({ error: 'HTML file not found' });
    }
});

// Health check endpoint for Azure
app.get('/health', (req, res) => {
    res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Serve index.html for all other routes (SPA support)
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Initialize and start server
async function start() {
    await ensureDirectories();
    
    // Initialize with sample data if no data file exists
    try {
        await fs.access(DATA_FILE);
    } catch {
        await saveProjects(getSampleData());
        console.log('📦 Initialized with sample data');
    }
    
    app.listen(PORT, () => {
        console.log(`
╔══════════════════════════════════════════════════════════╗
║                                                          ║
║   🚀 PELLE PELOTTOMAN VERSTAS is running!                ║
║                                                          ║
║   Local:    http://localhost:${PORT}                        ║
║   Health:   http://localhost:${PORT}/health                 ║
║                                                          ║
║   Much server, very wow! 🐕                              ║
║                                                          ║
╚══════════════════════════════════════════════════════════╝
        `);
    });
}

start();
