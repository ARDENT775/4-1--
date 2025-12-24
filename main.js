const API = 'http://localhost:8000/products';

const productsEl = document.getElementById("products");
const statusEl = document.getElementById("status");
const searchInput = document.getElementById("searchInput");

let allProducts = [];

function showStatus(text, isError = false) {
  statusEl.textContent = text;
  statusEl.style.color= isError ? "#ef4444" : "#9ca3af";
}

async function request(url, options = {}) {
  try {
    statusEl.textContent = 'Loading...';
    const res = await fetch(url, options);

    if (!res.ok) {
      const message = `Error: ${res.status}`;
      throw new Error(message);
    }

    return await res.json();
  } catch (err) {
    statusEl.textContent = err.message;
    throw err;
  } finally {
    setTimeout(() => statusEl.textContent = '', 2000);
  }
}

async function loadProducts() {
  showStatus("Загрузка продуктов...");
  const data = await request(API);
  allProducts = data;
  render(data);
  showStatus(`Все продукты загружени: ${data.length}`);
}

function render(products) {
  productsEl.innerHTML = "";

  products.forEach(p => {
    const card = document.createElement("div");
    card.className = "card";

    card.innerHTML = `
      <img src="${p.image || 'http://localhost:8000/images/images0336bc13-d6d4-438c-a5b0-08da6667308f.jpeg'}" alt="">
      <h3>${p.title}</h3>
      <p><strong>ID:</strong>${p.id}</p>
      <p>${p.price}</p>
      <p>${p.status}</p>
      <button data-id="${p.id}">Удалить</button>`
    card.querySelector("button").onclick = () => removeProduct(p.id, card);
    productsEl.append(card);
  });
}

async function removeProduct(id, card) {
  if (!confirm("Удалить продукт?")) return;

  await request(`${API}/${id}`, {
    method: "DELETE"
  });
  card.remove();
}

document.getElementById("searchBtn").onclick = async () => {
  const id = searchInput.value.trim();

  if (!id) {
    showStatus("Введите ID продукта", true)
    return;
  }

  try {
    showStatus(`Поиск продукта с ID: ${id}...`)

    const product = await request(`${API}/${id}`)

    render([product]);
    showStatus("Продукт найден")
  } catch (err) {
    productsEl.innerHTML = "";
    showStatus("Продукт с таким ID не найден", true)
  }
};

document.getElementById("resetBtn").onclick = loadProducts;

loadProducts();