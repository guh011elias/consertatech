# ConsertaTech — Sistema de Gestão de Ordens de Serviço

Sistema Full Stack desenvolvido em Node.js, Express, MySQL e HTML/CSS/JavaScript puro para o controle de Ordens de Serviço da assistência técnica ConsertaTech.

## Tecnologias Utilizadas
- **Front-end:** HTML5, CSS3, JavaScript (Fetch API)
- **Back-end:** Node.js, Express, CORS
- **Banco de Dados:** MySQL (`mysql2`)

## Estrutura do Projeto
```text
consertatech/
├── backend/
│   ├── db.js
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── index.html
│   ├── script.js
│   └── style.css
├── .gitignore
├── database.sql
└── README.md
```

## Pré-requisitos
- Node.js instalado
- Servidor MySQL ativo (porta padrão `3306`)

## Passo a passo para execução

### 1. Configurar o Banco de Dados
1. Abra o seu cliente MySQL (MySQL Workbench, DBeaver ou terminal).
2. Execute o script completo contido no arquivo `database.sql` para criar o banco `consertatech_db` e a tabela `ordens_servico`.

### 2. Configurar e Iniciar o Back-end
1. Abra o arquivo `backend/db.js` e ajuste o `user` e a `password` de acordo com a configuração do seu MySQL local.
2. Abra o terminal dentro da pasta `backend`:
   ```bash
   cd backend
   ```
3. Instale as dependências do projeto:
   ```bash
   npm install
   ```
4. Inicie o servidor da API:
   ```bash
   npm start ou node server.js
   ```
5. O servidor estará rodando em `http://localhost:3000`.

### 3. Abrir o Front-end
1. Com o servidor Back-end rodando, navegue até a pasta `frontend`.
2. Abra o arquivo `index.html` diretamente no navegador.

## Regras de Negócio Implementadas
- **RN01:** Toda nova OS inicia com status `Aberto` e não permite valores de orçamento negativos.
- **RN02:** OS com prioridade `Urgente` recebe acréscimo automático de R$ 50,00 no valor do orçamento no momento do cadastro.
- **RN03:** Não é permitido avançar o status para `Em Reparo` ou `Concluído` se o orçamento estiver zerado (`R$ 0,00`).
- **RN04:** Ao marcar uma OS como `Concluído`, a data de conclusão é preenchida automaticamente e o valor passa a integrar o faturamento total.
- **RN05:** Ordens de serviço com status `Concluído` tornam-se imutáveis e não podem mais ser editadas.
- **RN06:** Ordens de serviço com status `Concluído` não podem ser excluídas por trava de auditoria fiscal.