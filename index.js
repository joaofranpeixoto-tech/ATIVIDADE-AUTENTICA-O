const express = require('express');
const app = express();

// Middleware para ler JSON
app.use(express.json());

// Configurações
const PORT = 3000;
const VALID_USERNAME = 'admin';
const VALID_PASSWORD = 'senha123';
const SIMPLE_TOKEN = 'seu-token-simples';

// ==================== ROTA DE LOGIN ====================
app.post('/login', (req, res) => {
    try {
        const { user, pass } = req.body;
        
        if (!user || !pass) {
            return res.status(400).json({ 
                message: 'Usuário e senha são obrigatórios' 
            });
        }
        
        console.log(`🔐 Tentativa de login: ${user}`);
        
        if (user === VALID_USERNAME && pass === VALID_PASSWORD) {
            console.log('✅ Login bem-sucedido!');
            return res.status(200).json({ 
                message: 'Login bem-sucedido!', 
                token: SIMPLE_TOKEN,
                user: user
            });
        } else {
            console.log('❌ Credenciais inválidas');
            return res.status(401).json({ 
                message: 'Usuário ou senha incorretos' 
            });
        }
    } catch (error) {
        console.error('Erro no login:', error);
        return res.status(500).json({ 
            message: 'Erro interno do servidor' 
        });
    }
});

// ==================== MIDDLEWARE DE AUTENTICAÇÃO ====================
const authenticateToken = (req, res, next) => {
    try {
        const authHeader = req.headers['authorization'];
        
        console.log(`🔑 Token recebido: ${authHeader}`);
        console.log(`🔑 Token esperado: ${SIMPLE_TOKEN}`);
        
        if (!authHeader) {
            console.log('❌ Token não fornecido');
            return res.status(403).json({ 
                message: 'Acesso proibido. Token não fornecido.' 
            });
        }
        
        if (authHeader !== SIMPLE_TOKEN) {
            console.log('❌ Token inválido');
            return res.status(403).json({ 
                message: 'Acesso proibido. Token inválido.' 
            });
        }
        
        console.log('✅ Token válido!');
        next();
    } catch (error) {
        console.error('Erro na autenticação:', error);
        return res.status(500).json({ 
            message: 'Erro na autenticação' 
        });
    }
};

// ==================== ROTA PROTEGIDA DE TAREFAS ====================
app.get('/tasks', authenticateToken, (req, res) => {
    try {
        const tasks = [
            { id: 1, title: 'Estudar Node.js', completed: true },
            { id: 2, title: 'Implementar autenticação', completed: true },
            { id: 3, title: 'Testar API com Postman', completed: false },
            { id: 4, title: 'Documentar o projeto', completed: false },
            { id: 5, title: 'Subir no GitHub', completed: false }
        ];
        
        console.log('📋 Lista de tarefas enviada');
        return res.status(200).json({ 
            message: 'Lista de tarefas obtida com sucesso',
            total: tasks.length,
            tasks: tasks 
        });
    } catch (error) {
        console.error('Erro ao obter tarefas:', error);
        return res.status(500).json({ 
            message: 'Erro ao obter tarefas' 
        });
    }
});

// ==================== ROTA DE BOAS-VINDAS ====================
app.get('/', (req, res) => {
    res.json({ 
        message: 'Bem-vindo à API de Autenticação!',
        version: '1.0.0',
        endpoints: {
            login: 'POST /login',
            tasks: 'GET /tasks (requer autenticação)',
            addTask: 'POST /tasks (requer autenticação)'
        },
        credentials: {
            user: 'admin',
            password: 'senha123'
        }
    });
});

// ==================== INICIAR SERVIDOR ====================
app.listen(PORT, () => {
    console.log(`\n========================================`);
    console.log(`✅ Servidor rodando na porta ${PORT}`);
    console.log(`📡 URL: http://localhost:${PORT}`);
    console.log(`🔐 Credenciais: usuário="admin", senha="senha123"`);
    console.log(`🔑 Token: "${SIMPLE_TOKEN}"`);
    console.log(`========================================\n`);
});