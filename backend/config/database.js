const { Pool } = require('pg');

const pool = new Pool({
    user: process.env.DB_USER || 'admin',
    host: process.env.DB_HOST || 'admin',
    database: process.env.DB_NAME || 'simpsons_db',
    password: process.env.DB_PASSWORD || 'admin',
    port: process.env.DB_PORT || 5432,
});

//Verificacion de la conexion
pool.connect((err, client, release)=>{
    if (err) {
        console.log("Error en la conexion en la base de datos"+err.stack);
    }else{
        console.log("Base de datos conectada con exito a PostgreSQL");
        release();                                                                  //Reutiiza la conexion      
    }
});

module.exports = pool;