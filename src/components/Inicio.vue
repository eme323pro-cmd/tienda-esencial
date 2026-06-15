<template>
  <div class="tienda-container">
    <nav class="navbar">
      <div class="nav-left">
        <button class="burger-btn" @click="toggleMenu" aria-label="Menú">
          <span class="burger-line"></span>
          <span class="burger-line"></span>
          <span class="burger-line"></span>
        </button>
      </div>
      
      <div class="nav-center">
        <h1 class="logo" @click="router.push('/')">ESENCIAL</h1>
      </div>
      
      <div class="nav-right">
        <div class="nav-search">
          <input type="text" v-model="terminoBusqueda" placeholder="Buscar..." class="search-input">
          <svg class="search-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
        </div>

        <div class="perfil-wrapper">
          <button class="icon-btn" @click="clickPerfil" aria-label="Perfil">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="icono-svg">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
            </svg>
          </button>
          <div v-if="user && perfilAbierto" class="dropdown-perfil">
            <div class="dropdown-header">
              <p class="user-label">Cuenta activa</p>
              <p class="user-email">{{ user.email }}</p>
              <p class="user-rol">Rol: <span>{{ usuarioRol.toUpperCase() }}</span></p> 
            </div>
            <hr class="dropdown-divider">
            <button class="dropdown-item" @click="router.push('/misPedidos'); perfilAbierto = false">
              Mis Pedidos
            </button>
            <button @click="cerrarSesion" class="dropdown-item btn-logout">Cerrar Sesión</button>
          </div>
        </div>
        
        <button class="icon-btn cesta-btn" aria-label="Cesta de compra" @click="router.push('/carrito')">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="icono-svg">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007ZM8.625 10.5a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm7.5 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
          </svg>
          <span v-if="cantidadCesta > 0" class="badge-cesta">{{ cantidadCesta }}</span>
        </button>
      </div>
    </nav>

    <div :class="['menu-lateral', { abierto: menuAbierto }]">
      <button class="close-btn" @click="toggleMenu">&times;</button>
      <div class="menu-links">
        <button @click="categoriaSeleccionada = 'todos'; toggleMenu()" 
                :class="['menu-link', { activo: categoriaSeleccionada === 'todos' }]">Ver todo</button>
        
        <button @click="categoriaSeleccionada = 'camisetas'; toggleMenu()" 
                :class="['menu-link', { activo: categoriaSeleccionada === 'camisetas' }]">Camisetas</button>
        
        <button @click="categoriaSeleccionada = 'sudaderas'; toggleMenu()" 
                :class="['menu-link', { activo: categoriaSeleccionada === 'sudaderas' }]">Sudaderas</button>
        
        <button @click="categoriaSeleccionada = 'pantalones'; toggleMenu()" 
                :class="['menu-link', { activo: categoriaSeleccionada === 'pantalones' }]">Pantalones</button>
        
        <hr v-if="usuarioRol === 'admin'" class="menu-divider">
        <button v-if="usuarioRol === 'admin'" 
                @click="router.push('/crear'); toggleMenu()" 
                class="menu-link btn-admin-menu">
          + Crear Producto
        </button>
        <button v-if="usuarioRol === 'admin'" 
                @click="router.push('/adminPedidos'); toggleMenu()" 
                class="menu-link btn-admin-menu">
          Ver todos los Pedidos
        </button>
      </div>
    </div>
    <div v-if="menuAbierto" class="overlay-fondo" @click="toggleMenu"></div>

    <main class="catalogo-seccion">
      <div class="grid-productos">
        <div v-for="item in productosFiltrados" :key="item.id" :class="['card-producto', { 'sin-existencias': !tieneStockGeneral(item) }]" @click="verDetalle(item.id)">
          <div class="foto-wrapper">
            <img :src="item.imagen" alt="Prenda del catálogo">
            <div v-if="!tieneStockGeneral(item)" class="badge-out-of-stock">AGOTADO</div>
          </div>
          
          <div class="info-wrapper">
            <div class="fila-principal">
              <h3 class="producto-titulo">{{ item.nombre }}</h3>
              <span class="producto-precio">{{ item.precio }}€</span>
            </div>

            <div v-if="tieneStockGeneral(item)" class="selectores-variantes" @click.stop>
              <div class="grupo-selector">
                <label>Talla</label>
                <select v-model="opcionesSeleccionadas[item.id].talla">
                  <option v-for="(cantidad, talla) in item.stock" :key="talla" :value="talla" :disabled="cantidad <= 0">
                    {{ talla }} {{ cantidad <= 0 ? '(Sin stock)' : '' }}
                  </option>
                </select>
              </div>
            </div>
            
            <div class="acciones-contenedor">
                <div class="acciones-principales">
                    <button class="btn-secundario" @click.stop="verDetalle(item.id)">Ver</button>
                    <button :class="['btn-principal', { 'btn-deshabilitado': !tieneStockGeneral(item) }]" 
                            :disabled="!tieneStockGeneral(item)" 
                            @click.stop="anadirAlCarritoRapido(item)">
                    {{ tieneStockGeneral(item) ? 'Añadir' : 'Agotado' }}
                    </button>
                </div>

                <div v-if="usuarioRol === 'admin'" class="acciones-admin">
                    <button class="btn-admin" @click.stop="router.push('/editar/' + item.id)">Editar</button>
                    <button class="btn-borrar" @click.stop="borrarProducto(item.id)">Borrar</button>
                </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { getAuth, onAuthStateChanged, signOut } from 'firebase/auth'
