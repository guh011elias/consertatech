const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json()); 

app.get('/api/os', async (req, res) => {
    try {
        const { status } = req.query;
        let sql = 'SELECT * FROM ordens_servico';
        let params = [];

        if (status && status !== 'Todas') {
            sql += ' WHERE status = ?';
            params.push(status);
        }

        sql += ' ORDER BY data_entrada DESC, id DESC';

        const [rows] = await db.query(sql, params);
        res.status(200).json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ erro: 'Erro interno ao buscar Ordens de Serviço.' });
    }
});


app.get('/api/os/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await db.query('SELECT * FROM ordens_servico WHERE id = ?', [id]);

        if (rows.length === 0) {
            return res.status(404).json({ erro: 'Ordem de Serviço não encontrada.' });
        }

        res.status(200).json(rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ erro: 'Erro interno ao buscar a Ordem de Serviço.' });
    }
});

app.post('/api/os', async (req, res) => {
    try {
        const { nome_cliente, telefone, equipamento, defeito_relatado, prioridade, valor_orcamento } = req.body;

        if (!nome_cliente || nome_cliente.trim().length < 3) {
            return res.status(400).json({ erro: 'O nome do cliente é obrigatório e deve ter no mínimo 3 caracteres.' });
        }
        if (!telefone || telefone.trim() === '') {
            return res.status(400).json({ erro: 'O telefone do cliente é obrigatório.' });
        }
        if (!equipamento || equipamento.trim() === '') {
            return res.status(400).json({ erro: 'O equipamento é obrigatório.' });
        }
        if (!defeito_relatado || defeito_relatado.trim() === '') {
            return res.status(400).json({ erro: 'O defeito relatado é obrigatório.' });
        }

        let valorFinal = valor_orcamento !== undefined && valor_orcamento !== '' ? Number(valor_orcamento) : 0;

        if (isNaN(valorFinal) || valorFinal < 0) {
            return res.status(400).json({ erro: 'O valor do orçamento não pode ser negativo.' });
        }

        const prioridadeFinal = prioridade === 'Urgente' ? 'Urgente' : 'Normal';

        if (prioridadeFinal === 'Urgente') {
            valorFinal += 50.00;
        }

        const statusInicial = 'Aberto';

        const sql = `
            INSERT INTO ordens_servico 
            (nome_cliente, telefone, equipamento, defeito_relatado, prioridade, valor_orcamento, status) 
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `;
        const params = [
            nome_cliente.trim(),
            telefone.trim(),
            equipamento.trim(),
            defeito_relatado.trim(),
            prioridadeFinal,
            valorFinal,
            statusInicial
        ];

        const [result] = await db.query(sql, params);

        res.status(201).json({
            mensagem: 'Ordem de Serviço cadastrada com sucesso!',
            id: result.insertId,
            valor_salvo: valorFinal,
            status: statusInicial
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ erro: 'Erro interno ao cadastrar Ordem de Serviço.' });
    }
});

app.put('/api/os/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { nome_cliente, telefone, equipamento, defeito_relatado, prioridade, valor_orcamento, status } = req.body;

        const [rows] = await db.query('SELECT * FROM ordens_servico WHERE id = ?', [id]);
        if (rows.length === 0) {
            return res.status(404).json({ erro: 'Ordem de Serviço não encontrada.' });
        }

        const osAtual = rows[0];

        if (osAtual.status === 'Concluído' || osAtual.status === 'Cancelado') {
            return res.status(403).json({
                erro: `Ação bloqueada: Ordens de Serviço com status "${osAtual.status}" não podem mais ser alteradas.`
            });
        }

        if (!nome_cliente || nome_cliente.trim().length < 3) {
            return res.status(400).json({ erro: 'O nome do cliente deve ter no mínimo 3 caracteres.' });
        }
        if (!telefone || !equipamento || !defeito_relatado) {
            return res.status(400).json({ erro: 'Telefone, equipamento e defeito são obrigatórios.' });
        }

        const valorAtualizado = Number(valor_orcamento);
        if (isNaN(valorAtualizado) || valorAtualizado < 0) {
            return res.status(400).json({ erro: 'O valor do orçamento não pode ser negativo.' });
        }

        const novoStatus = status || osAtual.status;
        const novaPrioridade = prioridade === 'Urgente' ? 'Urgente' : 'Normal';

        if ((novoStatus === 'Em Reparo' || novoStatus === 'Concluído') && valorAtualizado <= 0) {
            return res.status(400).json({
                erro: 'Não é possível iniciar reparo ou concluir uma OS sem valor de orçamento definido (maior que R$ 0,00).'
            });
        }

        let dataConclusao = osAtual.data_conclusao;
        if (novoStatus === 'Concluído') {
            dataConclusao = new Date(); 
        }

        const sql = `
            UPDATE ordens_servico 
            SET nome_cliente = ?, telefone = ?, equipamento = ?, defeito_relatado = ?, 
                prioridade = ?, valor_orcamento = ?, status = ?, data_conclusao = ?
            WHERE id = ?
        `;
        const params = [
            nome_cliente.trim(),
            telefone.trim(),
            equipamento.trim(),
            defeito_relatado.trim(),
            novaPrioridade,
            valorAtualizado,
            novoStatus,
            dataConclusao,
            id
        ];

        await db.query(sql, params);

        res.status(200).json({ mensagem: 'Ordem de Serviço atualizada com sucesso!' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ erro: 'Erro interno ao atualizar Ordem de Serviço.' });
    }
});

app.delete('/api/os/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const [rows] = await db.query('SELECT * FROM ordens_servico WHERE id = ?', [id]);
        if (rows.length === 0) {
            return res.status(404).json({ erro: 'Ordem de Serviço não encontrada.' });
        }

        const osAtual = rows[0];

        if (osAtual.status !== 'Aberto' && osAtual.status !== 'Cancelado') {
            return res.status(403).json({
                erro: `Bloqueio Fiscal: Não é permitido excluir uma OS com status "${osAtual.status}". Apenas OS "Aberto" ou "Cancelado" podem ser excluídas.`
            });
        }

        await db.query('DELETE FROM ordens_servico WHERE id = ?', [id]);

        res.status(200).json({ mensagem: `Ordem de Serviço #${id} excluída com sucesso!` });
    } catch (error) {
        console.error(error);
        res.status(500).json({ erro: 'Erro interno ao excluir Ordem de Serviço.' });
    }
});

app.listen(PORT, () => {
    console.log(`Servidor ConsertaTech rodando em http://localhost:${PORT}`);
});