const db = require('../config/database');

class SimpsonModel {

    //Guardar personaje en la base de datos
    async saveCharacter(characterData) {       //Recibe todos los datos en el JSON de cada personaje en 'characterData'
        const {
            character_id,
            name,
            age,
            birthdate,
            description,
            gender,
            occupation,
            portrait_url,
            status
        } = characterData;                  //Es la desestructuracion del codigo, hace que cada una de las variables se creen automaticamente 
        //para poder seleccionar cada dato del objeto y guardarlo en cada una de las variables 

        const query =
            `INSERT INTO characters 
            (character_id, name, age, birthdate, description, gender, occupation, portrait_url, status) 
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
            ON CONFLICT (character_id) DO NOTHING 
            RETURN *`;

        try {
            const result = await db.query(query, [                          //await => espera a que la base de datos temrmine la ejecucion
                character_id, name, age, birthdate, description,            //db.query => hace la consulta con parametros seguros
                gender, occupation, portrait_url, status]);                 //Result => Guarda la respuesta de la base de datos

            return result.rows[0];
        } catch (error) {
            console.log("Error al guardar el personaje" + error);
            throw error;
        }
    }

    /**
     * Guardar las frases en la base de datos
     * @param {*} character: Personaje
     * @param {*} phrases: Palabras famosas del personaje
     * @returns 
     */
    async savePhrases(character, phrases) {
        const savePhrases = [];

        for (const phrase of phrases) {
            const query = `
            INSERT INTO phrases (character_id, phrase)
            VALUE ($1 $2)
            RETURNING *
            `;

            try {
                const result = await db.query(query, [character_id, phrase]);
                savePhrases.push(result.rows[0]);
            } catch (error) {
                console.log("Hubo un error en gaurdar las Frases en la base de datos" + error);
            }
        }

        return savePhrases;
    }

    /**
     * Retornar todos los personajes guardados en la base de datos
     */
    async getAllCharacters() {
        try {
            const result = await db.query(`SELECT * FROM characters`)
            return result.rows;
        } catch (error) {
            console.log(`Error al obtener los personajes ${error}`);
            throw error;
        }
    }

    /**
     * Obtiene las frases famosas del personaje
     * @param characterId Id del personaje en la base de datos
     */
    async getCharacterWithPhrases(characterId) {
        try {
            const characterQuery = await db.query('SELECT * FROM characters WHERE character_id = $1');
            const phraseQuery = await db.query(`SELECT * FROM phrases WHERE character_id = $1`);

            const [characterResult, phraseResult] = await Promise.all([
                db.query(characterQuery, [characterId]),
                db.query(phraseQuery, [characterId])
            ]);

            return {
                character: characterResult.rows[0],
                phrases: phraseResult.rows
            };
        } catch (error) {
            console.log("Ocurrio un error al obtener las frases");
            throw error;
        }
    }

    /**
     * Obtener todas las frases con información del personaje
     * @returns 
     */
    async getAllPhrases() {
        try {
            const result = await db.query(`SELECT p.*, c.name as character_name
                                            FROM phrases p 
                                            JOIN characters c ON p.character_id = c.character_id
                                            ORDER BY p.created_at DESC`);

            return result.rows;
        } catch (error) {
            console.log("Error al obtener todas las frases");
            throw error;
        }
    }

    /**
     * Metodo de prueba
     */

    async testConnection() {
        try {
            const result = await db.query(`SELECT COUNT(*) AS Count FROM characters`);
            return {
                succes: true,
                message: 'Modelo conectado Correctamente',
                charactersCount: result.rows[0]
            };
        } catch (error) {
            console.log('Error en la prueba de conexion');
            throw error;
        }
    }
}

module.exports = SimpsonModel;