
window.onload = () => {

    const statusContainerEl = document.getElementById('status-container');
    
    const videoEl = document.getElementById('webcam');
    const btnIniciar = document.getElementById('btnIniciar');
    
    const statusEl = document.getElementById('status');
    const tempoEl = document.getElementById('tempo');
    const distracoesEl = document.getElementById('distracoes');
    const ausenciasEl = document.getElementById('ausencias');

    let modelo = null;
    let sessaoIniciada = false;
    let segundosPassados = 0;
    let timerInterval = null;
    let contDistracoes = 0;
    let contAusencias = 0;
    
    let estadoConfirmado = 'aguardando';
    let estadoCandidato = 'aguardando';
    let contadorFramesEstado = 0;
    
    const FRAMES_PARA_CONFIRMAR = 10; 
    
    btnIniciar.onclick = async () => {
        if (sessaoIniciada) return;
        
        btnIniciar.innerText = "Carregando modelo...";
        btnIniciar.disabled = true;

        try {
            console.log("Carregando modelo...");
            modelo = await facemesh.load({ maxFaces: 1 });
            console.log("Modelo carregado!");
        } catch (err) {
            console.error("Erro ao carregar o modelo:", err);
            alert("Falha ao carregar o modelo de IA. Verifique sua conexão ou tente recarregar.");
            btnIniciar.innerText = "Tentar Novamente";
            btnIniciar.disabled = false;
            return;
        }

        try {
            console.log("Pedindo permissão da webcam...");
            const stream = await navigator.mediaDevices.getUserMedia({ video: true });
            videoEl.srcObject = stream;

            videoEl.onloadeddata = () => {
                console.log("Webcam pronta! (evento 'onloadeddata' disparado)");
                
                sessaoIniciada = true;
                btnIniciar.style.display = 'none'; 
                iniciarTimer();
                detectarFoco();
            };
            videoEl.play();

        } catch (err) {
            console.error("Erro ao acessar webcam:", err);
            alert("Não foi possível acessar a webcam. Verifique se você deu permissão.");
            btnIniciar.innerText = "Tentar Novamente";
            btnIniciar.disabled = false;
            return;
        }
    };

    function iniciarTimer() {
        timerInterval = setInterval(() => {
            segundosPassados++;
            tempoEl.innerText = `${segundosPassados}s`;
        }, 1000);
    }

   
    async function detectarFoco() {
        if (!sessaoIniciada) return;

        const predictions = await modelo.estimateFaces(videoEl);
        
        let estadoBruto; 

        if (predictions.length === 0) {
            estadoBruto = 'ausente';
        } else {
            const pontos = predictions[0].scaledMesh; 
            const xNariz = pontos[1][0];
            const xBordaEsqVideo = pontos[454][0];
            const xBordaDirVideo = pontos[234][0];
            const distEsquerdaTela = xNariz - xBordaEsqVideo;
            const distDireitaTela = xBordaDirVideo - xNariz;

            if (distDireitaTela === 0 || distEsquerdaTela === 0) {
                 estadoBruto = 'focado';
            } else {
                 const proporcao = distEsquerdaTela / distDireitaTela;
                
                if (proporcao > 0.35 && proporcao < 1.8) {
                    estadoBruto = 'focado';
                } else {
                    estadoBruto = 'distraido';
                }
            }
        }

        if (estadoBruto === estadoCandidato) {
            contadorFramesEstado++;
        } else {
            estadoCandidato = estadoBruto;
            contadorFramesEstado = 1;
        }

        if (contadorFramesEstado >= FRAMES_PARA_CONFIRMAR) {
            
            if (estadoCandidato !== estadoConfirmado) {
                console.log(`MUDANÇA CONFIRMADA: ${estadoConfirmado} -> ${estadoCandidato}`);

                if (estadoCandidato === 'distraido' && estadoConfirmado === 'focado') {
                    contDistracoes++;
                    distracoesEl.innerText = contDistracoes;
                }
                
                if (estadoCandidato === 'ausente' && estadoConfirmado !== 'ausente') {
                    contAusencias++;
                    ausenciasEl.innerText = contAusencias;
                }
                
                estadoConfirmado = estadoCandidato;
                statusEl.innerText = estadoConfirmado; 
                statusContainerEl.classList.remove('focado', 'distraido', 'ausente');
                if (estadoConfirmado === 'focado') {
                    statusContainerEl.classList.add('focado');
                } else if (estadoConfirmado === 'distraido') {
                    statusContainerEl.classList.add('distraido');
                } else if (estadoConfirmado === 'ausente') {
                    statusContainerEl.classList.add('ausente');
                }
            }
        }
        
        requestAnimationFrame(detectarFoco);
    }
};