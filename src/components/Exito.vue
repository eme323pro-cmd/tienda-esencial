<template>
  <div class="exito-container">
    <div class="mensaje-box">
      <div class="icono-check">✓</div>
      <h1>¡Pedido confirmado!</h1>
      <p>Gracias por tu compra. Hemos recibido tu pedido y estamos trabajando en él.</p>
      <button class="btn-inicio" @click="router.push('/')">Volver a la tienda</button>
    </div>
  </div>
</template>

<script setup>

import { useRouter } from 'vue-router'


const router = useRouter()
</script>

<style scoped>
.exito-container { display: flex; justify-content: center; align-items: center; min-height: 80vh; text-align: center; padding: 20px; }
.mensaje-box { max-width: 500px; }
.icono-check { font-size: 60px; color: #27ae60; margin-bottom: 20px; }
h1 { font-size: 40px; margin-bottom: 15px; }
p { color: #666; margin-bottom: 30px; font-size: 18px; }
.btn-inicio { padding: 15px 40px; background: black; color: white; border: none; cursor: pointer; font-weight: bold; }
</style>