import { getFirestore, collection, getDocs, doc, getDoc, setDoc, updateDoc, onSnapshot, query} from 'firebase/firestore'


const router = useRouter()
const auth = getAuth()
const db = getFirestore()

const user = ref(null)
const usuarioRol = ref('cliente')
const productos = ref([])
const categoriaSeleccionada = ref('todos')
const menuAbierto = ref(false)
const perfilAbierto = ref(false)
const cantidadCesta = ref(0) 
const opcionesSeleccionadas = reactive({})
const terminoBusqueda = ref('')

onAuthStateChanged(auth, async (usuarioFirebase) => {
  if (usuarioFirebase) {
    user.value = usuarioFirebase
    
    const docSnap = await getDoc(doc(db, "usuarios", usuarioFirebase.uid))
    if (docSnap.exists()) {
      usuarioRol.value = docSnap.data().rol || 'cliente'
    }

    const q = collection(db, "usuarios", usuarioFirebase.uid, "carrito");
    onSnapshot(q, (snapshot) => {
      cantidadCesta.value = snapshot.docs.reduce((total, doc) => total + doc.data().cantidad, 0);
    });

  } else {
    user.value = null
    usuarioRol.value = 'cliente'
    cantidadCesta.value = 0 
  }
})

onMounted(async () => {
  try {
    const querySnapshot = await getDocs(collection(db, 'productos'))
    const lista = []
    querySnapshot.forEach((doc) => {
      const data = doc.data()
      lista.push({ id: doc.id, ...data })
      let tallaPorDefecto = 'M'
      if (data.stock) {
        const tallasDisponibles = Object.keys(data.stock).filter(t => data.stock[t] > 0)
        if (tallasDisponibles.length > 0) tallaPorDefecto = tallasDisponibles[0]
      }
      opcionesSeleccionadas[doc.id] = { talla: tallaPorDefecto }
    })
    productos.value = lista
  } catch (error) {
    console.error("Error al leer Firestore:", error)
  }
})

const productosFiltrados = computed(() => {
  let lista = productos.value.filter(p => p.borrado !== 1);
  
  if (categoriaSeleccionada.value !== 'todos') {
    const catFiltro = categoriaSeleccionada.value.toLowerCase();
    lista = lista.filter(p => (p.categoria || "").toLowerCase().includes(catFiltro));
  }

  if (terminoBusqueda.value) {
    const busqueda = terminoBusqueda.value.toLowerCase();
    lista = lista.filter(p => p.nombre.toLowerCase().includes(busqueda));
  }

  return lista;
});

