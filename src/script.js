const META = 8;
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
        posicion: 0,
        termino: false // Nueva propiedad para saber si ya cruzó la meta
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
        document.getElementById(`progreso-${index}`).value = c.posicion;
    });
}

function sacarCarta() {
    if (!juegoActivo) return;

    const idx = Math.floor(Math.random() * caballos.length);

    // Verificamos si el caballo ya cruzó la meta
    if (caballos[idx].termino) {
        agregarLog(`🃏 Sale carta de ${caballos[idx].palo}. ¡Pero ${caballos[idx].jinete} ya cruzó la meta y está esperando!`);
    } else {
        caballos[idx].posicion += 1;
        agregarLog(`🃏 Sale carta de ${caballos[idx].palo}. ¡${caballos[idx].jinete} avanza!`);
        actualizarVistas();

        // Nueva Restricción: Llegada individual a la meta
        if (caballos[idx].posicion >= META) {
            caballos[idx].termino = true;
            agregarLog(`✅ ¡${caballos[idx].jinete} montando ${caballos[idx].palo} HA CRUZADO LA META!`);
        }
    }

    // Operador para contar cuántos han terminado
    const terminados = caballos.filter(c => c.termino).length;

    // Nueva Restricción Global: Terminar cuando la mayoría (3 de 4) llegue
    if (terminados >= 3) {
        agregarLog(`🏆 ¡FIN DE LA CARRERA! La mayoría de los caballos ha cruzado la meta.`);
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

            // Si el castigado ya terminó, es inmune
            if (caballos[castigoIdx].termino) {
                agregarLog(`📉 Carta de castigo: ${caballos[castigoIdx].palo}. ¡Pero ${caballos[castigoIdx].jinete} ya está en la meta y es inmune!`);
            } else if (caballos[castigoIdx].posicion > 0) {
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