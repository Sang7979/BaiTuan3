const API_URL = "https://api.escuelajs.co/api/v1/products";

let products = [];
let filtered = [];
let currentPage = 1;
let pageSize = 10;
let sortField = "";
let sortAsc = true;

// FETCH DATA
async function fetchProducts() {
  const res = await fetch(API_URL);
  products = await res.json();
  filtered = [...products];
  render();
}

// RENDER TABLE
function render() {
  const start = (currentPage - 1) * pageSize;
  const data = filtered.slice(start, start + pageSize);

  const tbody = document.getElementById("tableBody");
  tbody.innerHTML = "";

  data.forEach(p => {
    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td>${p.id}</td>
      <td>${p.title}</td>
      <td>$${p.price}</td>
      <td>${p.category?.name}</td>
      <td><img class="product-img" src="${p.images[0]}" /></td>
    `;

    tr.onclick = () => openDetail(p);

    tr.onmousemove = e => showTooltip(e, p.description);
    tr.onmouseleave = hideTooltip;

    tbody.appendChild(tr);
  });

  renderPagination();
}

// TOOLTIP
function showTooltip(e, text) {
  const tooltip = document.getElementById("tooltip");
  tooltip.innerText = text;
  tooltip.style.display = "block";
  tooltip.style.left = e.pageX + 10 + "px";
  tooltip.style.top = e.pageY + 10 + "px";
}
function hideTooltip() {
  document.getElementById("tooltip").style.display = "none";
}

// PAGINATION
function renderPagination() {
  const total = Math.ceil(filtered.length / pageSize);
  const ul = document.getElementById("pagination");
  ul.innerHTML = "";

  for (let i = 1; i <= total; i++) {
    const li = document.createElement("li");
    li.className = `page-item ${i === currentPage ? "active" : ""}`;
    li.innerHTML = `<button class="page-link">${i}</button>`;
    li.onclick = () => {
      currentPage = i;
      render();
    };
    ul.appendChild(li);
  }
}

// SEARCH
document.getElementById("searchInput").oninput = e => {
  const val = e.target.value.toLowerCase();
  filtered = products.filter(p => p.title.toLowerCase().includes(val));
  currentPage = 1;
  render();
};

// PAGE SIZE
document.getElementById("pageSize").onchange = e => {
  pageSize = Number(e.target.value);
  currentPage = 1;
  render();
};

// SORT
function sortBy(field) {
  sortAsc = sortField === field ? !sortAsc : true;
  sortField = field;

  filtered.sort((a, b) =>
    sortAsc ? a[field] > b[field] : a[field] < b[field]
  );
  render();
}

// EXPORT CSV
document.getElementById("exportCSV").onclick = () => {
  let csv = "id,title,price,category\n";
  filtered.forEach(p => {
    csv += `${p.id},"${p.title}",${p.price},"${p.category?.name}"\n`;
  });

  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "products.csv";
  a.click();
};

// DETAIL MODAL
function openDetail(p) {
  document.getElementById("detailId").value = p.id;
  document.getElementById("detailTitle").value = p.title;
  document.getElementById("detailPrice").value = p.price;
  document.getElementById("detailDesc").value = p.description;

  new bootstrap.Modal("#detailModal").show();
}

// UPDATE
async function updateProduct() {
  const id = document.getElementById("detailId").value;

  await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: detailTitle.value,
      price: detailPrice.value,
      description: detailDesc.value
    })
  });

  alert("Updated (fake API)");
}

// CREATE
async function createProduct() {
  await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: createTitle.value,
      price: createPrice.value,
      description: createDesc.value,
      categoryId: 1,
      images: ["https://placeimg.com/640/480/any"]
    })
  });

  alert("Created (fake API)");
}

fetchProducts();
