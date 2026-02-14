// Do your work here...
console.log("Hello, world!");

const STORAGE_KEY = "BOOKESHELF_APP";
const RENDER_EVENT = "render-book";
const SAVED_EVENT = "saved-book";

let books = [];

let isEditing = false;
let editedBookId = null;

function isStorageExist() {
  if (typeof Storage === undefined) {
    alert("Your browser doesn't support local storage");
    return false;
  }
  return true;
}

function generateId() {
  return +new Date();
}

function generateBookObject(id, title, author, year, isComplete) {
  return {
    id,
    title,
    author,
    year: parseInt(year),
    isComplete,
  };
}

function findBook(bookId) {
  for (const bookItem of books) {
    if (bookItem.id === bookId) {
      return bookItem;
    }
  }
  return null;
}

function findBookIndex(bookId) {
  for (const index in books) {
    if (books[index].id === bookId) {
      return index;
    }
  }
  return -1;
}

function saveData() {
  if (isStorageExist()) {
    const parsed = JSON.stringify(books);
    localStorage.setItem(STORAGE_KEY, parsed);
    document.dispatchEvent(new Event(SAVED_EVENT));
  }
}

function loadDataFromStorage() {
  const serializedData = localStorage.getItem(STORAGE_KEY);
  let data = JSON.parse(serializedData);

  if (data != null) {
    for (const book of data) {
      books.push(book);
    }
  }
  document.dispatchEvent(new Event(RENDER_EVENT));
}

function makeBook(bookObject) {
  const textTitle = document.createElement("h3");
  textTitle.innerText = bookObject.title;
  textTitle.setAttribute("data-testid", "bookItemTitle");

  const textAuthor = document.createElement("p");
  textAuthor.innerText = `Penulis: ${bookObject.author}`;
  textAuthor.setAttribute("data-testid", "bookItemAuthor");

  const textYear = document.createElement("p");
  textYear.innerText = `Tahun: ${bookObject.year}`;
  textYear.setAttribute("data-testid", "bookItemYear");

  const actionContainer = document.createElement("div");

  const toggleButton = document.createElement("button");
  toggleButton.setAttribute("data-testid", "bookItemIsCompleteButton");

  if (bookObject.isComplete) {
    toggleButton.innerText = "Belum selesai dibaca!";
    toggleButton.addEventListener("click", function() {
        undoBookFromCompleted(bookObject.id)
    });
  }else{
    toggleButton.innerText = 'Selesai dibaca!'
    toggleButton.addEventListener('click', function(){
        addBookToCompleted(bookObject.id)
    })
  }

   const deleteButton = document.createElement('button')
   deleteButton.innerText = 'Hapus Buku'
   deleteButton.setAttribute('data-testid', 'bookItemDeleteButton')
   deleteButton.addEventListener('click', function(){
    removeBook(bookObject.id)
   })

   const editButton = document.createElement('button')
   editButton.innerText = 'Edit Buku'
   editButton.setAttribute('data-testid', 'bookItemEditButton')
   editButton.addEventListener('click', function(){
    fillFormToEdit(bookObject.id)
   })

   actionContainer.append(toggleButton, deleteButton, editButton)

   const container = document.createElement('div')
   container.setAttribute('data-bookid', bookObject.id)
   container.setAttribute('data-testid', 'bookItem')
   container.append(textTitle, textAuthor, textYear, actionContainer)

   return container
}

function addBook() {
  const textTitle = document.getElementById('bookFormTitle').value;
  const textAuthor = document.getElementById('bookFormAuthor').value;
  const textYear = document.getElementById('bookFormYear').value;
  
  const isComplete = document.getElementById('bookFormIsComplete').checked;

  const generatedID = generateId();
  const bookObject = generateBookObject(generatedID, textTitle, textAuthor, textYear, isComplete);
  
  books.push(bookObject);

  document.dispatchEvent(new Event(RENDER_EVENT));
  saveData();
}

function fillFormToEdit(bookId) {
  const bookTarget = findBook(bookId);
  if (bookTarget === null) return;

  // 1. Isi form dengan data lama
  document.getElementById('bookFormTitle').value = bookTarget.title;
  document.getElementById('bookFormAuthor').value = bookTarget.author;
  document.getElementById('bookFormYear').value = bookTarget.year;
  document.getElementById('bookFormIsComplete').checked = bookTarget.isComplete;

  // 2. Ubah mode menjadi edit
  isEditing = true;
  editedBookId = bookId;

  // 3. Ubah teks tombol submit agar user sadar sedang mode edit
  const submitButton = document.getElementById('bookFormSubmit');
  submitButton.innerHTML = 'Edit Buku';

  // 4. Scroll ke form agar user melihatnya
  document.getElementById('bookForm').scrollIntoView({ behavior: 'smooth' });
}

