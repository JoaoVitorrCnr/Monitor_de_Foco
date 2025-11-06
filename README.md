Monitor de Foco com TensorFlow.js
Um projeto de WebML (Machine Learning no Navegador) que monitora a atenção do usuário em tempo real, usando a biblioteca TensorFlow.js e o modelo FaceMesh.

O objetivo desta aplicação é rastrear se um usuário está "focado" (olhando para a câmera), "distraído" (olhando para os lados) ou "ausente" (fora do quadro da câmera). Ele roda 100% no navegador do cliente, garantindo privacidade total, já que nenhum vídeo ou imagem é enviado para um servidor.

🚀 Tecnologias Utilizadas
HTML5: Estrutura semântica da página.

CSS3: Estilização moderna e responsiva (layout com Grid, variáveis de CSS).

JavaScript (ES6+): Lógica da aplicação, incluindo async/await para operações assíncronas.

TensorFlow.js Core: A biblioteca base para machine learning no navegador.

TensorFlow.js Models: FaceMesh: Um modelo pré-treinado que detecta 468 pontos de referência faciais em tempo real.

🛠️ Como Executar
Para rodar este projeto, você não pode simplesmente abrir o arquivo index.html diretamente no navegador (usando file:///...).

Devido às políticas de segurança dos navegadores, o acesso à webcam (navigator.mediaDevices.getUserMedia) e o carregamento de alguns modelos de IA exigem um contexto seguro. Isso significa que a página deve ser servida via https ou localhost.

A forma mais fácil de fazer isso é usando um servidor local.

Opção 1: Extensão "Live Server" (Visual Studio Code)
Abra o VS Code.

Instale a extensão Live Server.

Abra a pasta do seu projeto.

Clique com o botão direito no arquivo index.html e selecione "Open with Live Server".