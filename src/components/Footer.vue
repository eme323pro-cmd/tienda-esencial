<template>
  <footer class="footer">
    <div class="footer-container">
      <div class="footer-col">
        <h3>ESENCIAL</h3>
        <p>Elevando tu estilo cotidiano con prendas atemporales.</p>
        <div class="social-links">
            <a href="https://instagram.com" target="_blank">
                <img src="./../assets/img/instagram.png" alt="Instagram" class="social-icon">
            </a>
            <a href="https://twitter.com" target="_blank">
                <img src="./../assets/img/twitter.png" alt="Twitter" class="social-icon">
            </a>
            <a href="https://facebook.com" target="_blank">
                <img src="./../assets/img/facebook.png" alt="Facebook" class="social-icon">
            </a>
        </div>
      </div>
      
      <div class="footer-col">
        <h4>Ayuda</h4>
        <ul>
          <li><a href="#">Envíos y devoluciones</a></li>
          <li><a href="#">Guía de tallas</a></li>
          <li><a href="#">Contacto</a></li>
        </ul>
      </div>

      <div class="footer-col">
        <h4>Legal</h4>
        <ul>
          <li><a href="#">Privacidad</a></li>
          <li><a href="#">Términos de servicio</a></li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      &copy; 2026 Esencial. Todos los derechos reservados.
    </div>
  </footer>
</template>

<style scoped>
.footer { background: #000; color: #fff; padding: 80px 20px 40px; margin-top: 80px; font-family: 'Inter', sans-serif; }
.footer-container { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 40px; max-width: 1000px; margin: 0 auto; }
.footer-col h3 { font-size: 1.5rem; margin-bottom: 20px; }
.footer-col p { color: #888; font-size: 0.9rem; line-height: 1.6; }
.footer-col h4 { font-size: 0.8rem; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 20px; }
.footer-col ul { list-style: none; padding: 0; }
.footer-col ul li { margin-bottom: 12px; }
.footer-col ul li a { color: #aaa; text-decoration: none; font-size: 0.9rem; transition: 0.3s; }
.footer-col ul li a:hover { color: #fff; }
.footer-bottom { text-align: center; color: #444; font-size: 0.75rem; margin-top: 60px; border-top: 1px solid #222; padding-top: 20px; }

.social-links {
  display: flex;
  gap: 20px; 
  margin-top: 15px;
}

.social-icon {
  width: 24px;       
  height: 24px;      
  object-fit: contain;
  filter: invert(1); 
  transition: opacity 0.3s ease, transform 0.3s ease;
  cursor: pointer;
}

.social-icon:hover {
  opacity: 0.7;
  transform: scale(1.1); 
}
</style>