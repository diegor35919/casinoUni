document.addEventListener('DOMContentLoaded', async()=>{
    const responsed = await fetch('/api/user/perfil');
    if(responsed.ok){
        alert("Ya tienes una sesión activa. Redirigiendo...");
        window.location.href='index.html';
    }
});

const resgisterForm = document.getElementById('form-registro');



document.addEventListener('DOMContentLoaded', async()=>{
    const responsed = await fetch('/api/user/perfil');
    if(responsed.ok){
        alert("Ya tienes una sesión activa. Redirigiendo...");
        window.location.href='index.html';
    }
});




resgisterForm.addEventListener('submit', async (e) =>{
    e.preventDefault(); //Evita el comportamiento predeterminado del envio del formulario, 
    // por lo que tendre dominio completo de lo que ocurrira con el
    const name= document.getElementById('nombres').value;
    const userName =document.getElementById('usuario').value;
    const email=document.getElementById('emailRegister').value;
    const password= document.getElementById('passwordRegister').value;
    const birthDate=document.getElementById('cumpleanios').value;


    try{
        const response= await fetch('api/auth/register',{
        method: 'POST',
        headers:{
            'Content-Type':'application/json'
        },
        body:JSON.stringify({
            name,email,password,birthDate,userName
        })
        });

        const data = await response.json();

        if(response.ok){
            alert('¡Registro exitoso!, puedes iniciar sesión');
            window.location.href = 'index.html';
        }
        else{
            alert(data.message || 'ERROR AL REGISTRARSE')
        }
    }

    catch(error){
        console.error('ERROR', error.message);
        alert('ERROR EN EL SERVIDOR');
    }
    
});