const tieneStockGeneral = (producto) => {
  if (!producto.stock) return false
  return Object.values(producto.stock).some(cantidad => cantidad > 0)
}

const verDetalle = (id) => router.push(`/producto/${id}`)

async function anadirAlCarritoRapido(item) {
  if (!auth.currentUser) {
    router.push('/login');
    return;
  }

  const talla = opcionesSeleccionadas[item.id]?.talla || 'M';
  const idUnico = `${item.id}_${talla}`; 

  try {
    const carritoRef = doc(db, 'usuarios', auth.currentUser.uid, 'carrito', idUnico);
    const docSnap = await getDoc(carritoRef);

    if (docSnap.exists()) {
      const cantidadActual = docSnap.data().cantidad;
      await updateDoc(carritoRef, { cantidad: cantidadActual + 1 });
    } else {
      await setDoc(carritoRef, {
        id: item.id,
        nombre: item.nombre,
        precio: item.precio,
        imagen: item.imagen,
        talla: talla,
        cantidad: 1
      });
    }
  } catch (error) {
    console.error("Error:", error);
  }
}

async function borrarProducto(id) {
  if (confirm("¿Estás seguro de que quieres eliminar este producto?")) {
    try {
      await updateDoc(doc(db, "productos", id), {
        borrado: 1 
      });

      productos.value = productos.value.filter(p => p.id !== id);
    } catch (error) {
      alert("Error al borrar: " + error.message);
    }
  }
}

const toggleMenu = () => menuAbierto.value = !menuAbierto.value
const clickPerfil = () => !user.value ? router.push('/login') : perfilAbierto.value = !perfilAbierto.value

function cerrarSesion() {
  signOut(auth).then(() => {
    user.value = null
    usuarioRol.value = 'cliente'
    perfilAbierto.value = false
    router.push('/login')
  })
}
</script>

<style scoped>

.tienda-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 24px;
  font-family: 'Helvetica Neue', Arial, sans-serif;
  color: #000;
  background-color: #fff;
}

.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 0;
  border-bottom: 1px solid #f5f5f5;
  position: relative;
}

.nav-left, .nav-right {
  display: flex;
  align-items: center;
  gap: 20px;
  flex: 1;
}

.nav-right {
  justify-content: flex-end;
}

.nav-center {
  display: flex;
  justify-content: center;
  flex: 1;
}

.logo {
  font-size: 24px;
  font-weight: 800;
  letter-spacing: 5px;
  cursor: pointer;
  margin: 0;
  text-align: center;
}

.burger-btn {
  background: none;
  border: none;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 8px;
}

.burger-line {
  width: 22px;
  height: 1.5px;
  background-color: #000;
}

.icon-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 6px;
  position: relative;
  color: #000;
  display: flex;
  align-items: center;
  justify-content: center;
}

.icono-svg {
  width: 24px;
  height: 24px;
}

