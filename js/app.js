const productos = [
    { id: 1, nombre: 'Mouse Gamer', precio: 50000 },
    { id: 2, nombre: 'Teclado Mecánico', precio: 120000 },
    { id: 3, nombre: 'Auriculares', precio: 85000 },
    { id: 4, nombre: 'Monitor 24"', precio: 450000 },
    { id: 5, nombre: 'Webcam HD', precio: 75000 },
    { id: 6, nombre: 'Mochila Gamer', precio: 95000 }
];

const carritoKey = 'carrito';
let carrito = JSON.parse(localStorage.getItem(carritoKey)) || [];

const productList = document.getElementById('productList');
const cartBody = document.getElementById('cartBody');
const cartSubtotal = document.getElementById('cartSubtotal');
const cartTax = document.getElementById('cartTax');
const cartTotal = document.getElementById('cartTotal');
const searchInput = document.getElementById('searchInput');
const message = document.getElementById('message');

function inicializarTienda() {
    mostrarProductos('');
    mostrarCarrito();
    searchInput.addEventListener('input', () => mostrarProductos(searchInput.value));
    document.getElementById('clearCart').addEventListener('click', vaciarCarrito);
    document.getElementById('generatePdf').addEventListener('click', generarPDF);
}

function guardarCarrito() {
    localStorage.setItem(carritoKey, JSON.stringify(carrito));
}

function mostrarProductos(filtro) {
    const filtroTexto = filtro.trim().toLowerCase();
    const filtrados = productos.filter(producto => producto.nombre.toLowerCase().includes(filtroTexto));

    productList.innerHTML = '';
    if (filtrados.length === 0) {
        productList.innerHTML = '<p class="message visible">No se encontraron productos.</p>';
        return;
    }

    filtrados.forEach(producto => {
        const card = document.createElement('article');
        card.className = 'product-card';
        card.innerHTML = `
            <div>
                <h3>${producto.nombre}</h3>
                <p>Precio: <strong>₲${producto.precio.toLocaleString()}</strong></p>
            </div>
            <button type="button" onclick="agregarAlCarrito(${producto.id})">Agregar</button>
        `;
        productList.appendChild(card);
    });
}

function agregarAlCarrito(id) {
    const producto = productos.find(item => item.id === id);
    if (!producto) return;

    carrito.push(producto);
    guardarCarrito();
    mostrarCarrito();
    mostrarMensaje(`${producto.nombre} agregado al carrito.`);
}

function mostrarCarrito() {
    cartBody.innerHTML = '';
    if (carrito.length === 0) {
        cartBody.innerHTML = '<tr><td colspan="4" class="message visible">El carrito está vacío.</td></tr>';
        actualizarTotales(0);
        return;
    }

    const agrupado = carrito.reduce((acc, producto) => {
        if (!acc[producto.id]) acc[producto.id] = { ...producto, cantidad: 0 };
        acc[producto.id].cantidad += 1;
        return acc;
    }, {});

    Object.values(agrupado).forEach(item => {
        const subtotal = item.precio * item.cantidad;
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${item.nombre}</td>
            <td>${item.cantidad}</td>
            <td>₲${subtotal.toLocaleString()}</td>
            <td><button class="button secondary" type="button" onclick="eliminarProducto(${item.id})">Eliminar</button></td>
        `;
        cartBody.appendChild(row);
    });

    const subtotal = carrito.reduce((sum, item) => sum + item.precio, 0);
    actualizarTotales(subtotal);
}

function eliminarProducto(id) {
    const index = carrito.findIndex(item => item.id === id);
    if (index === -1) return;
    carrito.splice(index, 1);
    guardarCarrito();
    mostrarCarrito();
    mostrarMensaje('Producto eliminado del carrito.');
}

function vaciarCarrito() {
    carrito = [];
    guardarCarrito();
    mostrarCarrito();
    mostrarMensaje('Carrito vaciado correctamente.');
}

function actualizarTotales(subtotal) {
    const iva = subtotal * 0.10;
    const total = subtotal + iva;
    cartSubtotal.textContent = `₲${subtotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    cartTax.textContent = `₲${iva.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    cartTotal.textContent = `₲${total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function mostrarMensaje(text) {
    message.textContent = text;
    message.classList.add('visible');
    clearTimeout(window.messageTimeout);
    window.messageTimeout = setTimeout(() => message.classList.remove('visible'), 3000);
}

function generarPDF() {
    if (carrito.length === 0) {
        mostrarMensaje('Agrega al menos un producto antes de generar el PDF.');
        return;
    }

    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ unit: 'pt', format: 'a4' });
    const margin = 40;
    const pageWidth = pdf.internal.pageSize.getWidth();
    let y = 60;

    pdf.setFillColor(8, 56, 123);
    pdf.rect(0, 0, pageWidth, 100, 'F');

    pdf.setFontSize(24);
    pdf.setTextColor(255, 255, 255);
    pdf.text('Comprobante de Compra', margin, 60);

    pdf.setFontSize(11);
    pdf.setTextColor(255, 255, 255);
    pdf.text(`Fecha: ${new Date().toLocaleDateString()}`, margin, 82);

    y = 130;
    pdf.setFillColor(232, 240, 255);
    pdf.rect(margin, y - 20, pageWidth - margin * 2, 24, 'F');
    pdf.setTextColor(10, 36, 95);
    pdf.setFontSize(12);
    pdf.text('Producto', margin + 6, y - 4);
    pdf.text('Cant.', margin + 240, y - 4);
    pdf.text('Precio', margin + 320, y - 4);
    pdf.text('Subtotal', margin + 410, y - 4);
    y += 20;

    const agrupado = carrito.reduce((acc, producto) => {
        if (!acc[producto.id]) acc[producto.id] = { ...producto, cantidad: 0 };
        acc[producto.id].cantidad += 1;
        return acc;
    }, {});

    Object.values(agrupado).forEach(item => {
        const subtotal = item.precio * item.cantidad;
        pdf.setFontSize(11);
        pdf.setTextColor(20, 40, 95);
        pdf.text(item.nombre, margin + 6, y);
        pdf.text(String(item.cantidad), margin + 250, y);
        pdf.text(`₲${item.precio.toLocaleString()}`, margin + 320, y);
        pdf.text(`₲${subtotal.toLocaleString()}`, margin + 410, y);
        y += 20;
        if (y > 720) {
            pdf.addPage();
            y = 60;
        }
    });

    const subtotal = carrito.reduce((sum, item) => sum + item.precio, 0);
    const iva = subtotal * 0.10;
    const total = subtotal + iva;

    y += 20;
    pdf.setDrawColor(8, 56, 123);
    pdf.line(margin, y, pageWidth - margin, y);
    y += 18;
    pdf.setFontSize(11);
    pdf.text(`Subtotal: ₲${subtotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, margin, y);
    y += 18;
    pdf.text(`IVA 10%: ₲${iva.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, margin, y);
    y += 18;
    pdf.setFontSize(14);
    pdf.setTextColor(8, 56, 123);
    pdf.text(`Total: ₲${total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, margin, y);

    pdf.save('comprobante_compra.pdf');
    mostrarMensaje('PDF generado y descargado.');
}

document.addEventListener('DOMContentLoaded', inicializarTienda);
