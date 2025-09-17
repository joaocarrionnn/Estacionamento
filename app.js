const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const dotenv = require('dotenv');
const veiculoController = require('./controllers/veiculoController');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Configurações
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());


// Rotas
app.get('/', veiculoController.index);
app.get('/cadastro-manual', veiculoController.cadastroManual);
app.get('/cadastro', veiculoController.cadastroManual); // ROTA ALTERNATIVA
app.get('/veiculos', veiculoController.listarVeiculos);
app.post('/entrada', veiculoController.registrarEntrada);
app.post('/saida', veiculoController.registrarSaida);
app.post('/cadastrar', veiculoController.cadastrarVeiculo);
app.get('/buscar', veiculoController.buscarVeiculo);
// Novas rotas para bloqueio
app.post('/bloquear', veiculoController.bloquearVeiculo);
app.post('/desbloquear', veiculoController.desbloquearVeiculo);
app.get('/bloqueados', veiculoController.listarBloqueados);

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});