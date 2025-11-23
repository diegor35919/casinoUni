const dotenv = require('dotenv');
dotenv.config(); // 1. Configuración (Siempre primero)

const express = require('express');
const cookieParser = require('cookie-parser');
const path = require('path');
const { connectDB } = require('./utils/db.utils.js');

// Importamos las rutas (pero NO las usamos todavía)
const apiRoutes = require('./routes/index.js');

const app = express(); // 2. Creamos la App
app.use(express.json()); 
app.use(cookieParser());

app.use((req, res, next) => {
    // Solo espiamos si intentan registrarse
    if (req.path.includes('register')) {
        console.log("------------------------------------------------");
        console.log("🕵️ CÁMARA DETECTÓ PETICIÓN DE REGISTRO");
        console.log("1. Content-Type recibido:", req.headers['content-type']);
        console.log("2. Body antes de procesar:", req.body); // Seguramente undefined aquí
        console.log("------------------------------------------------");
    }
    next();
});

const PORT = process.env.PORT || 3000;

const startServer = async () => {
    try {
        console.log("--> CONECTANDO BASE DE DATOS...");
        await connectDB();

        // 3. AHORA SÍ cargamos las rutas (Ya pasó por el traductor)
        app.use('/api', apiRoutes);
        
        // 4. Cargamos el Frontend
        app.use(express.static(path.join(__dirname, '../frontend')));

        app.get(/.*/, (req, res) => {
            res.sendFile(path.join(__dirname, '../frontend/index.html'));
        });

        app.listen(PORT, () => {
            console.log(`Servidor escuchando en puerto ${PORT}`);
        });

    } catch (error) {
        console.log('Error fatal:', error.message);
    }
}

startServer();