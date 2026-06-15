<template>
  <div class="carrito-container">

    <div v-if="cargando" class="vacio">
      <h2>Cargando tu cesta...</h2>
    </div>

    <template v-else>

      <div class="carrito-header">
        <button class="volver" @click="router.push('/')">← Seguir comprando</button>
        <h1>Tu cesta</h1>
      </div>

      <div v-if="carrito.length" class="carrito-layout">
        <section class="productos">
          <transition-group name="lista" tag="div">
            <div v-for="item in carrito" :key="item.docId" class="producto">
              
              <img :src="item.imagen" :alt="item.nombre" class="img-producto" />

              <div class="info">
                <h3>{{ item.nombre }}</h3>
                <p class="talla">Talla: {{ item.talla }}</p>
              </div>

              <div class="cantidad-box">
                <button class="cantidad-btn" @click="actualizarCantidad(item, -1)">−</button>
                <span>{{ item.cantidad }}</span>
                <button class="cantidad-btn" @click="actualizarCantidad(item, 1)">+</button>
              </div>

              <div class="precio">
                <span>{{ (Number(item.precio) * item.cantidad).toFixed(2) }}€</span>
                <button class="eliminar" @click="eliminarProducto(item)">Eliminar</button>
              </div>
            </div>
          </transition-group>
        </section>

        <aside class="resumen">
          <h2>Resumen</h2>
          <div class="fila"><span>Subtotal</span> <span>{{ totalCarrito }}€</span></div>
          <div class="fila total"><span>Total</span> <span>{{ totalCarrito }}€</span></div>
          <button class="btn-pago" @click="irAPago">Ir al pago</button>
        </aside>
      </div>

      <div v-else class="vacio">
        <h2>Tu cesta está vacía</h2>
        <button class="btn-volver" @click="router.push('/')">Volver a la tienda</button>
      </div>

    </template>

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getAuth } from 'firebase/auth'
import { getFirestore, collection, onSnapshot, doc, updateDoc, deleteDoc } from 'firebase/firestore'
import { onAuthStateChanged } from 'firebase/auth'

const router = useRouter()
const cargando = ref(true)
const auth = getAuth()
const db = getFirestore()
const carrito = ref([])

onMounted(() => {

  const unsubscribeAuth = onAuthStateChanged(auth, (user) => {

    if (!user) {
      carrito.value = []
      cargando.value = false
      return
    }

    const carritoRef = collection(
      db,
      'usuarios',
      user.uid,
      'carrito'
    )

    onSnapshot(carritoRef, (snapshot) => {

      carrito.value = snapshot.docs.map(d => ({
        docId: d.id,
        ...d.data()
      }))

      cargando.value = false

    })

  })

})

const totalCarrito = computed(() => {
  return carrito.value.reduce((total, item) => total + (Number(item.precio) * Number(item.cantidad)), 0).toFixed(2)
})

async function actualizarCantidad(item, cambio) {
  const nuevaCantidad = Number(item.cantidad) + cambio
  const docRef = doc(db, 'usuarios', auth.currentUser.uid, 'carrito', item.docId)
  if (nuevaCantidad <= 0) await deleteDoc(docRef)
  else await updateDoc(docRef, { cantidad: nuevaCantidad })
}

async function eliminarProducto(item) {
  await deleteDoc(doc(db, 'usuarios', auth.currentUser.uid, 'carrito', item.docId))
}

function irAPago() {
  if (carrito.value.length > 0) {
    router.push('/pago')
  } else {
    alert("Tu cesta está vacía")
  }
}
</script>

<style scoped>
.lista-enter-active, .lista-leave-active { transition: all 0.5s ease; }
.lista-enter-from, .lista-leave-to { opacity: 0; transform: translateX(30px); }

.carrito-container { max-width: 1200px; margin: auto; padding: 40px; font-family: Arial, sans-serif; }
.img-producto { width: 80px; height: 80px; object-fit: cover; border-radius: 8px; margin-right: 20px; }
.producto { display: flex; align-items: center; padding: 25px 0; border-bottom: 1px solid #eee; }
.info { flex-grow: 1; }
.carrito-header { margin-bottom: 40px; }
.volver { border: 1px solid #ccc; background: white; padding: 10px 20px; cursor: pointer; }
.carrito-layout { display: grid; grid-template-columns: 1fr 320px; gap: 60px; }
.cantidad-box { display: flex; align-items: center; gap: 10px; margin: 0 40px; }
.cantidad-btn { width: 40px; height: 40px; border: 1px solid #ccc; background: white; cursor: pointer; }
.precio { text-align: right; }
.eliminar { margin-top: 10px; border: none; background: none; color: red; cursor: pointer; }
.resumen { background: #f8f8f8; padding: 30px; height: fit-content; }
.fila { display: flex; justify-content: space-between; margin-bottom: 15px; }
.total { border-top: 1px solid #ddd; padding-top: 20px; font-weight: bold; font-size: 24px; }
.btn-pago { width: 100%; margin-top: 30px; background: black; color: white; border: none; padding: 16px; cursor: pointer; }
.vacio { text-align: center; margin-top: 100px; }
.btn-volver { margin-top: 20px; padding: 15px 30px; background: black; color: white; border: none; cursor: pointer; }

@media(max-width:900px){ .carrito-layout { grid-template-columns: 1fr; } }
</style>