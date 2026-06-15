<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getFirestore, doc, getDoc, updateDoc } from 'firebase/firestore'

const route = useRoute()
const router = useRouter()
const db = getFirestore()

const producto = ref(null)
const cargando = ref(true)

onMounted(async () => {
  const docRef = doc(db, 'productos', route.params.id)
  const docSnap = await getDoc(docRef)
  
  if (docSnap.exists()) {
    producto.value = { id: docSnap.id, ...docSnap.data() }
  } else {
    alert("Producto no encontrado")
    router.push('/')
  }
  cargando.value = false
})

async function guardarCambios() {
  try {
    const docRef = doc(db, 'productos', producto.value.id)
    await updateDoc(docRef, {
      nombre: producto.value.nombre,
      precio: Number(producto.value.precio),
      descripcion: producto.value.descripcion,
      categoria: producto.value.categoria,
      stock: producto.value.stock
    })
    router.push('/')
  } catch (error) {
    alert("Error al actualizar: " + error.message)
  }
}
</script>

<template>
  <div v-if="cargando">Cargando...</div>
  <div v-else class="admin-container">
    <h1>Editar Producto</h1>
    <form @submit.prevent="guardarCambios" class="formulario-admin">
      <div class="input-group">
        <label>Nombre</label>
        <input v-model="producto.nombre" type="text" required>
      </div>

      <div class="input-group">
        <label>Categoría</label>
        <select v-model="producto.categoria" required>
          <option value="Camisetas">Camisetas</option>
          <option value="Pantalones">Pantalones</option>
          <option value="Sudaderas">Sudaderas</option>
        </select>
      </div>

      <div class="input-group">
        <label>Precio</label>
        <input v-model="producto.precio" type="number" step="0.01" required>
      </div>
      <div class="input-group">
        <label>Descripción</label>
        <textarea v-model="producto.descripcion" rows="3"></textarea>
      </div>
      
      <div class="stock-seccion">
        <h3>Stock disponible</h3>
        <div class="stock-grid">
          <div v-for="(cantidad, talla) in producto.stock" :key="talla" class="stock-card">
            <label>{{ talla }}</label>
            <input v-model="producto.stock[talla]" type="number">
          </div>
        </div>
      </div>

      <button type="submit" class="btn-publicar">GUARDAR CAMBIOS</button>
    </form>
  </div>
</template>

<style scoped>

.admin-container { 
  max-width: 600px; 
  margin: 60px auto; 
  padding: 40px; 
  background: #fff;
  border: 1px solid #eee;
  border-radius: 20px;
  box-shadow: 0 10px 25px rgba(0,0,0,0.03);
}

h1 { font-size: 1.8rem; margin-bottom: 30px; letter-spacing: -0.5px; }

.formulario-admin { display: flex; flex-direction: column; gap: 24px; }

.input-group { display: flex; flex-direction: column; gap: 8px; }
.input-group label { font-size: 0.85rem; font-weight: 600; color: #666; text-transform: uppercase; }

input, textarea, select { 
  padding: 14px; 
  border: 1px solid #e0e0e0; 
  border-radius: 10px; 
  font-family: 'Inter', sans-serif;
  font-size: 1rem;
  transition: border 0.3s;
}

input:focus, textarea:focus, select:focus { 
  outline: none; 
  border-color: #000; 
}

.stock-seccion { 
  background: #f9f9f9; 
  padding: 20px; 
  border-radius: 12px; 
}

.stock-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 15px;
  margin-top: 10px;
}

.stock-card { display: flex; flex-direction: column; gap: 5px; }
.stock-card label { font-size: 0.75rem; text-align: center; }

.btn-publicar { 
  background: #000; 
  color: #fff; 
  padding: 16px; 
  border-radius: 10px; 
  font-weight: 700;
  border: none; 
  cursor: pointer; 
  margin-top: 10px;
  transition: background 0.3s;
}
.btn-publicar:hover { background: #333; }


.stock-card input {
  width: 100%;
  box-sizing: border-box; 
}
</style>