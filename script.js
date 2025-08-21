// ======================================
// 🔸 DOM ELEMENTS
// ======================================
const searchInput = document.getElementById("search-input");
const searchBtn = document.getElementById("search-btn");
const resultsList = document.getElementById("results-list");
const favoritesList = document.getElementById("favorites-list");
const CleanInput = document.getElementById("clear-btn");
const toggleViewBtn = document.getElementById("toggle-view-btn");
const favoritesSection = document.getElementById("favorites");
const resultsSection = document.getElementById("results");
const clearFavoritesBtn = document.getElementById("clear-favorites-btn");

let showingFavorites = false;
favoritesSection.style.display = "none";

// ======================================
// 🔸 EVENT: Search button clicked
// ======================================
searchBtn.addEventListener("click", () => {
  const query = searchInput.value.trim();
  if (query) {
    localStorage.setItem("ultimaPesquisa", query);
    fazerPesquisa(query);
  }
});

// ======================================
// 🔸 EVENT: Clear input and results
// ======================================
CleanInput.addEventListener("click", () => {
  searchInput.value = "";
  resultsList.innerHTML = "";
  searchInput.focus();
});

// ======================================
// 🔸 EVENT: Clear all favorites
// ======================================
clearFavoritesBtn.addEventListener("click", () => {
  const confirmDelete = confirm("Tens a certeza que queres remover todos os favoritos?");
  if (confirmDelete) {
    clearAllFavorites();
  }
});

// ======================================
// 🔸 EVENT: Toggle between results and favorites
// ======================================
toggleViewBtn.addEventListener("click", () => {
  showingFavorites = !showingFavorites;

  if (showingFavorites) {
    renderFavorites();
    resultsSection.style.display = "none";
    favoritesSection.style.display = "block";
    toggleViewBtn.textContent = "Ver Resultados";
  } else {
    resultsSection.style.display = "block";
    favoritesSection.style.display = "none";
    toggleViewBtn.textContent = "Ver Favoritos";
  }
});

// ======================================
// 🔸 FUNCTION: Perform book search using fetch
// ======================================
function fazerPesquisa(query) {
  fetch(`https://www.googleapis.com/books/v1/volumes?q=${query}`)
    .then(response => response.json())
    .then(data => {
      resultsList.innerHTML = "";

      data.items.forEach(book => {
        const li = document.createElement("li");
        const title = book.volumeInfo.title;
        const thumbnail = book.volumeInfo.imageLinks?.thumbnail;
        const bookId = book.id;

        li.innerHTML = `
          <p><strong>${title}</strong></p>
          ${thumbnail ? `<img src="${thumbnail}" alt="Cover">` : ""}
          <button class="fav-btn">Add to Favorites</button>
        `;

        const titleEl = li.querySelector("p");
        if (titleEl) {
          titleEl.addEventListener("click", () => {
            window.location.href = `book.html?id=${bookId}`;
          });
        }

        const favBtn = li.querySelector(".fav-btn");
        let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
        const exists = favorites.some(fav => fav.title === title);

        if (exists) {
          favBtn.textContent = "Remove from Favorites";
          favBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            favorites = favorites.filter(fav => fav.title !== title);
            localStorage.setItem("favorites", JSON.stringify(favorites));
            favBtn.textContent = "Add to Favorites";
            alert("Removed from favorites.");
          });
        } else {
          favBtn.textContent = "Add to Favorites";
          favBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            favorites.push({ title, thumbnail });
            localStorage.setItem("favorites", JSON.stringify(favorites));
            favBtn.textContent = "Remove from Favorites";
            alert("Book added to favorites!");
          });
        }

        resultsList.appendChild(li);
      });
    });
}

// ======================================
// 🔸 FUNCTION: Render favorites list
// ======================================
function renderFavorites() {
  favoritesList.innerHTML = "";
  const favorites = JSON.parse(localStorage.getItem("favorites")) || [];

  // Mostra ou esconde o botão com base nos favoritos
  if (favorites.length === 0) {
    clearFavoritesBtn.style.display = "none";
  } else {
    clearFavoritesBtn.style.display = "inline-block";
  }

  favorites.forEach(book => {
    const li = document.createElement("li");
    li.innerHTML = `
      <p><strong>${book.title}</strong></p>
      ${book.thumbnail ? `<img src="${book.thumbnail}" alt="Cover">` : ""}
      <button class="remove-btn" data-title="${book.title}">Remover</button>
    `;

    const removeBtn = li.querySelector(".remove-btn");
    removeBtn.addEventListener("click", () => {
      removeFromFavorites(book.title);
    });

    favoritesList.appendChild(li);
  });
}

// ======================================
// 🔸 FUNCTION: Remove book from favorites
// ======================================
function removeFromFavorites(title) {
  let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
  favorites = favorites.filter(book => book.title !== title);
  localStorage.setItem("favorites", JSON.stringify(favorites));
  renderFavorites();
}

// ======================================
// 🔸 FUNCTION: Clear all favorites
// ======================================
function clearAllFavorites() {
  localStorage.removeItem("favorites");
  renderFavorites();
  alert("Todos os favoritos foram removidos.");
}

// ======================================
// 🔸 INIT: Render favorites and restore last search
// ======================================
renderFavorites();

const ultimaPesquisa = localStorage.getItem("ultimaPesquisa");
if (ultimaPesquisa) {
  searchInput.value = ultimaPesquisa;
  fazerPesquisa(ultimaPesquisa);
}
