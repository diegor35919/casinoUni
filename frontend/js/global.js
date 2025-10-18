document.addEventListener('DOMContentLoaded', () => {

    // Esta función ahora buscará TODOS los lugares donde se muestra el saldo
    function actualizarTodosLosSaldos() {
        // 1. Obtenemos los datos de localStorage
        const data = localStorage.getItem('casinoData');
        const casinoData = data ? JSON.parse(data) : { saldo: 0 };
        const saldoFormateado = casinoData.saldo.toLocaleString('es-CL');

        // 2. Actualizamos el saldo en la Navbar (si existe)
        const saldoNavbarDisplay = document.getElementById('navbar-saldo-valor');
        if (saldoNavbarDisplay) {
            saldoNavbarDisplay.textContent = saldoFormateado;
        }

        // 3. Actualizamos el saldo en la página de Ruleta (si existe)
        const saldoRuletaDisplay = document.getElementById('ruleta-saldo-display');
        if (saldoRuletaDisplay) {
            saldoRuletaDisplay.textContent = saldoFormateado;
        }
        
        // 4. Actualizamos el saldo en la página de Depósito (si existe)
        const saldoDepositoDisplay = document.getElementById('saldo-display');
        if (saldoDepositoDisplay) {
            saldoDepositoDisplay.textContent = saldoFormateado;
        }

        // (Si el saldo aparece en más lugares, solo añade otro bloque "if" aquí)
    }

    // --- EJECUCIÓN ---

    // 1. Actualiza todos los saldos al cargar la página
    actualizarTodosLosSaldos();

    // 2. ¡LA MAGIA! Escucha por cambios en localStorage desde OTRAS pestañas
    // Si haces un depósito en la pestaña "depositar.html", esta función
    // se ejecutará en la pestaña "ruleta.html" y actualizará el saldo.
    window.addEventListener('storage', (event) => {
        // 
        if (event.key === 'casinoData') {
            actualizarTodosLosSaldos();
        }
    });

});