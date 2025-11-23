document.addEventListener('DOMContentLoaded', async () => {
    
    // 1. OBTENER DATOS DEL PERFIL
    try {
        const response = await fetch('/api/user/perfil');

        // Si no está autorizado (no hay token o expiró), mandarlo al login
        if (!response.ok) {
            alert("Por favor inicia sesión")
            window.location.href = 'login.html';
            return;
        }

        const user = await response.json();

        // 2. MOSTRAR DATOS EN EL HTML
        // Usamos los IDs que acabamos de poner en el HTML
        
        // Muestra el userName (o user.name si prefieres el nombre real)
        const usuarioElement = document.getElementById('display-usuario');
        if(usuarioElement) usuarioElement.textContent = user.userName;

        const emailElement = document.getElementById('display-email');
        if(emailElement) emailElement.textContent = user.email;

        const saldoElement = document.getElementById('saldo-perfil');
        if(saldoElement) saldoElement.textContent = `$ ${user.balance}`;

    } catch (error) {
        console.error("Error al cargar el perfil:", error);
        // Si hay error de conexión, mejor sacarlo al login por seguridad
        window.location.href = 'login.html';
    }

    // 3. LOGICA DE CERRAR SESIÓN
    const btnLogout = document.getElementById('btn-logout');
    
    if (btnLogout) {
        btnLogout.addEventListener('click', async (e) => {
            e.preventDefault(); // Evita que el enlace recargue la página

            try {
                // Avisamos al backend que borre la cookie
                await fetch('/api/user/logout', { method: 'POST' });
                
                // Redirigimos al usuario
                alert("Has cerrado sesión correctamente.");
                window.location.href = 'login.html';
            } catch (error) {
                console.error("Error al cerrar sesión:", error);
            }
        });
    }
});