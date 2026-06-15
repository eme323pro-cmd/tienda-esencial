<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { getAuth, signInWithEmailAndPassword, signInWithPopup,GoogleAuthProvider,createUserWithEmailAndPassword } from 'firebase/auth'


const email = ref('');
const password = ref('');

const emit = defineEmits(['usuarioLogueado']);
const auth = getAuth();
const provider = new GoogleAuthProvider();
const router = useRouter()

async function entrarConEmail() {
    try {
        const resultado = await signInWithEmailAndPassword(auth, email.value, password.value)
    
        const user = resultado.user;
        
        router.push('/') 
    } catch (error) {
        alert("Error: " + error.message)
    }
}

async function entrarConGoogle(){
    signInWithPopup(auth, provider)
    .then((result) => {
        const user = result.user;
        emit('usuarioLogueado', user);
        router.push('/');
    })
    .catch((error) => {
        console.log("Error al iniciar sesión: ", error.message);
    });
}
</script>

<template>
    <div class="contenedor-login">
        <div class="tarjeta-login">
            <h2>Identificarse</h2>
            <p>Introduce tus datos para acceder a Esencial</p>

            <div class="campo">
                <label>Correo electrónico</label>
                <input type="email" v-model="email" placeholder="marcos@gamil.com">
            </div>
            <div class="campo">
                <label>Contraseña</label>
                <input type="password" v-model="password" placeholder="Tu contraseña">
            </div>

            <div class="grupo-botones-principales">
                <button class="boton-entrar" @click="entrarConEmail">
                    Entrar
                </button>

                <router-link to="/registro" class="enlace-boton">
                    <button class="boton-registro">Crear cuenta</button>
                </router-link>
            </div>

            <div class="separador">o</div>

            <button class="boton-google" @click="entrarConGoogle">
                <img src="https://fonts.gstatic.com/s/i/productlogos/googleg/v6/24px.svg" class="google-icon">
                <span>Entrar con Google</span>
            </button>

            <router-link to="/" class="enlace-volver">Volver al inicio</router-link>
        </div>
    </div>
</template>

<style scoped>
.contenedor-login {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 80vh;
}

.tarjeta-login {
  width: 100%;
  max-width: 350px;
  padding: 40px;
  background-color: white;
  border: 1px solid #ddd;
  border-radius: 10px;
  text-align: center;
  box-shadow: 0px 4px 10px rgba(0, 0, 0, 0.05);
}

.campo {
  text-align: left;
  margin-bottom: 20px;
}

label {
  display: block;
  font-size: 14px;
  font-weight: bold;
  margin-bottom: 5px;
}

input {
  width: 100%;
  padding: 10px;
  border: 1px solid #ccc;
  border-radius: 5px;
  box-sizing: border-box; 
}

.grupo-botones-principales {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}

.enlace-boton {
  flex: 1;
  text-decoration: none;
}

.boton-entrar {
  flex: 1;
  padding: 12px;
  background-color: #000;
  color: white;
  border: none;
  border-radius: 5px;
  font-weight: bold;
  cursor: pointer;
}

.boton-registro {
  width: 100%;
  padding: 12px;
  background-color: #fff;
  color: #000;
  border: 1px solid #000;
  border-radius: 5px;
  font-weight: bold;
  cursor: pointer;
}

.boton-registro:hover {
  background-color: #f5f5f5;
}

.separador {
  margin: 25px 0;
  border-top: 1px solid #eee;
  position: relative;
}

.separador::before {
  content: "o";
  position: absolute;
  top: -12px;
  left: 50%;
  transform: translateX(-50%);
  background: white;
  padding: 0 10px;
  color: #888;
  font-size: 14px;
}

.boton-google {
  width: 100%;
  display: flex;
  align-items: center;   
  justify-content: center; 
  gap: 12px;              
  padding: 12px;
  background-color: #ffffff;
  color: #3c4043;        
  border: 1px solid #dadce0;
  border-radius: 4px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s; 
}

.boton-google:hover {
  background-color: #f8f9fa;
  border-color: #d2d2d2;
}

.google-icon {
  width: 18px;            
  height: 18px;
}

.enlace-volver {
  display: block;
  margin-top: 25px;
  font-size: 13px;
  color: #666;
  text-decoration: none;
}

.enlace-volver:hover {
  text-decoration: underline;
}
</style>