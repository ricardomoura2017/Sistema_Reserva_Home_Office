<h1>Sitema para  Reservar Mesas para trabalho </h1>

<p>Desenvolvi um sistema de reservas de mesas para empresas!

Nos últimos dias, me dediquei a criar uma aplicação completa que permite que empresas organizem a reserva de mesas para os colaboradores que atuam em home office e vão até o escritório em determinados dias.

A ideia surgiu da necessidade real de muitas empresas que estão adotando o modelo híbrido de trabalho — e precisam de uma forma simples e prática de garantir que cada funcionário tenha um espaço disponível quando for ao escritório.

🛠️ Tecnologias utilizadas:

Node.js e WebSocket para comunicação em tempo real entre cliente e servidor ,SQLite para banco de dados leve e eficiente,
HTML, CSS e JavaScript puro para a interface responsiva,
Luxon para lidar com datas/horários com fuso horário de forma precisa (incluindo horário de Brasília, sem DST)

Validação de reservas para evitar sobreposição e liberação automática de mesas após 1 minuto do término do horário reservado.

No server.js, usamos isso para checar reservas expiradas:

Ou seja: se a reserva terminar agora, pode levar até 1 minuto para o servidor rodar a próxima limpeza.


💡 Destaques:
Interface visual e intuitiva para selecionar mesas por data.

Reservas com controle de hora e minuto, impedindo conflitos de uso.

Área administrativa protegida com senha para cancelamentos de reservas..

Atualização em tempo real para todos os usuários no sistema conectados na rede da empresa.

Se você conhece alguma empresa que precisa organizar esse tipo de logística, fico feliz em compartilhar ou adaptar a solução!
</p>

<a href="https://www.linkedin.com/posts/ricardo-moura-861a87b3_nodejs-websocket-sqlite-activity-7316520757365239808-Rd2p?utm_source=share&utm_medium=member_desktop&rcm=ACoAABgvpAkBxO0vEYB_mpPk2Q7ZJB5vHuTgPzc">link do video para ver melhor <a>
