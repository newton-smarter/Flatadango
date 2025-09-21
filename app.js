const filmsList = document.getElementById("films");
const poster = document.getElementById("poster");
const title = document.getElementById("title");
const runtime = document.getElementById("runtime");
const showtime = document.getElementById("showtime");
const filmInfo = document.getElementById("film-info");
const ticketNum = document.getElementById("ticket-num");
const buyButton = document.getElementById("buy-ticket");

// Load all films in sidebar
function loadFilms() {
  fetch("http://localhost:3000/films")
    .then((res) => res.json())
    .then((films) => {
      filmsList.innerHTML = ""; // clear placeholder li
      films.forEach((film) => {
        const availableTickets = film.capacity - film.tickets_sold;

        // create li for each film
        const li = document.createElement("li");
        li.textContent = film.title;
        li.classList.add("film", "item");
        if (availableTickets === 0) {
          li.classList.add("sold-out");
        }

        // delete button
        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "X";
        deleteBtn.classList.add("delete-btn");

        deleteBtn.addEventListener("click", (e) => {
          e.stopPropagation(); // prevent showing details
          // Delete from server
          fetch(`http://localhost:3000/films/${film.id}`, {
            method: "DELETE",
          })
            .then(() => {
              li.remove();
            })
            .catch((err) => console.error("Error deleting film:", err));
        });

        li.appendChild(deleteBtn);

        // click to show movie details
        li.addEventListener("click", () => {
          displayMovieDetails(film);
        });

        filmsList.appendChild(li);
      });

      // show first film details automatically
      if (films.length > 0) {
        displayMovieDetails(films[0]);
      }
    })
    .catch((err) => console.error("Error loading films:", err));
}

// Show details for a selected film
function displayMovieDetails(movie) {
  poster.src = movie.poster;
  title.textContent = movie.title;
  runtime.textContent = `${movie.runtime} minutes`;
  showtime.textContent = movie.showtime;
  filmInfo.textContent = movie.description;

  let availableTickets = movie.capacity - movie.tickets_sold;
  ticketNum.textContent = `${availableTickets} remaining tickets`;

  buyButton.textContent = availableTickets === 0 ? "Sold Out" : "Buy Ticket";
  buyButton.disabled = availableTickets === 0;

  // handle ticket buying
  buyButton.onclick = () => {
    if (availableTickets > 0) {
      availableTickets -= 1;
      ticketNum.textContent = `${availableTickets} remaining tickets`;

      // PATCH tickets_sold
      fetch(`http://localhost:3000/films/${movie.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ tickets_sold: movie.tickets_sold + 1 }),
      })
        .then((res) => res.json())
        .then((updatedMovie) => {
          movie.tickets_sold = updatedMovie.tickets_sold;
        })
        .catch((err) => console.error("Error updating tickets_sold:", err));

      // POST new ticket
      fetch(`http://localhost:3000/tickets`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          film_id: movie.id,
          number_of_tickets: 1,
        }),
      })
        .then((res) => res.json())
        .then((newTicket) => console.log("Ticket created:", newTicket))
        .catch((err) => console.error("Error creating ticket:", err));

      if (availableTickets === 0) {
        buyButton.textContent = "Sold Out";
        buyButton.disabled = true;

        // update sidebar li to sold-out
        [...filmsList.children].forEach((li) => {
          if (li.textContent.includes(movie.title)) {
            li.classList.add("sold-out");
          }
        });
      }
    }
  };
}

// Initial load
loadFilms();
