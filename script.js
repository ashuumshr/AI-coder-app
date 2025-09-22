// AI Code Generator App
class AICodeGenerator {
    constructor() {
        this.initializeElements();
        this.bindEvents();
        this.initializeTheme();
        this.initializePrism();
    }

    initializeElements() {
        // Input elements
        this.promptInput = document.getElementById('promptInput');
        this.languageSelect = document.getElementById('languageSelect');
        this.generateBtn = document.getElementById('generateBtn');
        
        // Output elements
        this.codeOutput = document.getElementById('codeOutput');
        this.copyBtn = document.getElementById('copyBtn');
        this.runBtn = document.getElementById('runBtn');
        
        // UI elements
        this.themeToggle = document.getElementById('themeToggle');
        this.exportBtn = document.getElementById('exportBtn');
        this.loadingOverlay = document.getElementById('loadingOverlay');
        this.toastContainer = document.getElementById('toastContainer');
        
        // State
        this.currentCode = '';
        this.isGenerating = false;
    }

    bindEvents() {
        // Generate button
        this.generateBtn.addEventListener('click', () => this.generateCode());
        
        // Enter key in textarea
        this.promptInput.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'Enter') {
                this.generateCode();
            }
        });
        
        // Copy button
        this.copyBtn.addEventListener('click', () => this.copyCode());
        
        // Run button
        this.runBtn.addEventListener('click', () => this.runCode());
        
        // Theme toggle
        this.themeToggle.addEventListener('click', () => this.toggleTheme());
        
        // Export button
        this.exportBtn.addEventListener('click', () => this.exportCode());
        
        // Auto-resize textarea
        this.promptInput.addEventListener('input', () => {
            this.promptInput.style.height = 'auto';
            this.promptInput.style.height = this.promptInput.scrollHeight + 'px';
        });
    }

    initializeTheme() {
        const savedTheme = localStorage.getItem('theme') || 'light';
        document.documentElement.setAttribute('data-theme', savedTheme);
        this.updateThemeIcon(savedTheme);
    }

    initializePrism() {
        // Initialize Prism for syntax highlighting
        if (typeof Prism !== 'undefined') {
            Prism.highlightAll();
        }
    }

    async generateCode() {
        const prompt = this.promptInput.value.trim();
        const language = this.languageSelect.value;
        
        if (!prompt) {
            this.showToast('error', 'Please enter a prompt', 'Enter a description of what you want to build');
            return;
        }

        if (this.isGenerating) {
            return;
        }

        this.isGenerating = true;
        this.showLoading(true);
        this.generateBtn.disabled = true;
        this.generateBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Generating...';

        try {
            
            const code = await this.callAIAPI(prompt, language);
            this.displayCode(code, language);
            this.showToast('success', 'Code Generated!', 'Your code has been generated successfully');
        } catch (error) {
            console.error('Error generating code:', error);
            this.showToast('error', 'Generation Failed', 'Failed to generate code. Please try again.');
        } finally {
            this.isGenerating = false;
            this.showLoading(false);
            this.generateBtn.disabled = false;
            this.generateBtn.innerHTML = '<i class="fas fa-magic"></i> Generate Code';
        }
    }



    async callAIAPI(prompt, language) {
        const YOUR_OPENAI_API_KEY=""; //enter your secret api key here 
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${YOUR_OPENAI_API_KEY}`
            },
            body: JSON.stringify({
                model: 'gpt-4.1',
                messages: [
                    {
                        role: 'system',
                        content: `You are a helpful coding assistant. Generate clean, well-commented code in ${language} based on the user's request.`
                    },
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                max_tokens: 800,
                temperature: 0.7
            })
        });
        
        const data = await response.json();
        return data.choices[0].message.content;
    }

    
    displayCode(code, language) {
        this.currentCode = code;
        
        const codeBlock = document.createElement('div');
        codeBlock.className = 'code-block';
        codeBlock.innerHTML = `
            <pre><code class="language-${language}">${this.escapeHtml(code)}</code></pre>
        `;
        
        this.codeOutput.innerHTML = '';
        this.codeOutput.appendChild(codeBlock);
        
        // Highlight syntax
        if (typeof Prism !== 'undefined') {
            Prism.highlightAll();
        }
        
        // Enable buttons
        this.copyBtn.disabled = false;
        this.runBtn.disabled = false;
        
        // Add fade-in animation
        codeBlock.classList.add('fade-in');
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    async copyCode() {
        try {
            await navigator.clipboard.writeText(this.currentCode);
            this.showToast('success', 'Copied!', 'Code copied to clipboard');
        } catch (err) {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = this.currentCode;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            this.showToast('success', 'Copied!', 'Code copied to clipboard');
        }
    }

    runCode() {
        // Create a new window/tab with the code
        const newWindow = window.open('', '_blank');
        const language = this.languageSelect.value;
        
        if (language === 'html') {
            newWindow.document.write(this.currentCode);
        } else {
            newWindow.document.write(`
                <!DOCTYPE html>
                <html>
                <head>
                    <title>Code Output</title>
                    <style>
                        body { font-family: monospace; padding: 20px; background: #1e1e1e; color: #d4d4d4; }
                        pre { background: #2d2d2d; padding: 20px; border-radius: 8px; overflow-x: auto; }
                    </style>
                </head>
                <body>
                    <h2>Code Output</h2>
                    <pre><code>${this.escapeHtml(this.currentCode)}</code></pre>
                </body>
                </html>
            `);
        }
        
        newWindow.document.close();
        this.showToast('success', 'Code Running', 'Code opened in new window');
    }

    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        this.updateThemeIcon(newTheme);
        
        this.showToast('success', 'Theme Changed', `Switched to ${newTheme} theme`);
    }

    updateThemeIcon(theme) {
        const icon = this.themeToggle.querySelector('i');
        icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    }

    exportCode() {
        if (!this.currentCode) {
            this.showToast('warning', 'No Code', 'Generate some code first');
            return;
        }

        const language = this.languageSelect.value;
        const extension = this.getFileExtension(language);
        const filename = `generated-code.${extension}`;
        
        const blob = new Blob([this.currentCode], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showToast('success', 'Exported!', `Code saved as ${filename}`);
    }

    getFileExtension(language) {
        const extensions = {
            javascript: 'js',
            python: 'py',
            html: 'html',
            css: 'css',
            react: 'jsx',
            vue: 'vue',
            node: 'js',
            sql: 'sql'
        };
        return extensions[language] || 'txt';
    }

    showLoading(show) {
        if (show) {
            this.loadingOverlay.classList.add('show');
        } else {
            this.loadingOverlay.classList.remove('show');
        }
    }

    showToast(type, title, message) {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const iconMap = {
            success: 'fas fa-check-circle',
            error: 'fas fa-exclamation-circle',
            warning: 'fas fa-exclamation-triangle'
        };
        
        toast.innerHTML = `
            <i class="${iconMap[type]}"></i>
            <div class="toast-content">
                <div class="toast-title">${title}</div>
                <div class="toast-message">${message}</div>
            </div>
        `;
        
        this.toastContainer.appendChild(toast);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 5000);
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new AICodeGenerator();
});

// Add some example prompts for better UX
document.addEventListener('DOMContentLoaded', () => {
    const examplePrompts = [
        "Create a React component for a todo list with add, edit, and delete functionality",
        "Build a Python class for managing a library with books and users",
        "Write HTML and CSS for a modern contact form with validation",
        "Create a Node.js Express server with authentication middleware",
        "Design a SQL database schema for an e-commerce website",
        "Build a JavaScript function to validate email addresses",
        "Create a CSS grid layout for a responsive photo gallery",
        "Write a Python script to process CSV files and generate reports"
    ];
    
    const promptInput = document.getElementById('promptInput');
    let currentExampleIndex = 0;
    
    // Add placeholder rotation
    setInterval(() => {
        if (!promptInput.value) {
            promptInput.placeholder = examplePrompts[currentExampleIndex];
            currentExampleIndex = (currentExampleIndex + 1) % examplePrompts.length;
        }
    }, 3000);
});
