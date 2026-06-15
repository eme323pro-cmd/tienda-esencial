<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth'
import { getFirestore, doc, setDoc } from 'firebase/firestore' // Importamos Firestore

const nombre = ref('')
const email = ref('')
const password = ref('')
const router = useRouter()
const auth = getAuth()
const db = getFirestore() 

async function registrarUsuario() {
  try {

    const credencial = await createUserWithEmailAndPassword(auth, email.value, password.value)
    
    await setDoc(doc(db, "usuarios", credencial.user.uid), {
      nombre: nombre.value,
      email: email.value,
      rol: 'cliente', 
      cesta: [],      
      pedidos: []     
    })

    alert("¡Cuenta creada con éxito!")
    router.push('/login') 
  } catch (error) {
    alert("Error al registrar: " + error.message)
  }
}
</script>

<template>
  <div class="contenedor-login">
    <div class="tarjeta-login">
      <h2>Crear cuenta</h2>
      <p>Regístrate para realizar tus compras en Esencial</p>

      <div class="campo">
        <label>Correo electrónico</label>
        <input type="email" v-model="email" placeholder="tu@correo.com">
      </div>

      <div class="campo">
        <label>Contraseña</label>
        <input type="password" v-model="password" placeholder="Mínimo 6 caracteres">
      </div>

      <button class="boton-entrar" @click="registrarUsuario">
        Registrarse
      </button>

      <router-link to="/login" class="enlace-volver">
        ¿Ya tienes cuenta? Inicia sesión
      </router-link>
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
  border: 1px solid #ddd;
  padding: 40px;
  border-radius: 10px;
  width: 100%;
  max-width: 350px;
  text-align: center;
  box-shadow: 0px 4px 10px rgba(0, 0, 0, 0.05);
}

.campo {
  text-align: left;
  margin-bottom: 20px;
}

label {
  display: block;
  margin-bottom: 5px;
  font-weight: bold;
  font-size: 14px;
}

input {
  width: 100%;
  padding: 10px;
  border: 1px solid #ccc;
  border-radius: 5px;
  box-sizing: border-box;
}

.boton-entrar {
  width: 100%;
  padding: 12px;
  background-color: #000;
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  margin-bottom: 20px;
}

.enlace-volver {
  display: block;
  font-size: 13px;
  color: #666;
  text-decoration: none;
}
</style>