.badge-cesta {
  position: absolute;
  bottom: -4px;
  right: -2px;
  background-color: #000;
  color: #fff;
  font-size: 10px;
  font-weight: bold;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.perfil-wrapper {
  position: relative;
}

.dropdown-perfil {
  position: absolute;
  top: 40px;
  right: 0;
  background-color: #fff;
  border: 1px solid #eee;
  box-shadow: 0 10px 30px rgba(0,0,0,0.08);
  width: 240px;
  z-index: 100;
  padding: 15px 0;
}

.dropdown-header {
  padding: 0 20px 10px 20px;
}

.user-label {
  font-size: 11px;
  color: #888;
  text-transform: uppercase;
  margin: 0 0 2px 0;
}

.user-email {
  font-size: 13px;
  font-weight: bold;
  word-break: break-all;
  margin: 0 0 4px 0;
}

.user-rol {
  font-size: 12px;
  color: #555;
  margin: 0;
}

.user-rol span {
  font-weight: 600;
  color: #000;
}

.dropdown-divider {
  border: 0;
  border-top: 1px solid #f0f0f0;
  margin: 10px 0;
}

.dropdown-item {
  width: 100%;
  text-align: left;
  padding: 10px 20px;
  background: none;
  border: none;
  font-size: 13px;
  cursor: pointer;
}

.dropdown-item:hover {
  background-color: #f9f9f9;
}

.btn-logout {
  color: #ff3b30;
  font-weight: 500;
}

.menu-lateral {
  position: fixed;
  top: 0;
  left: -320px;
  width: 320px;
  height: 100%;
  background-color: #fff;
  z-index: 200;
  box-shadow: 10px 0 30px rgba(0,0,0,0.05);
  transition: left 0.3s cubic-bezier(0.25, 1, 0.5, 1);
  padding: 40px;
  display: none;
  flex-direction: column;
}

.menu-lateral.abierto {
  display: flex;
  left: 0;
}

.close-btn {
  background: none;
  border: none;
  font-size: 32px;
  cursor: pointer;
  align-self: flex-end;
  line-height: 1;
  padding: 0;
  margin-bottom: 40px;
}

.menu-links {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.menu-link {
  background: none;
  border: none;
  text-align: left;
  font-size: 18px;
  text-transform: uppercase;
  letter-spacing: 2px;
  cursor: pointer;
  color: #777;
  padding: 0;
}

.menu-link:hover, .menu-link.activo {
  color: #000;
  font-weight: bold;
}

.overlay-fondo {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-color: rgba(0, 0, 0, 0.2);
  z-index: 150;
}

.catalogo-header {
  text-align: left;
  margin: 40px 0 25px 0;
}

.catalogo-header h2 {
  font-size: 18px;
  font-weight: 700;
  letter-spacing: 2px;
  margin: 0 0 4px 0;
}

.subtitulo {
  font-size: 12px;
  color: #888;
  margin: 0;
}

.card-producto {
  display: flex;
  flex-direction: column;
  position: relative;
}

.card-producto.sin-existencias .foto-wrapper img {
  opacity: 0.6;
  filter: grayscale(30%);
}

.foto-wrapper {
  width: 100%;
  height: 390px;
  overflow: hidden;
  background-color: #fdfdfd;
  position: relative;
}

.foto-wrapper img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.6s cubic-bezier(0.25, 1, 0.5, 1);
}

.card-producto:hover .foto-wrapper img {
  transform: scale(1.02);
}

.badge-out-of-stock {
  position: absolute;
  top: 15px;
  left: 15px;
  background-color: #ff3b30;
  color: #fff;
  font-size: 10px;
  font-weight: bold;
  padding: 4px 8px;
  letter-spacing: 1px;
}

.info-wrapper {
  padding-top: 12px;
  display: flex;
  flex-direction: column;
  flex-grow: 1;
}

.fila-principal {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 14px;
}

.producto-titulo {
  font-size: 13px;
  font-weight: 400;
  margin: 0;
  color: #000;
  letter-spacing: 0.5px;
}

.producto-precio {
  font-size: 13px;
  font-weight: 600;
  color: #000;
}

.selectores-variantes {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}

.grupo-selector {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.grupo-selector label {
  font-size: 10px;
  text-transform: uppercase;
  color: #777;
  letter-spacing: 0.5px;
}

.grupo-selector select {
  width: 100%;
  padding: 8px;
  font-size: 12px;
  border: 1px solid #e5e5e5;
  background-color: #fff;
  color: #000;
  outline: none;
  border-radius: 0;
  cursor: pointer;
  font-family: inherit;
}

.grupo-selector select:focus {
  border-color: #000;
}

.acciones-producto {
  display: flex;
  gap: 8px;
  margin-top: auto;
}

.btn-principal, .btn-secundario {
  padding: 12px;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-principal {
  flex: 2;
  background-color: #fff;
  color: #000;
  border: 1px solid #000;
}

.btn-principal:hover:not(:disabled) {
  background-color: #000;
  color: #fff;
}

.btn-secundario {
  flex: 1;
  background-color: #f5f5f5;
  color: #555;
  border: 1px solid transparent;
}

.btn-secundario:hover {
  background-color: #e5e5e5;
  color: #000;
}

.btn-principal.btn-deshabilitado {
  background-color: #f5f5f5;
  color: #aaa;
  border-color: #ddd;
  cursor: not-allowed;
}

.acciones-contenedor {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 12px;
}

.acciones-principales {
  display: flex;
  gap: 8px;
}

.acciones-admin {
  display: flex;
  gap: 8px;
}

.btn-admin, .btn-borrar {
  flex: 1;
  padding: 8px; 
  font-size: 10px;
  text-transform: uppercase;
  font-weight: 700;
  cursor: pointer;
  border: 1px solid #000;
}

.btn-admin {
  background-color: #000;
  color: #fff;
}

.btn-borrar {
  background-color: #ff3b30;
  color: #fff;
  border-color: #ff3b30;
}

.grid-productos {
  display: grid;
  grid-template-columns: repeat(3, 1fr); 
  gap: 40px 30px; 
  padding-bottom: 80px;
}

.menu-divider {
  width: 100%;
  border: 0;
  border-top: 1px solid #eee;
  margin: 20px 0;
}

.btn-admin-menu {
  color: #000 !important;
  font-weight: 800 !important;
  background-color: #f5f5f5;
  padding: 10px !important;
  border-radius: 4px;
  text-align: center !important;
  transition: all 0.3s ease;
  width: 100%;
  border: 1px solid #ddd;
}

.btn-admin-menu:hover {
  background-color: #000;
  color: #fff !important;
  border-color: #000;
}

.grid-productos {
  display: grid;
  grid-template-columns: repeat(3, 1fr); 
  gap: 40px 30px;
  padding-bottom: 80px;
}

@media (max-width: 1024px) {
  .grid-productos { grid-template-columns: repeat(2, 1fr); }
}

@media (max-width: 600px) {
  .grid-productos { grid-template-columns: 1fr; }
}

.nav-search {
  display: flex;
  align-items: center;
  background: #f4f4f4;
  padding: 5px 12px;
  border-radius: 20px;
  width: 200px;
}

.search-input {
  border: none;
  background: transparent;
  outline: none;
  width: 100%;
  font-size: 14px;
}

.search-icon {
  width: 18px;
  height: 18px;
  stroke: #666;
}

.navbar {
  display: flex !important;
  justify-content: space-between !important;
  align-items: center !important;
  padding: 10px 24px !important;
  border-bottom: 1px solid #f0f0f0 !important;
  background-color: #fff !important;
}

.nav-left, .nav-right {
  display: flex !important;
  align-items: center !important;
  gap: 15px !important;
}

.nav-center {
  position: absolute !important;
  left: 50% !important;
  transform: translateX(-50%) !important;
}

.logo {
  font-size: 20px !important;
  font-weight: 800 !important;
  cursor: pointer !important;
  letter-spacing: 1px !important;
  margin: 0 !important;
}


.nav-right {
  gap: 20px !important; 
}

.nav-search {
  display: flex !important;
  align-items: center !important;
  border-bottom: 1px solid #ddd !important; 
  padding-bottom: 2px !important;
  width: 180px !important; 
}

.search-input {
  border: none !important;
  background: transparent !important;
  outline: none !important;
  width: 100% !important;
  font-size: 13px !important;
  color: #333 !important;
}

.search-input::placeholder {
  color: #999 !important;
}

.search-icon {
  width: 16px !important;
  height: 16px !important;
  stroke: #666 !important;
  margin-left: 5px !important;
}

.icono-svg {
  width: 22px !important;
  height: 22px !important;
}

.fila-principal {
  display: flex !important;
  align-items: center !important;
  justify-content: flex-start !important; 
  gap: 10px !important; 
  margin-bottom: 8px !important;
}

.producto-titulo {
  margin: 0 !important;
  font-size: 16px !important;
  font-weight: 600 !important;
  flex-shrink: 1 !important; 
}

.producto-precio {
  font-size: 16px !important;
  font-weight: 600 !important;
  color: #000 !important;
  margin-left: auto !important; 
}
</style>