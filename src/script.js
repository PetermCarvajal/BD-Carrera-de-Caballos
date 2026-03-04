const META = 8; // 7 checkpoints + la meta
let caballos = [];
let ultimo_checkpoint = 0;
let juegoActivo = false;

const palos = [
    { id: 'oros', nombre: 'Oros', emoji: '🟡' },
    { id: 'copas', nombre: 'Copas', emoji: '🍷' },
    { id: 'espadas', nombre: 'Espadas', emoji: '⚔️' },
    { id: 'bastos', nombre: 'Bastos', emoji: '🌲' }
];

document.getElementById('btn-comenzar').addEventListener('click', iniciarCarrera);
document.getElementById('btn-carta').addEventListener('click', sacarCarta);
document.getElementById('btn-cancelar').addEventListener('click', cancelarCarrera);

function iniciarCarrera() {
    caballos = palos.map(p => ({
        palo: p.nombre,
        emoji: p.emoji,
        jinete: document.getElementById(`jinete-${p.id}`).value || 'Jinete',
        posicion: 0
    }));

    ultimo_checkpoint = 0;
    juegoActivo = true;

    document.getElementById('config-section').style.display = 'none';
    document.getElementById('carrera-section').style.display = 'block';
    document.getElementById('log').innerHTML = '';
    document.getElementById('btn-carta').disabled = false;

    dibujarPistas();
    agregarLog('🏁 ¡LA CARRERA HA COMENZADO!');
}

function dibujarPistas() {
    const contenedor = document.getElementById('pistas');
    contenedor.innerHTML = '';

    caballos.forEach((c, index) => {
        // Uso de la etiqueta nativa <progress>
        const html = `
            <div class="carril">
                <div class="carril-info">
                    ${c.emoji} ${c.palo}
                    <span>🏇 ${c.jinete}</span>
                </div>
                <progress id="progreso-${index}" value="${c.posicion}" max="${META}"></progress>
            </div>
        `;
        contenedor.innerHTML += html;
    });
}

function actualizarVistas() {
    caballos.forEach((c, index) => {
        // Simplemente actualizamos el 'value' de la barra nativa
        document.getElementById(`progreso-${index}`).value = c.posicion;
    });
}

function sacarCarta() {
    if (!juegoActivo) return;

    const idx = Math.floor(Math.random() * caballos.length);
    caballos[idx].posicion += 1;

    agregarLog(`🃏 Sale carta de ${caballos[idx].palo}. ¡${caballos[idx].jinete} avanza!`);
    actualizarVistas();

    if (caballos[idx].posicion >= META) {
        agregarLog(`🏆 ¡FIN DE LA CARRERA! El caballo de ${caballos[idx].palo} montado por ${caballos[idx].jinete} HA GANADO.`);
        juegoActivo = false;
        document.getElementById('btn-carta').disabled = true;
        return;
    }

    const posiciones = caballos.map(c => c.posicion);
    const minPosicion = Math.min(...posiciones);

    if (minPosicion > ultimo_checkpoint && ultimo_checkpoint < 7) {
        ultimo_checkpoint = minPosicion;
        agregarLog(`🚩 ¡ATENCIÓN! Todos superaron el Checkpoint ${ultimo_checkpoint}. Sanción en curso...`);

        setTimeout(() => {
            const castigoIdx = Math.floor(Math.random() * caballos.length);
            if (caballos[castigoIdx].posicion > 0) {
                caballos[castigoIdx].posicion -= 1;
                agregarLog(`📉 Carta de castigo: ${caballos[castigoIdx].palo}. ¡${caballos[castigoIdx].jinete} retrocede 1 espacio!`);
            } else {
                agregarLog(`📉 Carta de castigo: ${caballos[castigoIdx].palo}. ${caballos[castigoIdx].jinete} está en la salida, se salva.`);
            }
            actualizarVistas();
        }, 800);
    }
}

function agregarLog(mensaje) {
    const log = document.getElementById('log');
    log.innerHTML += `<div class="log-entry">${mensaje}</div>`;
    log.scrollTop = log.scrollHeight;
}

function cancelarCarrera() {
    juegoActivo = false;
    document.getElementById('config-section').style.display = 'block';
    document.getElementById('carrera-section').style.display = 'none';
}