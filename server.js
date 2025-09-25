const express = require("express");
const http = require("http");
const WebSocket = require("ws");
const sqlite3 = require("sqlite3").verbose();
const { DateTime } = require("luxon"); // usado para lidar com horário de Brasília

// Conecte-se ao banco de dados
const db = new sqlite3.Database("./database.db");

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
            mesa INTEGER NOT NULL,
            nome TEXT NOT NULL,
            hora_inicio TEXT NOT NULL,
            hora_fim TEXT NOT NULL,
            userId TEXT NOT NULL
        )
    `);
});

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

// Remove reservas expiradas com base no horário de Brasília
function liberarReservasExpiradas() {
    const now = DateTime.now().setZone('America/Sao_Paulo').toFormat("yyyy-MM-dd'T'HH:mm");
    db.run(
        `DELETE FROM reservas WHERE dia || 'T' || hora_fim < ?`,
        [now],
        function (err) {
            if (err) {
                console.error("Erro ao liberar reservas expiradas:", err);
            } else {
                atualizarReservasClientes();
            }
        }
    );
}

// Envia reservas atualizadas para todos os clientes conectados
function atualizarReservasClientes() {
    db.all("SELECT * FROM reservas", (err, rows) => {
        if (err) {
            console.error("Erro ao buscar reservas:", err);
            return;
        }
        wss.clients.forEach((client) => {
            if (client.readyState === WebSocket.OPEN) {
                client.send(JSON.stringify({ type: "update", reservas: rows }));
            }
        });
    });
}

// Executa a liberação de reservas expiradas a cada 1 minuto
setInterval(liberarReservasExpiradas, 60000);

wss.on("connection", (ws) => {
    console.log("Novo cliente conectado");
    atualizarReservasClientes();

    ws.on("message", (message) => {
        console.log("Mensagem recebida do cliente:", message.toString());
        const data = JSON.parse(message);

        if (data.type === "login") {
            const { username, password } = data;
            db.get("SELECT * FROM usuarios WHERE username = ? AND password = ?", [username, password], (err, row) => {
                if (err || !row) {
                    ws.send(JSON.stringify({ type: "erro", mensagem: "Usuário ou senha incorretos." }));
                } else {
                    ws.send(JSON.stringify({ type: "login-success", user: row }));
                }
            });
        } else if (data.type === "cadastrar") {
            const { username, password } = data;
            db.run("INSERT INTO usuarios (username, password) VALUES (?, ?)", [username, password], (err) => {
                if (err) {
                    ws.send(JSON.stringify({ type: "erro", mensagem: "Erro ao cadastrar usuário." }));
                } else {
                    ws.send(JSON.stringify({ type: "cadastro-success" }));
                }
            });
        } else if (data.type === "reservar") {
            const { dia, mesa, nome, horaInicio, horaFim, userId } = data;
            db.get(
                `SELECT * FROM reservas 
                 WHERE dia = ? AND mesa = ? 
                 AND NOT (hora_fim <= ? OR hora_inicio >= ?)`,
                [dia, mesa, horaInicio, horaFim],
                (err, row) => {
                    if (err) {
                        ws.send(JSON.stringify({ type: "erro", mensagem: "Erro ao verificar reserva." }));
                        return;
                    }

                    if (row) {
                        ws.send(JSON.stringify({ type: "erro", mensagem: "Mesa já reservada nesse horário." }));
                    } else {
                        db.run(
                            `INSERT INTO reservas (dia, mesa, nome, hora_inicio, hora_fim, userId) VALUES (?, ?, ?, ?, ?, ?)`,
                            [dia, mesa, nome, horaInicio, horaFim, userId],
                            function (err) {
                                if (err) {
                                    ws.send(JSON.stringify({ type: "erro", mensagem: "Erro ao salvar reserva." }));
                                    return;
                                }
                                atualizarReservasClientes();
                            }
                        );
                    }
                }
            );
        } else if (data.type === "cancelar-reserva") {
            const { id } = data;
            db.run("DELETE FROM reservas WHERE id = ?", [id], function (err) {
                if (err) {
                    ws.send(JSON.stringify({ type: "erro", mensagem: "Erro ao cancelar reserva." }));
                    return;
                }
                atualizarReservasClientes();
            });
        }
    });

    ws.on("close", () => {
        console.log("Cliente desconectado");
    });
});

app.use(express.static("public"));

server.listen(3000, () => {
    console.log("Servidor rodando na porta 3000");
});
