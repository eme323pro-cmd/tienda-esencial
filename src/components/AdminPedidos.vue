<template>
  <div class="pedidos-container">
    <header class="header-pedidos">
      <h1>Panel de Administración</h1>
      <p>Todos los pedidos de la tienda</p>
    </header>

    <div v-if="cargando" class="skeleton-grid">
      <div v-for="n in 3" :key="n" class="skeleton-card"></div>
    </div>

    <div v-else-if="pedidos.length > 0" class="lista-pedidos">
      <div v-for="pedido in pedidos" :key="pedido.id" class="pedido-card">
        <div class="card-top">
          <div class="info-pedido">
            <span class="pedido-id">#{{ pedido.id.slice(-6).toUpperCase() }}</span>
            <span class="pedido-fecha">{{ formatearFecha(pedido.fecha) }}</span>
            <span class="pedido-user" style="display:block; font-size: 0.8rem; color: #555;">
              Cliente: {{ pedido.datos?.nombre }}
            </span>
          </div>
          <div class="estado-tag" :class="pedido.estado.toLowerCase()">
            {{ pedido.estado }}
          </div>
        </div>
        
        <div class="card-bottom">
          <div class="total-box">
            <span class="label">Total pagado</span>
            <span class="valor">{{ pedido.total }}€</span>
          </div>
          <button class="btn-detalle" @click="router.push('/pedido/' + pedido.id)">
            Ver detalles
          </button>
        </div>
      </div>
    </div>

    <div v-else class="vacio">
      <h3>No hay pedidos realizados aún.</h3>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getAuth } from 'firebase/auth'
import { getFirestore, collection, query, getDocs, orderBy } from 'firebase/firestore'

const router = useRouter()
const db = getFirestore()
const auth = getAuth()

const pedidos = ref([])
const cargando = ref(true)

// Lista de emails autorizados para ver el panel
const ADMIN_EMAILS = ['emeterio@gmail.com'] 

onMounted(async () => {
  const user = auth.currentUser

  if (!user || !ADMIN_EMAILS.includes(user.email)) {
    router.push('/')
    return
  }

  try {
    const q = query(
      collection(db, "pedidos"), 
      orderBy("fecha", "desc")
    )
    const snap = await getDocs(q)
    pedidos.value = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }))
  } catch (error) {
    console.error("Error cargando pedidos:", error)
  } finally {
    cargando.value = false
  }
})

const formatearFecha = (timestamp) => {
  if (!timestamp) return 'Fecha no disponible'
  return new Date(timestamp.seconds * 1000).toLocaleDateString()
}
</script>

<style scoped>
.pedidos-container { max-width: 600px; margin: 80px auto; padding: 20px; font-family: 'Inter', sans-serif; }
.header-pedidos { margin-bottom: 40px; }
.header-pedidos h1 { font-size: 2.5rem; letter-spacing: -1px; }

.pedido-card { background: #fff; border: 1px solid #e5e5e5; border-radius: 16px; padding: 24px; margin-bottom: 20px; transition: all 0.3s ease; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); }
.pedido-card:hover { transform: translateY(-4px); border-color: #000; box-shadow: 0 10px 15px -3px rgba(0,0,0,0.1); }
.card-top { display: flex; justify-content: space-between; align-items: start; margin-bottom: 20px; }
.pedido-id { font-weight: 700; font-size: 1.1rem; display: block; }
.pedido-fecha { color: #888; font-size: 0.9rem; }
.estado-tag { padding: 4px 12px; border-radius: 6px; font-size: 0.75rem; text-transform: uppercase; font-weight: 700; background: #f0f0f0; }
.estado-tag.confirmado { background: #e7fcf0; color: #00875a; }

.card-bottom { display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #f0f0f0; padding-top: 20px; }
.total-box .label { display: block; font-size: 0.75rem; color: #888; }
.total-box .valor { font-weight: 700; font-size: 1.2rem; }
.btn-detalle { background: #000; color: #fff; padding: 10px 20px; border-radius: 8px; font-size: 0.9rem; font-weight: 500; }
</style>