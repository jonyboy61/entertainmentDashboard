// Get book ID from URL
const params = new URLSearchParams(window.location.search);
const bookId = params.get("id");

const detailsDiv = document.getElementById("book-details");
const backBtn = document.getElementById("back-btn");
const favBtn = document.getElementById("add-to-fav-btn");

// Go back to main page
backBtn.addEventListener("click", () => {
  window.location.href = "index.html";
});

if (bookId) {
  fetch(`https://www.googleapis.com/books/v1/volumes/${bookId}`)
    .then(response => response.json())
    .then(book => {
      const title = book.volumeInfo.title || "No title";
      const author = book.volumeInfo.authors?.join(", ") || "Unknown";
      const thumbnail = book.volumeInfo.imageLinks?.thumbnail || "";
      const description = book.volumeInfo.description || "No description available.";

      // Criação do layout visual
      detailsDiv.innerHTML = `
        <img src="${thumbnail}" alt="${title}">
        <div class="book-info">
          <h1>${title}</h1>
          <p><strong>Author:</strong> ${author}</p>
          <p>${description}</p>
        </div>
      `;

      // Atualizar botão de favoritos
      let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
      const exists = favorites.some(fav => fav.title === title);

      if (exists) {
        favBtn.textContent = "Remove from Favorites";
      } else {
        favBtn.textContent = "Add to Favorites";
      }

      favBtn.onclick = () => {
        favorites = JSON.parse(localStorage.getItem("favorites")) || [];
        const isFav = favorites.some(fav => fav.title === title);

        if (isFav) {
          favorites = favorites.filter(fav => fav.title !== title);
          localStorage.setItem("favorites", JSON.stringify(favorites));
          favBtn.textContent = "Add to Favorites";
          alert("Removed from favorites.");
        } else {
          favorites.push({ title, thumbnail });
          localStorage.setItem("favorites", JSON.stringify(favorites));
          favBtn.textContent = "Remove from Favorites";
          alert("Book added to favorites!");
        }
      };

    })
    .catch(error => {
      detailsDiv.innerHTML = "<p>Failed to load book details.</p>";
      console.error(error);
    });
} else {
  detailsDiv.innerHTML = "<p>No book ID provided.</p>";
}
