const express = require('express')     //Realizamos peticiones http, Facilita tareas como el manejo de rutas y solicitudes HTTP
const cors = require('cors')       //Peticion es cruzadas
require('dotenv').config();         // carga variables de entorno desde un archivo, o configuraciones fuera del codigo 


const app = express();
const PORT = process.env.PORT || 3000;


//Middleware
app.use(cors());                    //Permite que el navegador enviar peticiones al fontend o permite la comunicacion 
app.use(express.json());            //Convierte las peticiones POST/PUT a objetos JavaScript


//Importar controladores
const SimpsonsController = require('./controller/controllerSimpson');   
const simpsonsController = new SimpsonsController();

//conexion en la base de datos
const db = require('./config/database');


//ruta para probar la  base de datos
app.get('/test-db', async (req, res) => {
    try {
        const result = await db.query('SELECT NOW() as current_time');
        res.json({
            message: 'Conexion en la base de datos exitosa',
            time: result.rows[0].current_time
        })
    } catch (error) {
        console.log("Error en la conexion de la base de datos", error);
        res.status(500).json({
            error: "Error en la conexion de la base de datos",
            details: error.message
        });
    }
});

//rutas basicas
app.get('/', (req, res) => {
    res.json({
        message: 'API de los simpson esta funcionando correctamente!',
        endpoint: {
            testDb: '/test-db',
            healt: '/healt',
            simpsons: {
                fetchAll: '/api/simpsons/fetch',
                fetchPaginated: '/api/simpsons/fetch-paginated?limit=10&offset=0',
                characters: '/api/simpsons/characters', 
                quotes: '/api/simpsons/quotes'
            }
        }
    });
});

// ruta de salud
app.get('/health', (req, res) => {
    res.json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        service: 'Simpsons API'
    });

});

// Manejo de errores
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Algo salió mal!' });
});

// Agrega esta ruta ANTES del manejo de errores 404
app.get('/api/test-simpsons', (req, res) =>{
    res.json('La ruta funciona correctamente');
})



//Ruta caracteres 
app.get('/api/simpsons/test', (req, res) => simpsonsController.testConnection(req, res));
app.get('/api/simpsons/fetch', (req, res) => simpsonsController.fetchAndSaveCharacters(req, res));
app.get('/api/simpsons/characters', (req, res) => simpsonsController.getCharacters(req, res));
app.get('/api/simpsons/characters/:id', (req, res) => simpsonsController.getCharacterById(req, res));
app.get('/api/simpsons/phrases', (req, res) => simpsonsController.getPhrases(req, res));



// Ruta 404
app.use((req, res) => {
    res.status(404).json({ error: 'Ruta no encontrada' });
});


// Iniciar el servidor
app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
    console.log(`Healt check:  http://localhost:${PORT}/health`);
    console.log(`Test en la base de datos:  http://localhost:${PORT}/test-db`);
});
