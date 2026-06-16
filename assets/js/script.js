// Mini-libreria — Settimana VII Giorno I — Versione completa

// === Classi ===

class Libro {
  static contatore = 0;

  constructor(titolo, autore, anno) {
    this.id = ++Libro.contatore;
    this.titolo = titolo;
    this.autore = autore;
    this.anno = anno;
    this.letto = false;
  }

  segnaComeLetto() {
    this.letto = true;
  }

  formato() {
    return "cartaceo";
  }
}

class LibroDigitale extends Libro {
  constructor(titolo, autore, anno, dimensioneMb) {
    super(titolo, autore, anno);
    this.dimensioneMb = dimensioneMb;
  }

  formato() {
    return `digitale (${this.dimensioneMb} MB)`;
  }
}

// Definizione della key

const STORAGE_KEY = "libri";


// === Funzioni di Persistenza dati ===

// Salva l'array convertito in JSON 

function salvaLibri() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(libri));
}

// Carica i libri e ricostruisce

function caricaLibri() {
  const datiRaw = localStorage.getItem(STORAGE_KEY);
  if (!datiRaw) return [];
  const oggettiFormattati = JSON.parse(datiRaw).map(d => {
    let istanzaLibro;
    if (d.dimensioneMb !== undefined) {
      istanzaLibro = new LibroDigitale(d.titolo, d.autore, d.anno, d.dimensioneMb);
    } else {
      istanzaLibro = new Libro(d.titolo, d.autore, d.anno);
    }
    
    istanzaLibro.id = d.id;
    istanzaLibro.letto = d.letto;
    
    return istanzaLibro;
  });

  if (oggettiFormattati.length > 0) {
    Libro.contatore = Math.max(...oggettiFormattati.map(l => l.id));
  }

  return oggettiFormattati;
}


// === Stato ===

// Cambiato da const a let

let libri = caricaLibri();


// === Render ===

function renderLibri() {
 
  const html = libri.map(l => `
    <li class="${l.letto ? 'letto' : ''}" data-id="${l.id}">
      <div class="info">
        <span class="titolo">${l.titolo}</span>
        <span class="badge-formato">${l.formato()}</span>
        <div class="meta">${l.autore} — ${l.anno}</div>
      </div>
      <div class="azioni">
        ${l.letto 
          ? `<span>✓ letto</span>` 
          : `<button data-azione="leggi">Segna come letto</button>`
        }
        <button data-azione="rimuovi">Rimuovi</button>
      </div>
    </li>
  `).join("");

  document.getElementById("lista-libri").innerHTML = html;
  document.getElementById("contatore").textContent = libri.length;
}


// === Eventi ===

// Mostra/nasconde il campo "dimensione"

document.getElementById("formato").addEventListener("change", (e) => {
  const campo = document.getElementById("campo-dimensione");
  if (e.target.value === "digitale") {
    campo.removeAttribute("hidden");
  } else {
    campo.setAttribute("hidden", "");
  }
});

// Submit del form

document.getElementById("aggiungi-libro").addEventListener("submit", (e) => {
  e.preventDefault();

  const titolo = document.getElementById("titolo").value;
  const autore = document.getElementById("autore").value;
  const anno = parseInt(document.getElementById("anno").value);
  const formato = document.getElementById("formato").value;

  let nuovo;
  if (formato === "digitale") {
    const dim = parseFloat(document.getElementById("dimensione").value) || 0;
    nuovo = new LibroDigitale(titolo, autore, anno, dim);
  } else {
    nuovo = new Libro(titolo, autore, anno);
  }

  libri.push(nuovo);
  
  // Archiviazione sincrona nel local storage

  salvaLibri();
  
  renderLibri();
  e.target.reset();
  document.getElementById("campo-dimensione").setAttribute("hidden", "");
});

// Gestione unificata degli eventi sul contenitore

document.getElementById("lista-libri").addEventListener("click", (e) => {
  
  const bottone = e.target.closest("[data-azione]");
  if (!bottone) return;

  const card = bottone.closest("li");
  const id = parseInt(card.dataset.id);
  const azione = bottone.dataset.azione; 

  if (azione === "leggi") {
    const libro = libri.find(l => l.id === id);
    if (libro) libro.segnaComeLetto();
  } 
  else if (azione === "rimuovi") {
    libri = libri.filter(l => l.id !== id);
  }

  // Sincronizziamo lo stato aggiornato nel browser

  salvaLibri();
  renderLibri();
});

// Event listener sul bottone (svuota)

document.getElementById("svuota-tutto").addEventListener("click", () => {
  libri = []; 
  localStorage.removeItem(STORAGE_KEY); 
  renderLibri();
});


// === Render iniziale ===

renderLibri();