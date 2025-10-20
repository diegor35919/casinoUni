document.addEventListener('DOMContentLoaded', () => {

    function actualizarTodosLosSaldos() {
        const data = localStorage.getItem('casinoData');
        const casinoData = data ? JSON.parse(data) : { saldo: 0 };
        const saldoFormateado = casinoData.saldo.toLocaleString('es-CL');

        const saldoNavbarDisplay = document.getElementById('navbar-saldo-valor');
        if (saldoNavbarDisplay) {
            saldoNavbarDisplay.textContent = saldoFormateado;
        }

        const saldoRuletaDisplay = document.getElementById('ruleta-saldo-display');
        if (saldoRuletaDisplay) {
            saldoRuletaDisplay.textContent = saldoFormateado;
        }
        
        const saldoDepositoDisplay = document.getElementById('saldo-display');
        if (saldoDepositoDisplay) {
            saldoDepositoDisplay.textContent = saldoFormateado;
        }

    }

    

   
    actualizarTodosLosSaldos();

    window.addEventListener('storage', (event) => {
        // 
        if (event.key === 'casinoData') {
            actualizarTodosLosSaldos();
        }
    });

});