/*
  VERSIÓN MODIFICADA Y CORREGIDA POR GEMINI
  - Unifica localStorage para usar 'casinoData'
  - Muestra historial de transacciones (depósitos/retiros)
  - Muestra historial de apuestas (ruleta)
*/
document.addEventListener('DOMContentLoaded', function() {
    console.log("¡Página de perfil cargada!");

    // --- FUNCIONES UNIFICADAS DE LOCALSTORAGE ---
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

    // --- ELEMENTOS DEL DOM ---
    const saldoDisplay = document.querySelector('#saldo-perfil');
    // Asumimos que hay dos tablas ahora, una para transacciones y otra para apuestas
    const historialTransaccionesBody = document.querySelector('#historial-transacciones-body');
    const historialApuestasBody = document.querySelector('#historial-apuestas-body');

    // --- FUNCIÓN PRINCIPAL PARA CARGAR Y MOSTRAR DATOS ---
    function cargarDatosDelPerfil() {
        const data = getCasinoData(); // <-- MODIFICADO: Lee el objeto unificado

        // 1. Cargar el Saldo
        saldoDisplay.textContent = `$${data.saldo.toLocaleString('es-CL')}`;

        // 2. Cargar el Historial de Transacciones (Depósitos/Retiros)
        if (historialTransaccionesBody) {
            historialTransaccionesBody.innerHTML = ''; // Limpiar tabla
            if (data.transacciones.length === 0) {
                historialTransaccionesBody.innerHTML = '<tr><td colspan="3">No hay depósitos o retiros.</td></tr>';
            } else {
                data.transacciones.slice().reverse().forEach(tx => {
                    const fecha = new Date(tx.fecha).toLocaleDateString('es-CL');
                    const tipo = tx.tipo === 'deposito' ? 'Depósito' : 'Retiro';
                    const montoClase = tx.tipo === 'deposito' ? 'ganancia' : 'perdida';
                    const montoTexto = `${tx.tipo === 'deposito' ? '+' : '-'} $${tx.monto.toLocaleString('es-CL')}`;
                    
                    const fila = `
                        <tr>
                            <td>${fecha}</td>
                            <td>${tipo}</td>
                            <td class="${montoClase}">${montoTexto}</td>
                        </tr>
                    `;
                    historialTransaccionesBody.innerHTML += fila;
                });
            }
        }

        // 3. Cargar el Historial de Apuestas (Ruleta)
        if (historialApuestasBody) {
            const historial = data.historialApuestas || [];
            historialApuestasBody.innerHTML = ''; // Limpiar tabla

            if (historial.length === 0) {
                historialApuestasBody.innerHTML = '<tr><td colspan="4">No hay apuestas recientes.</td></tr>';
                return;
            }

            historial.slice().reverse().forEach(registro => {
                const fecha = new Date(registro.fecha).toLocaleDateString('es-CL');
                const gananciaNeta = registro.gananciaNeta;
                let tipo = '';
                let montoClase = '';
                let montoTexto = '';

                if (gananciaNeta > 0) {
                    tipo = 'Ganancia Ruleta';
                    montoClase = 'ganancia';
                    montoTexto = `+ $${gananciaNeta.toLocaleString('es-CL')}`;
                } else if (gananciaNeta < 0) {
                    tipo = 'Apuesta Ruleta';
                    montoClase = 'perdida';
                    montoTexto = `- $${Math.abs(gananciaNeta).toLocaleString('es-CL')}`;
                } else {
                    tipo = 'Apuesta Recuperada';
                    montoClase = 'neutral';
                    montoTexto = '$0';
                }
                const resultado = `Salió el ${registro.numeroGanador}`;
                const fila = `
                    <tr>
                        <td>${fecha}</td>
                        <td>${tipo}</td>
                        <td class="${montoClase}">${montoTexto}</td>
                        <td>${resultado}</td>
                    </tr>
                `;
                historialApuestasBody.innerHTML += fila;
            });
        }
    }

    // --- INICIAR LA CARGA DE DATOS ---
    cargarDatosDelPerfil();
});