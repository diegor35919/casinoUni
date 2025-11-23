document.addEventListener('DOMContentLoaded', async()=>{
    const responsed = await fetch('/api/user/perfil');
    if(responsed.ok){
        alert("Ya tienes una sesión activa. Redirigiendo...");
        window.location.href='index.html';
    }
});

const loginForm = document.getElementById('form-login');




loginForm.addEventListener('submit', async (e) =>{
    e.preventDefault();

    const email = document.getElementById('emailLogin').value;
    const password = document.getElementById('passwordLogin').value;
    try{
        const response = await fetch('api/auth/login',{
        method:'POST',
        headers:{'content-Type': 'application/json'},
        body: JSON.stringify({email,password})
        });

        const data = await response.json();

        if(response.ok){
            alert(`Bienvenido nuevamente ${data.User.name}` );
            window.location.href= 'index.html';
        }
        else{
            alert(data.message || 'Error desconocido al iniciar sesión');
        }
    }

    catch(error){
        console.log("ERROR", error.message);
        alert("ERROR EN EL SERVIDOR")
    }
    
})