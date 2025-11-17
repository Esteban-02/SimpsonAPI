const axios = require('axios');
const SimpsonModel = require('../models/modelsSimpson');

class SimpsonController {

    constructor() {
        this.simpsonModel = new SimpsonModel();
        this.baseURL = 'https://thesimpsonsapi.com/api';
        console.log("Controlador Simpson inicializando");
    }

    /**
     * Metodo de prueba
     */
    async testConnection(req, res) {
        try {
            const result = await this.simpsonModel.testConnection();
            res.json({
                message: 'Controlador y modelo funcionando correctamente'
            });
        } catch (error) {
            res.status(500).json({
                message: 'Estas conectado con el modelo',
                details: error.message
            });
        }
    }

    /**
     * Obtener y guardar pesonajes especificos
     */
    async fetchAndSaveCharacters(req, res) {

        console.log('Obteniendo los personajes de la API');

        try {
            const characterIds = [1, 2, 3, 4, 5];        //Se obtienen los personajes de Homer, Marge, Bart, Lisa, Maggie
            let saveCharacter = 0;
            let savePhrases = 0;

            for (const charactesId of characterIds) {
                try {
                    console.log('Obteniendo los datos de los personajes');
                    const response = await axios.get(`${this.baseURL}/characters/${charactesId}`);
                    const characterData = response.data;


                    //Guardar en la base de datos
                    const character = await this.simpsonModel.saveCharacter({
                        character_id: characterData.id,
                        name: characterData.name,
                        age: characterData.age,
                        birthdate: characterData.birthdate,
                        description: characterData.description,
                        gender: characterData.gender,
                        occupation: characterData.occupation,
                        portrait_url: `https://thesimpsonsapi.com${characterData.portrait_path}`,
                        status: characterData.status
                    });

                    if (character) {
                        saveCharacter++;
                        console.log(`Personaje ${characterData.name} guardado`);
                    }

                    if (characterData.phrases && character.phrases.lenght > 0) {
                        const phrases = await this.simpsonModel.savePhrases(
                            characterData.character_id,
                            characterData.phrases
                        );
                    }

                    savePhrases += phrases.length;
                    console.log(`Las frases gaurdadas para el personaje ${characterData.name} son: ${phrases.lenght}`);

                } catch (error) {
                    console.log(`Error al buscar el personaje con ID ${character_id}: ${error.message}`);
                }
            }
            console.log('Resultados de la busqueda');
            console.log(`Personajes guardados: ${saveCharacter}`);
            console.log(`Frases guardadas: ${savePhrases}`);

            res.json({
                message: 'Datos obtenidos de la API',
                charactersSaved: saveCharacter,
                phrasesSaved: savePhrases,
                characterProcess: character.lenght
            });

        } catch (error) {
            console.log(`Error al buscar los personajes ${error.message}`);
            res.status(500).json({
                error: 'Error al obtener los personajes',
                details: error.message
            });
        }
    }

    /**
     * Obtener todos los personajes de nuestra BD
     * @param {*} req 
     * @param {*} res 
     */
    async getCharacters(req, res) {
        try {
            const characters = await this.simpsonModel.getAllCharacters();

            console.log('👥 Personajes en nuestra base de datos:');
            characters.forEach((char, index) => {
                console.log(`   ${index + 1}. ${char.name} (${char.gender}) - ${char.occupation}`);
            });

            res.json({
                count: characters.length,
                characters: characters
            });
        } catch (error) {
            res.status(500).json({
                error: 'Error obteniendo personajes',
                details: error.message
            });
        }
    }

    /**
     * Obtener frases de la base de datos 
     */
    async getPhrases(req, res) {
        try {
            const phrases = await this.simpsonModel.getAllPhrases();
            console.log(`Las en la base de datos son:`);

            
            

            phrases.forEach((phrase, index) => {
                console.log(`${index + 1}. ${phrase.character_name}: "${phrase.phrase}"`);
            });

            res.json({
                count: phrases.length,
                phrases: phrases
            })

        } catch (error) {
            res.json({
                error: 'Error al buscar en la base de datos',
                details: error.message
            });
        }
    }

    /**
     * Obtener un personaje específico con sus frases
     */

    async getCharacterById(req, res) {
        try {
            console.log('Buscar personaje con sus frases: ');

            const { id } = req.params;
            const characterData = await this.simpsonModel.getCharacterWithPhrases(parseInt(id));

            if (!characterData) {
                return res.status(400).json({ error: 'Personaje No encontrado con el ID ' + id });
            }

            res.json(characterData);

        } catch (error) {
            res.status(500).json({
                error: 'Error al obtener el personaje',
                details: error.message
            })
        }
    }
}

module.exports = SimpsonController;

