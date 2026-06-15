<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getFirestore, doc, getDoc, onSnapshot, collection } from 'firebase/firestore'
import { getAuth,onAuthStateChanged, } from 'firebase/auth'
import { setDoc, updateDoc } from 'firebase/firestore'

const auth = getAuth()
const route = useRoute()
const router = useRouter()
const db = getFirestore()

const producto = ref(null)
const cargando = ref(true)

const tallaSeleccionada = ref('')
const cantidadCesta = ref(0) 

onMounted(async () => {
  try {
    const productoId = route.params.id
    const docRef = doc(db, 'productos', productoId)
    const docSnap = await getDoc(docRef)

    if (docSnap.exists()) {
      producto.value = { id: docSnap.id, ...docSnap.data() }
      if (producto.value.tallas && producto.value.tallas.length > 0) {
        tallaSeleccionada.value = producto.value.tallas[0]
      }
    }
  } catch (error) {
    console.error('Error:', error)
  } finally {
    cargando.value = false
  }

  onAuthStateChanged(auth, (user) => {
    if (user) {
      const q = collection(db, 'usuarios', user.uid, 'carrito');
      onSnapshot(q, (snapshot) => {
        cantidadCesta.value = snapshot.docs.reduce((total, d) => total + d.data().cantidad, 0);
      });
    }
  });
})

const verificarStockTalla = (talla) => {
  if (!producto.value || !producto.value.stock) return false
  return (producto.value.stock[talla] || 0) > 0
}

const tieneStockCombinacionActual = computed(() => {
  if (!producto.value || !tallaSeleccionada.value || !producto.value.stock) return false
  return (producto.value.stock[tallaSeleccionada.value] || 0) > 0
})

async function agregarAlCarrito() {
  if (!auth.currentUser) {
    router.push('/login');
    return;
  }

  const talla = tallaSeleccionada.value;
  const idUnico = `${producto.value.id}_${talla}`; 

  try {
    const carritoRef = doc(db, 'usuarios', auth.currentUser.uid, 'carrito', idUnico);
    const docSnap = await getDoc(carritoRef);

    if (docSnap.exists()) {
      const cantidadActual = docSnap.data().cantidad;
      await updateDoc(carritoRef, { cantidad: cantidadActual + 1 });
    } else {
      await setDoc(carritoRef, {
        id: producto.value.id,
        nombre: producto.value.nombre,
        precio: producto.value.precio,
        imagen: producto.value.imagen,
        talla: talla,
        cantidad: 1
      });
    }
  } catch (error) {
    console.error("Error al añadir al carrito:", error);
    alert("Hubo un error al añadir el producto");
  }
}
</script>

<template>
  <div class="detalle-container">
    
    <header class="navbar">
      <div class="nav-left">
        <button @click="router.push('/')" class="btn-regresar">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="icon-back">
            <path stroke-linecap="round" stroke-linejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
          </svg>
          VOLVER
        </button>
      </div>
      <div class="nav-center">
        <div class="logo" @click="router.push('/')">ESENCIAL</div>
      </div>
      <div class="nav-right">
        <button class="icon-btn cesta-btn" aria-label="Cesta de compra" @click="router.push('/carrito')">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="icono-svg">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007ZM8.625 10.5a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm7.5 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
          </svg>
          <span v-if="cantidadCesta > 0" class="badge-cesta">{{ cantidadCesta }}</span>
        </button>
      </div>
    </header>

    <div v-if="cargando" class="skeleton-layout">
      <div class="skeleton-galeria">
        <div class="skeleton-item imagen-principal-sk"></div>
      </div>
      <div class="skeleton-info">
        <div class="skeleton-item linea-titulo"></div>
        <div class="skeleton-item linea-precio"></div>
        <div class="skeleton-item bloque-texto"></div>
        <div class="skeleton-item boton-sk"></div>
      </div>
    </div>

    <main v-else-if="producto" class="producto-layout">
      
      <section class="galeria-seccion">
        <div class="imagen-principal-wrapper">
          <img :src="producto.imagen" :alt="producto.nombre" class="imagen-principal">
        </div>
      </section>

      <section class="info-seccion">
        <div class="meta-header">
          <span class="categoria-tag">{{ producto.categoria || 'Colección General' }}</span>
          <h1 class="articulo-nombre">{{ producto.nombre }}</h1>
          <p class="articulo-precio">{{ producto.precio }}€</p>
        </div>
        
        <div class="separador"></div>

        <div class="detalles-bloque">
          <h2 class="seccion-label">Descripción del artículo</h2>
          <p class="articulo-descripcion">
            {{ producto.descripcion || 'Esta prenda de corte contemporáneo destaca por su versatilidad y diseño minimalista, ideal para integrarse en cualquier outfit de tendencia urbana diaria.' }}
          </p>
        </div>

        <div class="opciones-bloque">
          <div class="atributo-grupo">
            <span class="atributo-label">Seleccionar Talla</span>
            <div class="tallas-flex">
              <button 
                v-for="talla in producto.tallas || ['S', 'M', 'L', 'XL']" 
                :key="talla"
                :class="['talla-caja', { seleccionada: tallaSeleccionada === talla, 'talla-sin-stock': !verificarStockTalla(talla) }]"
                @click="tallaSeleccionada = talla"
                :disabled="!verificarStockTalla(talla)"
              >
                {{ talla }}
              </button>
            </div>
          </div>
        </div>

        <div class="acciones-bloque">
          <button 
            @click="agregarAlCarrito"
            :disabled="!tieneStockCombinacionActual"
            :class="['btn-carro-principal', { 'btn-agotado': !tieneStockCombinacionActual }]"
          >
            {{ tieneStockCombinacionActual ? 'AÑADIR A LA CESTA' : 'AGOTADO' }}
          </button>
        </div>

      </section>
    </main>
  </div>
