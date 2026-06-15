<template>
  <div class="pago-container">
    <header class="pago-header">
      <button class="volver" @click="router.back()">← Volver a la cesta</button>
      <h1>Finalizar pedido</h1>
    </header>

    <div class="pago-layout">
      <section class="formulario">
        <h3>Detalles de envío</h3>
        <form @submit.prevent="finalizarCompra">
          <div class="input-group">
            <label>Nombre completo</label>
            <input v-model="form.nombre" placeholder="Ej: Juan Pérez" required />
          </div>
          <div class="input-group">
            <label>Dirección</label>
            <input v-model="form.direccion" placeholder="Calle, número, piso" required />
          </div>
          <div class="row">
            <div class="input-group">
              <label>Ciudad</label>
              <input v-model="form.ciudad" placeholder="Ciudad" required />
            </div>
            <div class="input-group">
              <label>Teléfono</label>
              <input v-model="form.telefono" placeholder="600 000 000" type="tel" required />
            </div>
            <div class="input-group">
              <label>Email de contacto</label>
              <input v-model="form.email" placeholder="tu@email.com" type="email" required />
            </div>
          </div>

          <div class="pago-seccion">
            <h3>Método de pago</h3>
            <div class="input-group">
                <label>Número de tarjeta</label>
                <input placeholder="0000 0000 0000 0000" maxlength="19" />
            </div>
            <div class="row">
                <div class="input-group">
                <label>Expira</label>
                <input placeholder="MM/AA" maxlength="5" />
                </div>
                <div class="input-group">
                <label>CVC</label>
                <input placeholder="123" maxlength="3" />
                </div>
            </div>
          </div>
          
          <button type="submit" class="btn-pagar" :disabled="procesando">
            {{ procesando ? 'Procesando...' : 'Realizar pedido' }}
          </button>
        </form>
      </section>

      <aside class="resumen">
        <h3>Resumen</h3>
        <div class="fila"><span>Total</span> <strong>{{ total }}€</strong></div>
        <div class="seguridad">
          <small>✓ Envío seguro y gratuito</small>
          <small>✓ Compra protegida</small>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup>
import emailjs from '@emailjs/browser';
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getAuth } from 'firebase/auth'
import { getFirestore, collection, addDoc, writeBatch, getDocs } from 'firebase/firestore'

const router = useRouter()
const auth = getAuth()
const db = getFirestore()
const procesando = ref(false)
const total = ref(0)
const carritoItems = ref([]) 
const form = ref({ nombre: '', direccion: '', ciudad: '', telefono: '',email: '' })

onMounted(async () => {
  const q = collection(db, 'usuarios', auth.currentUser.uid, 'carrito')
  const snap = await getDocs(q)
  carritoItems.value = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }))
  total.value = carritoItems.value.reduce((acc, d) => acc + (d.precio * d.cantidad), 0).toFixed(2)
})

async function finalizarCompra() {
  procesando.value = true
  try {
    const docRef = await addDoc(collection(db, "pedidos"), {
        usuarioId: auth.currentUser.uid,
        datos: form.value,
        total: total.value,
        estado: "Confirmado",
        fecha: new Date(),
        productos: carritoItems.value
    });

    await emailjs.send(
      'service_odeu3fl',      
      'template_e9a4hd7',     
      {
        email: form.value.email,           
        order_id: docRef.id.slice(-6).toUpperCase(), 
        name: form.value.nombre,           
        total: total.value,                
        orders: carritoItems.value.map(p => p.nombre).join(', ') 
      },
      'zt33nMCX6QSd4i9CW'  
    );

    const carritoRef = collection(db, 'usuarios', auth.currentUser.uid, 'carrito')
    const snap = await getDocs(carritoRef)
    const batch = writeBatch(db)
    snap.docs.forEach(d => batch.delete(d.ref))
    await batch.commit()

    router.push('/exito')
  } catch (e) {
    console.error(e)
    alert("Error al procesar el pedido")
  } finally {
    procesando.value = false
  }
}
</script>

<style scoped>
.pago-container { max-width: 900px; margin: 60px auto; padding: 0 20px; font-family: 'Helvetica Neue', Arial, sans-serif; }
.pago-header h1 { font-size: 32px; margin: 20px 0; }
.volver { background: none; border: none; cursor: pointer; color: #666; font-size: 14px; }
.pago-layout { display: grid; grid-template-columns: 1fr 350px; gap: 60px; }
.formulario { display: flex; flex-direction: column; }
.input-group { display: flex; flex-direction: column; margin-bottom: 20px; }
.input-group label { font-size: 12px; text-transform: uppercase; margin-bottom: 8px; color: #888; letter-spacing: 1px; }
.row { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
input { padding: 15px; border: 1px solid #ddd; border-radius: 4px; font-size: 16px; transition: border 0.3s; }
input:focus { border-color: black; outline: none; }
.btn-pagar { width: 100%; padding: 18px; background: black; color: white; border: none; font-weight: bold; cursor: pointer; transition: background 0.3s; }
.btn-pagar:hover { background: #333; }
.resumen { background: #f9f9f9; padding: 30px; border-radius: 8px; height: fit-content; }
.fila { display: flex; justify-content: space-between; font-size: 20px; margin-bottom: 20px; }
.seguridad { border-top: 1px solid #eee; padding-top: 15px; display: flex; flex-direction: column; gap: 8px; color: #666; }
</style>