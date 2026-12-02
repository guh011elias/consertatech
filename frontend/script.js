const API_URL = 'http://localhost:3000/api/os';

const form = document.getElementById('form-os');
const osIdInput = document.getElementById('os-id');
const nomeInput = document.getElementById('nome_cliente');
const telefoneInput = document.getElementById('telefone');
const equipamentoInput = document.getElementById('equipamento');
const prioridadeSelect = document.getElementById('prioridade');
const defeitoInput = document.getElementById('defeito_relatado');
const valorInput = document.getElementById('valor_orcamento');
const statusSelect = document.getElementById('status');
const grupoStatus = document.getElementById('grupo-status');
const avisoUrgencia = document.getElementById('aviso-urgencia');
const tituloForm = document.getElementById('titulo-form');
const btnSalvar = document.getElementById('btn-salvar');
const btnCancelarEdicao = document.getElementById('btn-cancelar-edicao');
const filtroStatus = document.getElementById('filtro-status');
const tabelaBody = document.getElementById('tabela-os');
const mensagemAlerta = document.getElementById('mensagem-alerta');

document.addEventListener('DOMContentLoaded', () => {
    carregarOS();
});

prioridadeSelect.addEventListener('change', () => {
    const estaEditando = osIdInput.value !== '';
    if (!estaEditando && prioridadeSelect.value === 'Urgente') {
        avisoUrgencia.classList.remove('oculto');
    } else {
        avisoUrgencia.classList.add('oculto');
    }
});

filtroStatus.addEventListener('change', () => {
    carregarOS();
});

function mostrarMensagem(texto, tipo) {
    mensagemAlerta.textContent = texto;
    mensagemAlerta.className = `alerta ${tipo === 'erro' ? 'alerta-erro' : 'alerta-sucesso'}`;
    mensagemAlerta.classList.remove('oculto');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    setTimeout(() => {
        mensagemAlerta.classList.add('oculto');
    }, 6000);
}

function formatarMoeda(valor) {
    return Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function formatarData(dataISO) {
    if (!dataISO) return '-';
    const data = new Date(dataISO);
    return data.toLocaleString('pt-BR');
}

function classeStatus(status) {
    if (status === 'Aberto') return 'status-aberto';
    if (status === 'Em Análise') return 'status-analise';
    if (status === 'Em Reparo') return 'status-reparo';
    if (status === 'Concluído') return 'status-concluido';
    return 'status-cancelado';
}

async function carregarOS() {
    try {
        const respTodas = await fetch(API_URL);
        const todasOS = await respTodas.json();
        atualizarCards(todasOS);

        const statusSelecionado = filtroStatus.value;
        const urlFiltrada = statusSelecionado === 'Todas' 
            ? API_URL 
            : `${API_URL}?status=${encodeURIComponent(statusSelecionado)}`;

        const respFiltrada = await fetch(urlFiltrada);
        const listaFiltrada = await respFiltrada.json();

        renderizarTabela(listaFiltrada);
    } catch (error) {
        mostrarMensagem('Erro ao conectar com o servidor. Verifique se o Back-end está rodando.', 'erro');
    }
}

function atualizarCards(lista) {
    let abertas = 0;
    let emReparo = 0;
    let faturamento = 0;

    lista.forEach(os => {
        if (os.status === 'Aberto') abertas++;
        if (os.status === 'Em Reparo') emReparo++;
        if (os.status === 'Concluído') faturamento += Number(os.valor_orcamento);
    });

    document.getElementById('total-abertas').textContent = abertas;
    document.getElementById('total-reparo').textContent = emReparo;
    document.getElementById('faturamento-total').textContent = formatarMoeda(faturamento);
}

function renderizarTabela(lista) {
    tabelaBody.innerHTML = '';

    if (lista.length === 0) {
        tabelaBody.innerHTML = '<tr><td colspan="8" style="text-align:center;">Nenhuma Ordem de Serviço encontrada.</td></tr>';
        return;
    }

    lista.forEach(os => {
        const tr = document.createElement('tr');
        if (os.prioridade === 'Urgente') {
            tr.classList.add('linha-urgente');
        }

        const badgePrioridade = os.prioridade === 'Urgente'
            ? '<span class="badge badge-urgente">Urgente</span>'
            : '<span class="badge badge-normal">Normal</span>';

        tr.innerHTML = `
            <td>#${os.id}</td>
            <td><strong>${os.nome_cliente}</strong><br><small>${os.telefone}</small></td>
            <td>${os.equipamento}<br><small>${os.defeito_relatado}</small></td>
            <td>${badgePrioridade}</td>
            <td><strong>${formatarMoeda(os.valor_orcamento)}</strong></td>
            <td><span class="badge ${classeStatus(os.status)}">${os.status}</span></td>
            <td>${formatarData(os.data_entrada)}</td>
            <td>
                <button class="btn btn-editar" onclick="prepararEdicao(${os.id})">Editar</button>
                <button class="btn btn-excluir" onclick="excluirOS(${os.id})">Excluir</button>
            </td>
        `;
        tabelaBody.appendChild(tr);
    });
}

form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const id = osIdInput.value;
    const estaEditando = id !== '';

    const dados = {
        nome_cliente: nomeInput.value,
        telefone: telefoneInput.value,
        equipamento: equipamentoInput.value,
        defeito_relatado: defeitoInput.value,
        prioridade: prioridadeSelect.value,
        valor_orcamento: valorInput.value
    };

    if (estaEditando) {
        dados.status = statusSelect.value;
    }

    try {
        const url = estaEditando ? `${API_URL}/${id}` : API_URL;
        const metodo = estaEditando ? 'PUT' : 'POST';

        const response = await fetch(url, {
            method: metodo,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dados)
        });

        const resultado = await response.json();

        if (!response.ok) {
            mostrarMensagem(resultado.erro || 'Erro ao salvar Ordem de Serviço.', 'erro');
            return;
        }

        mostrarMensagem(resultado.mensagem, 'sucesso');
        resetarFormulario();
        carregarOS();
    } catch (error) {
        mostrarMensagem('Falha de comunicação com a API.', 'erro');
    }
});