</template>

<style scoped>
.detalle-container {
  max-width: 1300px;
  margin: 0 auto;
  padding: 0 24px 100px 24px;
  font-family: 'Helvetica Neue', Arial, sans-serif;
  color: #000;
  background-color: #fff;
  text-align: left;
}

.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px 0;
  margin-bottom: 40px;
  border-bottom: 1px solid #f5f5f5;
}

.nav-left, .nav-right {
  flex: 1;
  display: flex;
}

.nav-right {
  justify-content: flex-end;
}

.nav-center {
  flex: 1;
  display: flex;
  justify-content: center;
}

.logo {
  font-size: 22px;
  font-weight: 800;
  letter-spacing: 6px;
  cursor: pointer;
}

.btn-regresar {
  background: none;
  border: none;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1.5px;
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  color: #000;
  padding: 0;
}

.icon-back {
  width: 14px;
  height: 14px;
}

.icon-btn {
  background: none;
  border: none;
  cursor: pointer;
  position: relative;
  padding: 4px;
}

.icono-svg {
  width: 24px;
  height: 24px;
  color: #000;
}

.badge-cesta {
  position: absolute;
  bottom: -4px;
  right: -4px;
  background-color: #000;
  color: #fff;
  font-size: 9px;
  font-weight: bold;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.producto-layout {
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  gap: 60px;
  align-items: start;
}

.galeria-seccion {
  width: 100%;
}

.imagen-principal-wrapper {
  width: 100%;
  height: 700px;
  background-color: #fafafa;
}

.imagen-principal {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.info-seccion {
  position: sticky;
  top: 40px;
}

.categoria-tag {
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 1.5px;
  color: #777;
  display: inline-block;
  margin-bottom: 8px;
}

.articulo-nombre {
  font-size: 24px;
  font-weight: 400;
  margin: 0 0 10px 0;
  letter-spacing: 0.5px;
}

.articulo-precio {
  font-size: 18px;
  font-weight: 600;
  margin: 0;
}

.separador {
  height: 1px;
  background-color: #eee;
  margin: 30px 0;
}

.seccion-label {
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: #000;
  margin: 0 0 12px 0;
}

.articulo-descripcion {
  font-size: 14px;
  line-height: 1.6;
  color: #444;
  margin: 0;
}

.opciones-bloque {
  display: flex;
  flex-direction: column;
  gap: 30px;
  margin-top: 35px;
}

.atributo-grupo {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.atributo-label {
  font-size: 12px;
  color: #555;
}

.tallas-flex {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.talla-caja {
  width: 50px;
  height: 42px;
  border: 1px solid #dcdcdc;
  background: #fff;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s ease;
}

.talla-caja:hover:not(:disabled) {
  border-color: #000;
}

.talla-caja.seleccionada {
  border-color: #000;
  background-color: #000;
  color: #fff;
  font-weight: bold;
}

.talla-caja:disabled, .talla-sin-stock {
  background-color: #f9f9f9;
  color: #bbb;
  border-color: #eee;
  text-decoration: line-through;
  cursor: not-allowed;
}

.acciones-bloque {
  margin-top: 40px;
}

.btn-carro-principal {
  width: 100%;
  padding: 18px;
  background-color: #000;
  color: #fff;
  border: 1px solid #000;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 2px;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.btn-carro-principal:hover:not(:disabled) {
  background-color: #222;
}

.btn-carro-principal:disabled, .btn-carro-principal.btn-agotado {
  background-color: #f5f5f5;
  color: #999;
  border-color: #e5e5e5;
  cursor: not-allowed;
}

.skeleton-layout {
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  gap: 60px;
}
.skeleton-item {
  background: linear-gradient(90deg, #f5f5f5 25%, #e9e9e9 50%, #f5f5f5 75%);
  background-size: 200% 100%;
  animation: loading-animation 1.4s infinite ease-in-out;
}
.imagen-principal-sk {
  width: 100%;
  height: 700px;
}
.linea-titulo { width: 60%; height: 28px; margin-bottom: 15px; }
.linea-precio { width: 30%; height: 20px; margin-bottom: 40px; }
.bloque-texto { width: 100%; height: 100px; margin-bottom: 40px; }
.boton-sk { width: 100%; height: 55px; }

@keyframes loading-animation {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
</style>