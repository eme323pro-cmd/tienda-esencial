<template>
  <div class="detalle-wrapper" v-if="pedido">
    <div class="header-detalle">
      <button class="btn-volver" @click="router.back()">← Volver</button>
      <h1>Pedido #{{ id.slice(-6).toUpperCase() }}</h1>
    </div>

    <div class="grid-layout">
      <div class="columna-productos">
        <div v-for="producto in pedido.productos" :key="producto.id" class="item-producto">
          <img :src="producto.imagen" :alt="producto.nombre" class="img-producto">
          <div class="info-producto">
            <h3>{{ producto.nombre }}</h3>
            <p>Talla: {{ producto.talla }}</p>
            <p class="cantidad">Cantidad: x{{ producto.cantidad }}</p>
            <span class="precio">{{ producto.precio }}€</span>
          </div>
        </div>
      </div>

      <div class="columna-datos">
        <div class="card-info">
          <h3>Envío</h3>
          <p><strong>{{ pedido.datos.nombre }}</strong></p>
          <p>{{ pedido.datos.direccion }}</p>
          <p>{{ pedido.datos.ciudad }}</p>
        </div>
        
        <div class="resumen-final">
          <div class="fila"><span>Subtotal</span> <span>{{ pedido.total }}€</span></div>
          <div class="fila total"><span>Total</span> <span>{{ pedido.total }}€</span></div>
        </div>
      </div>
    </div>
  </div>
  <div v-else class="cargando-estado">Cargando detalles del pedido...</div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getFirestore, doc, getDoc } from 'firebase/firestore'

const route = useRoute()
const router = useRouter()
const db = getFirestore()
const id = route.params.id
const pedido = ref(null)

onMounted(async () => {
  const docRef = doc(db, "pedidos", id)
  const snap = await getDoc(docRef)
  if (snap.exists()) {
    pedido.value = snap.data()
  }
})
</script>

<style scoped>
.detalle-wrapper { max-width: 900px; margin: 40px auto; padding: 20px; font-family: sans-serif; }
.header-detalle { margin-bottom: 30px; }
.btn-volver { background: none; border: none; cursor: pointer; color: #666; margin-bottom: 10px; }

.grid-layout { display: grid; grid-template-columns: 2fr 1fr; gap: 40px; }

.item-producto { display: flex; align-items: center; gap: 20px; margin-bottom: 20px; border-bottom: 1px solid #eee; padding-bottom: 20px; }
.img-producto { width: 80px; height: 80px; object-fit: cover; border-radius: 8px; }
.info-producto h3 { margin: 0; font-size: 1rem; }

.card-info { background: #f9f9f9; padding: 20px; border-radius: 12px; margin-bottom: 20px; }
.resumen-final { border-top: 2px solid #000; padding-top: 20px; }
.fila { display: flex; justify-content: space-between; margin-bottom: 10px; }
.total { font-weight: bold; font-size: 1.2rem; }

.cantidad { font-size: 0.85rem; color: #666; margin: 4px 0; }
.total-valor { font-weight: 800; font-size: 1.2rem; }
.precio { font-weight: 700; color: #000; display: block; margin-top: 5px; }
</style>