async function prepararEdicao(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`);
        const os = await response.json();

        if (!response.ok) {
            mostrarMensagem(os.erro || 'Erro ao carregar OS.', 'erro');
            return;
        }

        osIdInput.value = os.id;
        nomeInput.value = os.nome_cliente;
        telefoneInput.value = os.telefone;
        equipamentoInput.value = os.equipamento;
        prioridadeSelect.value = os.prioridade;
        defeitoInput.value = os.defeito_relatado;
        valorInput.value = os.valor_orcamento;
        statusSelect.value = os.status;

        tituloForm.textContent = `Editando Ordem de Serviço #${os.id}`;
        btnSalvar.textContent = 'Salvar Alterações';
        grupoStatus.classList.remove('oculto');
        btnCancelarEdicao.classList.remove('oculto');
        avisoUrgencia.classList.add('oculto');

        window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
        mostrarMensagem('Erro ao buscar dados da OS para edição.', 'erro');
    }
}

btnCancelarEdicao.addEventListener('click', resetarFormulario);

function resetarFormulario() {
    form.reset();
    osIdInput.value = '';
    valorInput.value = '0.00';
    tituloForm.textContent = 'Nova Ordem de Serviço';
    btnSalvar.textContent = 'Cadastrar OS';
    grupoStatus.classList.add('oculto');
    btnCancelarEdicao.classList.add('oculto');
    avisoUrgencia.classList.add('oculto');
}

async function excluirOS(id) {
    const confirmar = confirm(`Deseja realmente excluir a Ordem de Serviço #${id}?`);
    if (!confirmar) return;

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });

        const resultado = await response.json();

        if (!response.ok) {
            mostrarMensagem(resultado.erro || 'Não foi possível excluir a OS.', 'erro');
            return;
        }

        mostrarMensagem(resultado.mensagem, 'sucesso');
        carregarOS();
    } catch (error) {
        mostrarMensagem('Erro ao tentar excluir a Ordem de Serviço.', 'erro');
    }
}