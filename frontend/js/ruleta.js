/*
  VERSIÓN MODIFICADA Y CORREGIDA POR GEMINI
  - Unifica localStorage para usar 'casinoData'
  - Se comunica con 'transacciones.js'
  - Guarda el estado del juego en localStorage
*/
document.addEventListener('DOMContentLoaded', function() {
    console.log("¡Ya cargó la página de Ruleta!");

    // --- DEFINICIONES Y CONSTANTES ---
    const mapaRuleta = [0, 26, 3, 35, 12, 28, 7, 29, 18, 22, 9, 31, 14, 20, 1, 33, 16, 24, 5, 10, 23, 8, 30, 11, 36, 13, 27, 6, 34, 17, 25, 2, 21, 4, 19, 15, 32];
    const numerosRojos = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
    
    // --- FUNCIONES UNIFICADAS DE LOCALSTORAGE (IGUALES A transacciones.js) ---
    function getCasinoData() {
        const data = localStorage.getItem('casinoData');
        // El objeto base ahora incluye lo que la ruleta necesita
        return data ? JSON.parse(data) : { 
            saldo: 1000, 
            transacciones: [], 
            historialNumeros: [], 
            historialApuestas: [],
            estadoJuego: 'listo'
        };
    }

    function saveCasinoData(data) {
        localStorage.setItem('casinoData', JSON.stringify(data));
    }

    // --- ESTADO DEL JUEGO (cargado desde el objeto 'casinoData') ---
    let saldo = 1000;
    let apuestas = {};
    let historialNumeros = [];
    let historialApuestas = [];
    let girando = false;

    // --- ELEMENTOS DEL DOM ---
    const ruleta = document.querySelector('.ruleta');
    const tirarRuletaBtn = document.querySelector('#button-ruleta');
    const perfilLink = document.querySelector('#link-perfil');
    const celdasApostables = document.querySelectorAll('.apostable');
    const mensajeResultado = document.querySelector('#resultado-mensaje');
    const saldoDisplay = document.querySelector('#saldo-usuario'); // Asegúrate que este ID exista en ruleta.html
    const historialDisplay = document.querySelector('#historial-numeros-display');

    // Modal
    const modal = document.querySelector('#modal-apuesta');
    const modalTitulo = document.querySelector('#modal-titulo');
    const modalSaldo = document.querySelector('#modal-saldo');
    const montoInput = document.querySelector('#monto-apuesta');
    const btnConfirmar = document.querySelector('#btn-confirmar-apuesta');
    const btnCancelar = document.querySelector('#btn-cancelar-apuesta');
    const btnEliminar = document.querySelector('#btn-eliminar-apuesta');

    let celdaActiva = null;

    // --- INICIALIZACIÓN ---
    function inicializarJuego() {
        const data = getCasinoData(); // <-- MODIFICADO: Lee el objeto unificado
        
        saldo = data.saldo;
        historialNumeros = data.historialNumeros || []; // || [] para evitar errores si no existe
        historialApuestas = data.historialApuestas || [];

        actualizarSaldoDisplay();
        actualizarHistorialDisplay();
    }

    // --- MANEJO DEL MODAL ---
    function abrirModal(celda) {
        if (girando) return;
        celdaActiva = celda;
        const apuestaKey = `${celda.dataset.apuesta}-${celda.dataset.valor}`;
        
        if (apuestas[apuestaKey]) {
            modalTitulo.textContent = 'Editar Apuesta';
            montoInput.value = apuestas[apuestaKey];
            btnEliminar.classList.remove('oculto');
        } else {
            modalTitulo.textContent = 'Realizar Apuesta';
            montoInput.value = '';
            montoInput.placeholder = 'Ej: 100';
            btnEliminar.classList.add('oculto');
        }
        
        // Lee el saldo más reciente por si hubo un depósito
        modalSaldo.textContent = `$${getCasinoData().saldo}`; 
        modal.classList.remove('oculto');
        montoInput.focus();
    }

    function cerrarModal() {
        modal.classList.add('oculto');
        celdaActiva = null;
    }

    // --- GESTIÓN DE APUESTAS ---
    function manejarApuesta() {
        const monto = parseInt(montoInput.value, 10);
        const apuestaKey = `${celdaActiva.dataset.apuesta}-${celdaActiva.dataset.valor}`;
        const montoPrevio = apuestas[apuestaKey] || 0;
        
        // Volvemos a leer el saldo por si hubo un depósito mientras el modal estaba abierto
        const saldoActualizado = getCasinoData().saldo;

        if (isNaN(monto) || monto <= 0) {
            alert('Por favor, ingresa un monto válido y positivo.');
            return;
        }
        if (monto > saldoActualizado + montoPrevio) {
            alert('Saldo insuficiente para realizar esa apuesta.');
            return;
        }

        saldo = saldoActualizado + montoPrevio; // Devuelve el monto previo
        saldo -= monto; // Resta la nueva apuesta
        apuestas[apuestaKey] = monto;
        
        actualizarVistaTablero();
        actualizarSaldoDisplay();
        cerrarModal();
        
        // Guardamos los cambios en el saldo
        const data = getCasinoData();
        data.saldo = saldo;
        saveCasinoData(data);
    }

    function eliminarApuesta() {
        const apuestaKey = `${celdaActiva.dataset.apuesta}-${celdaActiva.dataset.valor}`;
        if (apuestas[apuestaKey]) {
            saldo += apuestas[apuestaKey]; // Devuelve el dinero al saldo
            delete apuestas[apuestaKey];
        }
        actualizarVistaTablero();
        actualizarSaldoDisplay();
        cerrarModal();

        // Guardamos los cambios en el saldo
        const data = getCasinoData();
        data.saldo = saldo;
        saveCasinoData(data);
    }

    // --- ACTUALIZACIONES VISUALES ---
    function actualizarSaldoDisplay() {
        saldoDisplay.textContent = `$${saldo.toLocaleString('es-CL')}`;
    }

    function actualizarHistorialDisplay() {
        historialDisplay.innerHTML = '';
        historialNumeros.forEach(num => {
            const numeroDiv = document.createElement('div');
            numeroDiv.classList.add('numero-historial');
            numeroDiv.textContent = num;
            if (num === 0) numeroDiv.classList.add('historial-cero');
            else if (numerosRojos.has(num)) numeroDiv.classList.add('historial-rojo');
            else numeroDiv.classList.add('historial-negro');
            historialDisplay.appendChild(numeroDiv);
        });
    }

    function actualizarVistaTablero() {
        document.querySelectorAll('.apuesta-activa').forEach(c => {
            c.classList.remove('apuesta-activa');
            c.removeAttribute('data-monto');
        });

        for (const key in apuestas) {
            const [tipo, valor] = key.split('-');
            const celda = document.querySelector(`[data-apuesta="${tipo}"][data-valor="${valor}"]`);
            if (celda) {
                celda.classList.add('apuesta-activa');
                celda.setAttribute('data-monto', `$${apuestas[key]}`);
            }
        }
        
        tirarRuletaBtn.disabled = Object.keys(apuestas).length === 0;
    }

    // --- LÓGICA DE GIRO Y RESULTADOS ---
    function girar() {
        // Obtenemos los datos MÁS RECIENTES
        const data = getCasinoData(); 
        saldo = data.saldo; // Sincroniza el saldo por si hubo retiros

        const montoTotalApostado = Object.values(apuestas).reduce((sum, monto) => sum + monto, 0);

        if (montoTotalApostado > saldo) {
            mensajeResultado.textContent = "Partida inválida: Saldo insuficiente para cubrir las apuestas.";
            mensajeResultado.className = 'perdiste';
            apuestas = {};
            actualizarVistaTablero();
            // No se guarda nada, las apuestas se anulan
            return;
        }

        girando = true;
        // --- MODIFICADO: GUARDAR ESTADO DE JUEGO ---
        data.estadoJuego = 'girando';
        saveCasinoData(data);

        celdasApostables.forEach(c => c.style.pointerEvents = 'none');
        tirarRuletaBtn.disabled = true;
        perfilLink.classList.add('desactivado');
        mensajeResultado.textContent = "Girando la ruleta...";
        mensajeResultado.className = 'info';

        const tiempoDeGiro = Math.floor(Math.random() * (7000 - 3000 + 1)) + 3000;
        const numeroSecciones = mapaRuleta.length;
        const gradosPorSeccion = 360 / numeroSecciones;
        const indiceGanador = Math.floor(Math.random() * numeroSecciones);
        const vueltasExtra = 5 * 360;
        const anguloFinal = vueltasExtra + (indiceGanador * gradosPorSeccion);
        
        ruleta.style.transition = `transform ${tiempoDeGiro / 1000}s ease-out`;
        ruleta.style.transform = `rotate(${anguloFinal}deg)`;

        setTimeout(() => {
            const numeroGanador = mapaRuleta[indiceGanador];
            calcularResultados(numeroGanador);

            girando = false;
            apuestas = {}; // Limpia las apuestas para la siguiente ronda
            actualizarVistaTablero();
            celdasApostables.forEach(c => c.style.pointerEvents = 'auto');
            perfilLink.classList.remove('desactivado');
            
            const rotacionReal = anguloFinal % 360;
            ruleta.style.transition = 'none';
            ruleta.style.transform = `rotate(${rotacionReal}deg)`;
        }, tiempoDeGiro);
    }

    function calcularResultados(numeroGanador) {
        let gananciaTotal = 0;
        const montoTotalApostado = Object.values(apuestas).reduce((sum, monto) => sum + monto, 0);
        const esRojo = numerosRojos.has(numeroGanador);
        const esPar = numeroGanador !== 0 && numeroGanador % 2 === 0;

        for (const key in apuestas) {
            const montoApostado = apuestas[key];
            const [tipo, valor] = key.split('-');
            let ganancia = 0;
            let apuestaGanada = false;

            // ... (toda la lógica de switch/case de tu compañero está bien) ...
            switch (tipo) {
                case 'numero':
                    if (parseInt(valor) === numeroGanador) apuestaGanada = true;
                    if (apuestaGanada) ganancia = montoApostado * 36;
                    break;
                case 'color':
                    if (valor === 'rojo' && esRojo) apuestaGanada = true;
                    if (valor === 'negro' && !esRojo && numeroGanador !== 0) apuestaGanada = true;
                    if (apuestaGanada) ganancia = montoApostado * 2;
                    break;
                case 'paridad':
                    if (valor === 'par' && esPar) apuestaGanada = true;
                    if (valor === 'impar' && !esPar && numeroGanador !== 0) apuestaGanada = true;
                    if (apuestaGanada) ganancia = montoApostado * 2;
                    break;
                case 'mitad':
                    if (valor === 'bajo' && numeroGanador >= 1 && numeroGanador <= 18) apuestaGanada = true;
                    if (valor === 'alto' && numeroGanador >= 19 && numeroGanador <= 36) apuestaGanada = true;
                    if (apuestaGanada) ganancia = montoApostado * 2;
                    break;
                case 'docena':
                    if (valor === '1' && numeroGanador >= 1 && numeroGanador <= 12) apuestaGanada = true;
                    if (valor === '2' && numeroGanador >= 13 && numeroGanador <= 24) apuestaGanada = true;
                    if (valor === '3' && numeroGanador >= 25 && numeroGanador <= 36) apuestaGanada = true;
                    if (apuestaGanada) ganancia = montoApostado * 3;
                    break;
                case 'columna':
                    const columna = parseInt(valor);
                    if (numeroGanador !== 0 && (numeroGanador - (3 - (columna -1)) +2 ) % 3 === 0) apuestaGanada = true;
                    if (apuestaGanada) ganancia = montoApostado * 3;
                    break;
            }
            gananciaTotal += ganancia;
        }

        saldo += gananciaTotal;
        
        historialNumeros.push(numeroGanador);
        if (historialNumeros.length > 15) historialNumeros.shift();

        const registroApuesta = {
            fecha: new Date().toISOString(),
            numeroGanador: numeroGanador,
            apuestasRealizadas: { ...apuestas },
            gananciaNeta: gananciaTotal - montoTotalApostado
        };
        historialApuestas.push(registroApuesta);

        // --- MODIFICADO: GUARDAR TODO AL FINAL ---
        const data = getCasinoData(); // Obtiene los datos (para no perder transacciones)
        data.saldo = saldo;
        data.historialNumeros = historialNumeros;
        data.historialApuestas = historialApuestas;
        data.estadoJuego = 'listo'; // El juego terminó
        saveCasinoData(data); // Guarda todo el objeto actualizado

        actualizarSaldoDisplay();
        actualizarHistorialDisplay();

        const gananciaNeta = gananciaTotal - montoTotalApostado;
        const colorNum = numeroGanador === 0 ? "Verde" : (esRojo ? "Rojo" : "Negro");
        
        if (gananciaNeta > 0) {
            mensajeResultado.textContent = `¡Salió el ${numeroGanador} (${colorNum})! Ganaste $${gananciaNeta.toLocaleString('es-CL')} 🎉`;
            mensajeResultado.className = 'ganaste';
        } else if (gananciaNeta < 0) {
            mensajeResultado.textContent = `Salió el ${numeroGanador} (${colorNum}). Perdiste $${Math.abs(gananciaNeta).toLocaleString('es-CL')} 😞`;
            mensajeResultado.className = 'perdiste';
        } else {
            mensajeResultado.textContent = `Salió el ${numeroGanador} (${colorNum}). Recuperaste tus apuestas.`;
            mensajeResultado.className = 'info';
        }
    }

    // --- EVENT LISTENERS ---
    celdasApostables.forEach(celda => {
        celda.addEventListener('click', () => abrirModal(celda));
    });

    btnConfirmar.addEventListener('click', manejarApuesta);
    btnEliminar.addEventListener('click', eliminarApuesta);
    btnCancelar.addEventListener('click', cerrarModal);
    tirarRuletaBtn.addEventListener('click', girar);
    
    // --- INICIAR EL JUEGO ---
    inicializarJuego();
});