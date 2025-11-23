document.addEventListener('DOMContentLoaded', async() => {

        const responsed = await fetch('/api/user/perfil');
        const user = await responsed.json();
        if(!responsed.ok){
            window.location.href='login.html';
            alert("Debes iniciar sesión");
            return;
        }
        
        alert(`Bienvenido nuevamente ${user.userName}`)
    
    const saldoDisplay = document.getElementById('saldo-display');
    const saldoNavbarDisplay = document.getElementById('navbar-saldo-valor');
    const formDeposito = document.getElementById('form-deposito');
    const formRetiro = document.getElementById('form-retiro');

    
    const confirmModal = document.getElementById('confirm-modal');
    const modalMensaje = document.getElementById('modal-mensaje');
    const btnModalConfirmar = document.getElementById('btn-modal-confirmar');
    const btnModalCancelar = document.getElementById('btn-modal-cancelar');

   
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

    function showModal(mensaje) {
        modalMensaje.textContent = mensaje;
        confirmModal.classList.remove('oculto');
    }
    function hideModal() {
        confirmModal.classList.add('oculto');
    }

    if(btnModalCancelar) {
        btnModalCancelar.addEventListener('click', hideModal);
    }

    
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

        
            showModal(`¿Estás seguro de que quieres depositar $${monto.toLocaleString('es-CL')}?`);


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

                alert('¡Depósito realizado con éxito!'); 
                actualizarSaldosUI(); 
                formDeposito.reset();
                hideModal(); 
            };
        });
    }

    
    if (formRetiro) {
        formRetiro.addEventListener('submit', (event) => {
            event.preventDefault(); 

            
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

          
            showModal(`¿Estás seguro de que quieres retirar $${monto.toLocaleString('es-CL')}?`);
            
           
            btnModalConfirmar.onclick = () => {
                const data = getCasinoData(); 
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
                hideModal(); 
            };
        });
    }

    
    actualizarSaldosUI();
});