/*
  VERSIÓN MODIFICADA POR GEMINI
  - Incluye bloqueo de retiro si 'estadoJuego' es 'girando'
*/
document.addEventListener('DOMContentLoaded', () => {

    // --- REFERENCIAS A ELEMENTOS ---
    const saldoDisplay = document.getElementById('saldo-display');
    const saldoNavbarDisplay = document.getElementById('navbar-saldo-valor');
    const formDeposito = document.getElementById('form-deposito');
    const formRetiro = document.getElementById('form-retiro');

    // --- FUNCIONES DE LOCALSTORAGE (Unificadas) ---
    function getCasinoData() {
        const data = localStorage.getItem('casinoData');
        return data ? JSON.parse(data) : { 
            saldo: 1000, // Saldo inicial consistente
            transacciones: [], 
            historialNumeros: [], 
            historialApuestas: [],
            estadoJuego: 'listo'
        };
    }

    function saveCasinoData(data) {
        localStorage.setItem('casinoData', JSON.stringify(data));
    }

    // --- FUNCIÓN DE UI (Unificada) ---
    function actualizarSaldosUI() {
        const data = getCasinoData();
        const saldoFormateado = data.saldo.toLocaleString('es-CL');
        if (saldoDisplay) {
            saldoDisplay.textContent = saldoFormateado;
        }
        if (saldoNavbarDisplay) {
            saldoNavbarDisplay.textContent = saldoFormateado;
        }
    }

    // --- LÓGICA DE DEPÓSITO ---
    if (formDeposito) {
        formDeposito.addEventListener('submit', (event) => {
            event.preventDefault();
            const nombre = document.getElementById('dep-nombre').value.trim();
            const monto = parseInt(document.getElementById('dep-monto').value, 10);
            
            if (!nombre || !document.getElementById('dep-tarjeta').value || !document.getElementById('dep-exp').value || !document.getElementById('dep-cvv').value) {
                alert('Error: Todos los campos son obligatorios.');
                return;
            }
            if (isNaN(monto) || monto <= 0) {
                alert('Error: El monto debe ser un número positivo.');
                return;
            }

            const confirmado = confirm(`¿Estás seguro de que quieres depositar $${monto.toLocaleString('es-CL')}?`);

            if (confirmado) {
                const data = getCasinoData();
                data.saldo += monto;
                data.transacciones.push({
                    tipo: 'deposito',
                    monto: monto,
                    titular: nombre,
                    fecha: new Date().toISOString()
                });
                saveCasinoData(data);
                alert('¡Depósito realizado con éxito!');
                actualizarSaldosUI(); 
                formDeposito.reset();
            }
        });
    }

    // --- LÓGICA DE RETIRO (CON BLOQUEO) ---
    if (formRetiro) {
        formRetiro.addEventListener('submit', (event) => {
            event.preventDefault();
            const nombre = document.getElementById('ret-nombre').value.trim();
            const banco = document.getElementById('ret-banco').value;
            const monto = parseInt(document.getElementById('ret-monto').value, 10);
            const data = getCasinoData();

            // --- ¡¡NUEVA VALIDACIÓN DE ESTADO DE JUEGO!! ---
            if (data.estadoJuego === 'girando') {
                alert('Error: No puedes retirar dinero mientras la ruleta está girando.');
                return;
            }
            // --- FIN DE LA VALIDACIÓN ---

            if (!nombre || !document.getElementById('ret-cuenta').value || !banco) {
                alert('Error: Todos los campos son obligatorios.');
                return;
            }
            if (isNaN(monto) || monto <= 0) {
                alert('Error: El monto debe ser un número positivo.');
                return;
            }
            if (monto > data.saldo) {
                alert('Error: No tienes saldo suficiente para este retiro.');
                return;
            }

            const confirmado = confirm(`¿Estás seguro de que quieres retirar $${monto.toLocaleString('es-CL')}?`);

            if (confirmado) {
                data.saldo -= monto;
                data.transacciones.push({
                    tipo: 'retiro',
                    monto: monto,
                    titular: nombre,
                    banco: banco,
                    fecha: new Date().toISOString()
                });
                saveCasinoData(data);
                alert('¡Retiro realizado con éxito!');
                actualizarSaldosUI(); 
                formRetiro.reset();
            }
        });
    }

    // --- CARGA INICIAL ---
    actualizarSaldosUI();
});