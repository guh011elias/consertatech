CREATE DATABASE consertatech_db;
USE consertatech_db;

CREATE TABLE ordens_servico(
	id INT PRIMARY KEY AUTO_INCREMENT,
    nome_cliente VARCHAR(100) NOT NULL,
    telefone VARCHAR(20) NOT NULL,
    equipamento VARCHAR(100) NOT NULL,
    defeito_relatado TEXT NOT NULL,
    prioridade ENUM('Normal', 'Urgente') NOT NULL DEFAULT 'Normal',
    valor_orcamento DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
	status ENUM('Aberto', 'Em Análise', 'Em Reparo', 'Concluído', 'Cancelado') NOT NULL DEFAULT 'Aberto',
    data_entrada DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_conclusao DATETIME NULL
);




