const Veiculo = require('../models/veiculoModel');

const veiculoController = {
    index: (req, res) => {
        res.render('index', { 
            title: 'Controle de Estacionamento',
            error: req.query.error,
            success: req.query.success
        });
    },

    cadastroManual: (req, res) => {
        res.render('cadastro', { // Certifique-se que é 'cadastro' e não 'cadastro-manual'
            title: 'Cadastrar Veículo Manualmente'
        });
    },

    listarVeiculos: async (req, res) => {
        try {
            const veiculos = await Veiculo.listarTodos();
            
            // Garante que veiculos sempre será um array
            if (!veiculos || !Array.isArray(veiculos)) {
                veiculos = [];
            }
            
            res.render('veiculos', { 
                title: 'Veículos no Estacionamento', 
                veiculos: veiculos 
            });
        } catch (err) {
            console.error(err);
            res.status(500).render('veiculos', {
                title: 'Veículos no Estacionamento',
                veiculos: [],
                error: 'Erro ao buscar veículos. Verifique a conexão com o banco de dados.'
            });
        }
    },

    buscarVeiculo: async (req, res) => {
        const placa = req.query.placa;
        
        if (!placa) {
            return res.render('index', { 
                title: 'Controle de Estacionamento',
                error: 'Por favor, informe uma placa' 
            });
        }

        try {
            const veiculo = await Veiculo.buscarPorPlaca(placa);
            const bloqueio = await Veiculo.verificarBloqueio(placa);

            if (!veiculo) {
                return res.render('cadastro', {
                    title: 'Cadastrar Novo Veículo',
                    placa: placa,
                    message: 'Veículo não encontrado. Por favor, complete o cadastro.'
                });
            }

            res.render('index', {
                title: 'Controle de Estacionamento',
                veiculo: veiculo,
                bloqueio: bloqueio
            });
        } catch (err) {
            console.error(err);
            res.status(500).render('index', {
                title: 'Controle de Estacionamento',
                error: 'Erro ao buscar veículo. Verifique a conexão com o banco de dados.'
            });
        }
    },

    registrarEntrada: async (req, res) => {
        const placa = req.body.placa;
        
        try {
            // Verifica se o veículo está bloqueado
            const bloqueio = await Veiculo.verificarBloqueio(placa);
            if (bloqueio) {
                const veiculo = await Veiculo.buscarPorPlaca(placa);
                return res.render('index', {
                    title: 'Controle de Estacionamento',
                    error: `Veículo BLOQUEADO. Motivo: ${bloqueio.motivo}`,
                    veiculo: veiculo,
                    bloqueio: bloqueio
                });
            }
            
            await Veiculo.registrarEntrada(placa);
            res.redirect('/');
        } catch (err) {
            console.error(err);
            res.status(500).render('index', {
                title: 'Controle de Estacionamento',
                error: 'Erro ao registrar entrada. Verifique a conexão com o banco de dados.'
            });
        }
    },

    registrarSaida: async (req, res) => {
        const placa = req.body.placa;
        
        try {
            await Veiculo.registrarSaida(placa);
            res.redirect('/');
        } catch (err) {
            console.error(err);
            res.status(500).render('index', {
                title: 'Controle de Estacionamento',
                error: 'Erro ao registrar saída. Verifique a conexão com o banco de dados.'
            });
        }
    },

    cadastrarVeiculo: async (req, res) => {
        const { placa, modelo, cor } = req.body;
        
        try {
            await Veiculo.cadastrar({ placa, modelo, cor });
            res.redirect('/');
        } catch (err) {
            console.error(err);
            res.status(500).render('cadastro', { 
                title: 'Cadastrar Veículo Manualmente',
                message: 'Erro ao cadastrar veículo. Verifique se a placa já existe.',
                placa: placa
            });
        }
    },

    // Função para bloquear veículo
    bloquearVeiculo: async (req, res) => {
        const { placa, motivo } = req.body;
        
        try {
            await Veiculo.bloquearVeiculo(placa, motivo);
            res.redirect('/?success=Veículo bloqueado com sucesso');
        } catch (err) {
            console.error(err);
            res.status(500).redirect('/?error=Erro ao bloquear veículo');
        }
    },

    // Função para desbloquear veículo
    desbloquearVeiculo: async (req, res) => {
        const { placa } = req.body;
        
        try {
            await Veiculo.desbloquearVeiculo(placa);
            res.redirect('/bloqueados?success=Veículo desbloqueado com sucesso');
        } catch (err) {
            console.error(err);
            res.status(500).redirect('/bloqueados?error=Erro ao desbloquear veículo');
        }
    },

    // Função para listar veículos bloqueados
    listarBloqueados: async (req, res) => {
        try {
            const bloqueados = await Veiculo.listarBloqueados();
            res.render('bloqueados', {
                title: 'Veículos Bloqueados',
                bloqueados: bloqueados,
                success: req.query.success,
                error: req.query.error
            });
        } catch (err) {
            console.error(err);
            res.status(500).render('bloqueados', {
                title: 'Veículos Bloqueados',
                bloqueados: [],
                error: 'Erro ao carregar veículos bloqueados'
            });
        }
    }
};

module.exports = {veiculoController, listarBloqueados};