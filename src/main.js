import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import { VueFire } from 'vuefire'
import { initializeApp } from "firebase/app";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import { getFirestore, doc, getDoc } from 'firebase/firestore';

import App from './App.vue'
import Inicio from './components/Inicio.vue'
import Login from './components/Login.vue'
import Registro from './components/Registro.vue'
import DetalleProducto from './components/DetalleProducto.vue'
import AnadirProducto from './components/AnadirProducto.vue'
import EditarProducto from './components/EditarProducto.vue'
import Carrito from './components/Carrito.vue';
import Pago from './components/Pago.vue';
import Exito from './components/Exito.vue';
import MisPedidos from './components/MisPedidos.vue';
import DetallePedido from './components/DetallePedido.vue';
import AdminPedidos from './components/AdminPedidos.vue';

const firebaseConfig = {
  apiKey: "AIzaSyBAgksjhU_GKD_0NGX3jtFafxJF448TBJs",
  authDomain: "tienda-esencial-debe8.firebaseapp.com",
  projectId: "tienda-esencial-debe8",
  storageBucket: "tienda-esencial-debe8.firebasestorage.app",
  messagingSenderId: "1067977049991",
  appId: "1:1067977049991:web:75042121648174302ab522"
};

const firebaseApp = initializeApp(firebaseConfig);
const db = getFirestore(firebaseApp);
const auth = getAuth(firebaseApp);

const routes = [
  { path: '/', component: Inicio },
  { path: '/login', component: Login },
  { path: '/pago', component: Pago, meta: { requiresAuth: true } },
  { path: '/registro', component: Registro },
  { path: '/producto/:id', component: DetalleProducto },
  { path: '/carrito', component: Carrito },
  { path: '/pedido/:id', component: DetallePedido, meta: { requiresAuth: true } },
  { path: '/exito', component: Exito, meta: { requiresAuth: true } },
  { path: '/misPedidos', component: MisPedidos, meta: { requiresAuth: true } },
  { path: '/crear', component: AnadirProducto, meta: { requiresAdmin: true } },
  { path: '/editar/:id', component: EditarProducto, meta: { requiresAdmin: true } },
  { path: '/adminPedidos', component: AdminPedidos, meta: { requiresAdmin: true } },
  
]

export const router = createRouter({
  history: createWebHistory(),
  routes,
})

const getCurrentUser = () => {
  return new Promise((resolve) => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      unsubscribe();
      resolve(user);
    });
  });
};

router.beforeEach(async (to) => {
  if (to.meta.requiresAuth) {
    const user = await getCurrentUser();
    if (!user) return '/login'; 
  }

  if (to.meta.requiresAdmin) {
    const user = await getCurrentUser();
    if (!user) return '/';
    
    const userDoc = await getDoc(doc(db, "usuarios", user.uid));
    if (userDoc.exists() && userDoc.data().rol === 'admin') {
      return true;
    } else {
      return '/';
    }
  }
  return true;
})
const app = createApp(App);

app.use(VueFire, { firebaseApp, modules: [] });
app.use(router);

app.mount('#app')