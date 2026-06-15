<script setup>
import { ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { getFirestore, collection, addDoc } from 'firebase/firestore'
import { supabase } from '../supabaseClient'

const router = useRouter()
const db = getFirestore()

const nombre = ref('')
const precio = ref(null)
const categoria = ref('Camisetas')
const descripcion = ref('')
const tallasInput = ref('S, M, L, XL') 
const imagenArchivo = ref(null)

const stockMap = ref({})
const subiendo = ref(false)

const generarMatrizStock = () => {
  const tallas = tallasInput.value.split(',').map(t => t.trim().toUpperCase()).filter(t => t !== '')
  const nuevoStockMap = {}
  
  tallas.forEach(talla => {
    nuevoStockMap[talla] = stockMap.value[talla] !== undefined ? stockMap.value[talla] : 10
  });
  
  stockMap.value = nuevoStockMap
}

watch(tallasInput, generarMatrizStock, { immediate: true })

const handleFileChange = (e) => {
  if (e.target.files && e.target.files[0]) {
    imagenArchivo.value = e.target.files[0]
  }
}

const publicarProducto = async () => {
  if (!nombre.value || !precio.value || !imagenArchivo.value) {
    alert('Por favor, rellena los campos obligatorios (*)')
    return
  }

  subiendo.value = true

  try {
    const nombreUnicoImg = `${Date.now()}_${imagenArchivo.value.name}`
    const { data: storageData, error: storageError } = await supabase.storage
      .from('imagenes-productos')
      .upload(nombreUnicoImg, imagenArchivo.value)

    if (storageError) throw storageError

    const { data: urlData } = supabase.storage
      .from('imagenes-productos')
      .getPublicUrl(nombreUnicoImg)

    const urlImagen = urlData.publicUrl

    const listaTallas = tallasInput.value.split(',').map(t => t.trim().toUpperCase()).filter(t => t !== '')

    const stockFinal = {}
    for (const key in stockMap.value) {
      stockFinal[key] = parseInt(stockMap.value[key]) || 0
    }

    await addDoc(collection(db, 'productos'), {
      nombre: nombre.value,
      precio: Number(precio.value),
      categoria: categoria.value,
      descripcion: descripcion.value,
      imagen: urlImagen,
      tallas: listaTallas,
      stock: stockFinal, 
      fechaCreacion: new Date()
    })

    router.push('/')

  } catch (error) {
    console.error('Error completo del proceso:', error)
    alert(`Error al publicar producto: ${error.message || error}`)
  } finally {
    // Esto se ejecuta siempre al finalizar, tanto si hay error como si no
    subiendo.value = false
  }
}
</script>

<template>
  <div class="admin-container">
    <button @click="router.push('/')" class="btn-volver">← VOLVER AL INICIO</button>
    
    <div class="panel-header">
      <h1>Publicar en Esencial</h1>
      <p class="subtitulo">Asigna el stock exacto para cada talla disponible.</p>
    </div>

    <form @submit.prevent="publicarProducto" class="formulario-admin">
      
      <div class="row">
        <div class="input-group">
          <label>NOMBRE DEL ARTÍCULO *</label>
          <input v-model="nombre" type="text" placeholder="Ej. Camiseta oversize premium" required>
        </div>
      </div>

      <div class="grid-2-col">
        <div class="input-group">
          <label>PRECIO (€) *</label>
          <input v-model="precio" type="number" step="0.01" placeholder="29.99" required>
        </div>
        <div class="input-group">
          <label>CATEGORÍA *</label>
          <select v-model="categoria">
            <option value="Camisetas">Camisetas</option>
            <option value="Pantalones">Pantalones</option>
            <option value="Sudaderas">Sudaderas</option>
          </select>
        </div>
      </div>

      <div class="input-group">
        <label>IMAGEN DEL ARTÍCULO (DESDE TU PC) *</label>
        <input type="file" accept="image/*" @change="handleFileChange" required class="file-input">
      </div>

      <div class="input-group">
        <label>DESCRIPCIÓN</label>
        <textarea v-model="descripcion" placeholder="Detalles de la prenda, material, ajuste..." rows="3"></textarea>
      </div>

      <div class="row">
        <div class="input-group">
          <label>TALLAS (SEPARADAS POR COMAS)</label>
          <input v-model="tallasInput" type="text" placeholder="S, M, L, XL">
        </div>
      </div>

      <div class="stock-seccion">
        <h3>Asignación de Stock por Talla</h3>
        <p class="stock-ayuda">Modifica las cantidades disponibles de cada talla para el catálogo:</p>
        
        <div class="stock-grid">
          <div v-for="(cantidad, talla) in stockMap" :key="talla" class="stock-card">
            <div class="variant-info">
              <span class="badge-talla">{{ talla }}</span>
              <span class="color-text">Unidades</span>
            </div>
            <input 
              v-model="stockMap[talla]" 
              type="number" 
              min="0" 
              class="stock-input"
              placeholder="0"
            >
          </div>
        </div>
      </div>

      <button type="submit" class="btn-publicar" :disabled="subiendo">
        {{ subiendo ? 'SUBIENDO ARTÍCULO...' : 'PUBLICAR ARTÍCULO' }}
      </button>

    </form>
  </div>
</template>

<style scoped>
.admin-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 40px 20px 80px 20px;
  font-family: 'Helvetica Neue', Arial, sans-serif;
  text-align: left;
  color: #000;
}

.btn-volver {
  background: none;
  border: none;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1px;
  cursor: pointer;
  margin-bottom: 30px;
  color: #666;
}

.panel-header h1 {
  font-size: 28px;
  font-weight: 700;
  letter-spacing: -0.5px;
  margin-bottom: 6px;
}

.subtitulo {
  color: #666;
  font-size: 14px;
  margin-bottom: 40px;
}

.formulario-admin {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.grid-2-col {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.input-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.input-group label {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1px;
  color: #111;
}

input[type="text"], input[type="number"], select, textarea {
  width: 100%;
  padding: 14px;
  border: 1px solid #ccc;
  font-size: 14px;
  background-color: #fff;
  box-sizing: border-box;
}

input:focus, select:focus, textarea:focus {
  outline: 1px solid #000;
  border-color: #000;
}

.file-input {
  padding: 10px;
  background: #f9f9f9;
  border: 1px dashed #ccc;
  cursor: pointer;
}

.stock-seccion {
  background-color: #fcfcfc;
  border: 1px solid #eee;
  padding: 24px;
  margin-top: 15px;
}

.stock-seccion h3 {
  margin: 0 0 6px 0;
  font-size: 16px;
  font-weight: 600;
}

.stock-ayuda {
  font-size: 13px;
  color: #666;
  margin: 0 0 20px 0;
}

.stock-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 12px;
}

.stock-card {
  background: #fff;
  border: 1px solid #e0e0e0;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.variant-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.badge-talla {
  font-weight: bold;
  font-size: 12px;
  background: #000;
  color: #fff;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.color-text {
  font-size: 11px;
  color: #777;
  text-transform: uppercase;
}

.stock-input {
  padding: 6px 10px;
  border: 1px solid #ccc;
  font-size: 13px;
  font-weight: bold;
  text-align: center;
}

.btn-publicar {
  background-color: #000;
  color: #fff;
  padding: 18px;
  font-size: 13px;
  font-weight: bold;
  letter-spacing: 2px;
  border: none;
  cursor: pointer;
  transition: background-color 0.2s ease;
  margin-top: 10px;
}

.btn-publicar:hover {
  background-color: #222;
}

.btn-publicar:disabled {
  background-color: #999;
  cursor: not-allowed;
}
</style>