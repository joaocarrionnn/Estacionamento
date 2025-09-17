const mysql = require('mysql2');
const dotenv = require('dotenv');

dotenv.config();

// Configuração da conexão com o banco de dados
const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'controle_estacionamento'
};

// Cria pool de conexões para melhor performance
const pool = mysql.createPool(dbConfig);
const promisePool = pool.promise();

// Testa a conexão
promisePool.getConnection()
    .then(connection => {
        console.log('Conectado ao banco de dados MySQL');
        connection.release();
    })
    .catch(err => {
        console.error('Erro ao conectar ao banco de dados:', err.message);
        console.log('Verifique suas credenciais no arquivo .env');
    });

const Veiculo = {
    buscarPorPlaca: async (placa) => {
        try {
            const [rows] = await promisePool.execute(
                'SELECT * FROM veiculos WHERE placa = ?', 
                [placa]
            );
            return rows[0] || null;
        } catch (err) {
            console.error('Erro ao buscar veículo:', err);
            throw err;
        }
    },

    listarTodos: async () => {
        try {
            const [rows] = await promisePool.execute(
                'SELECT * FROM veiculos ORDER BY entrada DESC'
            );
            return rows;
        } catch (err) {
            console.error('Erro ao listar veículos:', err);
            throw err;
        }
    },

    registrarEntrada: async (placa) => {
        try {
            const [result] = await promisePool.execute(
                'UPDATE veiculos SET entrada = NOW(), saida = NULL WHERE placa = ?',
                [placa]
            );
            return result;
        } catch (err) {
            console.error('Erro ao registrar entrada:', err);
            throw err;
        }
    },

    registrarSaida: async (placa) => {
        try {
            const [result] = await promisePool.execute(
                'UPDATE veiculos SET saida = NOW() WHERE placa = ?',
                [placa]
            );
            return result;
        } catch (err) {
            console.error('Erro ao registrar saída:', err);
            throw err;
        }
    },

    cadastrar: async (dados) => {
        try {
            const [result] = await promisePool.execute(
                'INSERT INTO veiculos (placa, modelo, cor, entrada) VALUES (?, ?, ?, NOW())',
                [dados.placa, dados.modelo, dados.cor]
            );
            return result;
        } catch (err) {
            console.error('Erro ao cadastrar veículo:', err);
            throw err;
        }
    },

    // VERIFICAR BLOQUEIO
    verificarBloqueio: async (placa) => {
        try {
            const [rows] = await promisePool.execute(
                'SELECT * FROM veiculos_bloqueados WHERE placa = ?', 
                [placa]
            );
            return rows[0] || null;
        } catch (err) {
            console.error('Erro ao verificar bloqueio:', err);
            throw err;
        }
    },

    // BLOQUEAR VEÍCULO
    bloquearVeiculo: async (placa, motivo) => {
        try {
            const [result] = await promisePool.execute(
                'INSERT INTO veiculos_bloqueados (placa, motivo) VALUES (?, ?)',
                [placa, motivo]
            );
            return result;
        } catch (err) {
            console.error('Erro ao bloquear veículo:', err);
            throw err;
        }
    },

    // DESBLOQUEAR VEÍCULO
    desbloquearVeiculo: async (placa) => {
        try {
            const [result] = await promisePool.execute(
                'DELETE FROM veiculos_bloqueados WHERE placa = ?',
                [placa]
            );
            return result;
        } catch (err) {
            console.error('Erro ao desbloquear veículo:', err);
            throw err;
        }
    },

    // LISTAR VEÍCULOS BLOQUEADOS
    listarBloqueados: async () => {
        try {
            const [rows] = await promisePool.execute(
                'SELECT vb.*, v.modelo, v.cor FROM veiculos_bloqueados vb JOIN veiculos v ON vb.placa = v.placa'
            );
            return rows;
        } catch (err) {
            console.error('Erro ao listar veículos bloqueados:', err);
            throw err;
        }
    }
};

module.exports = Veiculo;