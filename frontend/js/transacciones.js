/*
  VERSIÓN MODIFICADA POR GEMINI
  - Reemplaza el confirm() nativo por un modal HTML personalizado.
*/
document.addEventListener('DOMContentLoaded', () => {

    // --- 1. REFERENCIAS A ELEMENTOS ---
    const saldoDisplay = document.getElementById('saldo-display');
    const saldoNavbarDisplay = document.getElementById('navbar-saldo-valor');
    const formDeposito = document.getElementById('form-deposito');
    const formRetiro = document.getElementById('form-retiro');

    // --- NUEVAS REFERENCIAS AL MODAL DE CONFIRMACIÓN ---
    const confirmModal = document.getElementById('confirm-modal');
    const modalMensaje = document.getElementById('modal-mensaje');
    const btnModalConfirmar = document.getElementById('btn-modal-confirmar');
    const btnModalCancelar = document.getElementById('btn-modal-cancelar');

    // --- 2. FUNCIONES DE LOCALSTORAGE (Sin cambios) ---
    function getCasinoData() {
        const data = localStorage.getItem('casinoData');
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

    // --- 3. FUNCIONES DE UI (Actualizadas) ---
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

    // --- NUEVAS FUNCIONES PARA MOSTRAR/OCULTAR EL MODAL ---
    function showModal(mensaje) {
        modalMensaje.textContent = mensaje;
        confirmModal.classList.remove('oculto');
    }
    function hideModal() {
        confirmModal.classList.add('oculto');
    }

    // Asignamos el evento al botón de cancelar (solo necesita hacer esto)
    if(btnModalCancelar) {
        btnModalCancelar.addEventListener('click', hideModal);
    }

    // --- 4. LÓGICA DE DEPÓSITO (Refactorizada) ---
    if (formDeposito) {
        formDeposito.addEventListener('submit', (event) => {
            event.preventDefault(); // Prevenir recarga

            // Captura y validación de datos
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

            // --- LÓGICA DEL MODAL (REEMPLAZA A confirm()) ---
            // 1. Mostramos el modal con el mensaje
            showModal(`¿Estás seguro de que quieres depositar $${monto.toLocaleString('es-CL')}?`);

            // 2. Asignamos la lógica al botón "Confirmar"
            // Usamos .onclick para sobrescribir cualquier evento anterior
            btnModalConfirmar.onclick = () => {
                const data = getCasinoData();
                data.saldo += monto;
                data.transacciones.push({
                    tipo: 'deposito',
                    monto: monto,
                    titular: nombre,
                    fecha: new Date().toISOString()
                });
                saveCasinoData(data);

                alert('¡Depósito realizado con éxito!'); // Puedes reemplazar esto también si quieres
                actualizarSaldosUI(); 
                formDeposito.reset();
                hideModal(); // Ocultamos el modal al terminar
            };
        });
    }

    // --- 5. LÓGICA DE RETIRO (Refactorizada) ---
    if (formRetiro) {
        formRetiro.addEventListener('submit', (event) => {
            event.preventDefault(); // Prevenir recarga

            // Captura y validación de datos
            const nombre = document.getElementById('ret-nombre').value.trim();
            const banco = document.getElementById('ret-banco').value;
            const monto = parseInt(document.getElementById('ret-monto').value, 10);
            const data = getCasinoData();

            if (data.estadoJuego === 'girando') {
                alert('Error: No puedes retirar dinero mientras la ruleta está girando.');
                return;
            }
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

            // --- LÓGICA DEL MODAL (REEMPLAZA A confirm()) ---
            // 1. Mostramos el modal con el mensaje
            showModal(`¿Estás seguro de que quieres retirar $${monto.toLocaleString('es-CL')}?`);
            
            // 2. Asignamos la lógica al botón "Confirmar"
            btnModalConfirmar.onclick = () => {
                const data = getCasinoData(); // Volvemos a leer por seguridad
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
                hideModal(); // Ocultamos el modal al terminar
            };
        });
    }

    // --- 6. CARGA INICIAL ---
    actualizarSaldosUI();
});