function updateBookData() {
  const bookTargetIndex = findBookIndex(editedBookId);

  if (bookTargetIndex === -1) return;

  // Ambil data baru dari form
  const textTitle = document.getElementById('bookFormTitle').value;
  const textAuthor = document.getElementById('bookFormAuthor').value;
  const textYear = document.getElementById('bookFormYear').value;
  const isComplete = document.getElementById('bookFormIsComplete').checked;

  // Update data di array books
  books[bookTargetIndex] = generateBookObject(editedBookId, textTitle, textAuthor, textYear, isComplete);

  // Reset mode edit
  isEditing = false;
  editedBookId = null;

  // Kembalikan teks tombol submit
  const submitButton = document.getElementById('bookFormSubmit');
  submitButton.innerHTML = 'Masukkan Buku ke rak <span>Belum selesai dibaca</span>';

  document.dispatchEvent(new Event(RENDER_EVENT));
  saveData();
}
// -----------------------------------------------------

function addBookToCompleted(bookId) {
  const bookTarget = findBook(bookId);
  if (bookTarget == null) return;
  bookTarget.isComplete = true;
  document.dispatchEvent(new Event(RENDER_EVENT));
  saveData();
}

function undoBookFromCompleted(bookId) {
  const bookTarget = findBook(bookId);
  if (bookTarget == null) return;
  bookTarget.isComplete = false;
  document.dispatchEvent(new Event(RENDER_EVENT));
  saveData();
}

function removeBook(bookId) {
  const bookTargetIndex = findBookIndex(bookId);
  if (bookTargetIndex === -1) return;
  books.splice(bookTargetIndex, 1);
  document.dispatchEvent(new Event(RENDER_EVENT));
  saveData();
}

// --- EVENT LISTENERS ---

document.addEventListener('DOMContentLoaded', function () {
  if (isStorageExist()) {
    loadDataFromStorage();
  }

  const submitForm = document.getElementById('bookForm');
  submitForm.addEventListener('submit', function (event) {
    event.preventDefault();

    // Cek apakah sedang mode EDIT atau mode TAMBAH BARU
    if (isEditing) {
      updateBookData();
    } else {
      addBook();
    }
    
    // Reset form
    event.target.reset(); 
  });

  // --- KRITERIA OPSIONAL 1: Fitur Pencarian ---
  const searchForm = document.getElementById('searchBook');
  searchForm.addEventListener('submit', function (event) {
    event.preventDefault();
    const searchTitle = document.getElementById('searchBookTitle').value.toLowerCase();
    
    // Ambil semua elemen buku yang sudah dirender
    const bookItems = document.querySelectorAll('[data-testid="bookItem"]');
    
    for (const item of bookItems) {
      // Ambil teks judul di dalam elemen tersebut
      const title = item.querySelector('[data-testid="bookItemTitle"]').innerText.toLowerCase();
      
      // Logika filtering sederhana (Show/Hide)
      if (title.includes(searchTitle)) {
        item.style.display = 'block';
      } else {
        item.style.display = 'none';
      }
    }
  });

  // UX Tambahan: Update teks tombol saat checkbox dicentang (hanya jika TIDAK sedang edit)
  const inputIsComplete = document.getElementById('bookFormIsComplete');
  inputIsComplete.addEventListener('change', function() {
    if (!isEditing) { // Agar tidak menimpa teks "Edit Buku"
      const submitButtonSpan = document.querySelector('#bookFormSubmit span');
      if (inputIsComplete.checked) {
          submitButtonSpan.innerText = 'Selesai dibaca';
      } else {
          submitButtonSpan.innerText = 'Belum selesai dibaca';
      }
    }
  });
});

document.addEventListener(RENDER_EVENT, function () {
  const incompleteBookList = document.getElementById('incompleteBookList');
  const completeBookList = document.getElementById('completeBookList');

  incompleteBookList.innerHTML = '';
  completeBookList.innerHTML = '';

  for (const bookItem of books) {
    const bookElement = makeBook(bookItem);
    if (!bookItem.isComplete) {
      incompleteBookList.append(bookElement);
    } else {
      completeBookList.append(bookElement);
    }
  }
});

const toggleBtn = document.getElementById('toggle-btn');
const closeBtn = document.getElementById('cls-btn');
const sidebar = document.getElementById('add-new');

function toggleSideBar(){
  sidebar.classList.toggle('active')
}

toggleBtn.addEventListener('click', toggleSideBar);
closeBtn.addEventListener('click', toggleSideBar);
