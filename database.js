const sqlite3 = require("sqlite3").verbose();

// Conecta ao banco de dados (ou cria se não existir)
const db = new sqlite3.Database("./database.db");

// Cria a tabela de usuários e reservas (se não existirem)
db.serialize(() => {
    db.run(`
        CREATE TABLE IF NOT EXISTS usuarios (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL UNIQUE,
            password TEXT NOT NULL
        )
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS reservas (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            dia TEXT NOT NULL,
            mesa TEXT NOT NULL,
            nome TEXT NOT NULL,
            hora_inicio TEXT NOT NULL,
            hora_fim TEXT NOT NULL,
            userId TEXT NOT NULL
        )
    `);
});

module.exports = db;