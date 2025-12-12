document.addEventListener('DOMContentLoaded', () => {
    // Ambil elemen-elemen DOM
    const todoForm = document.getElementById('todo-form');
    const todoInput = document.getElementById('todo-input');
    const todoDate = document.getElementById('todo-date');
    const todoList = document.getElementById('todo-list');
    const noTaskFound = document.getElementById('no-task-found');
    const filterSelect = document.getElementById('filter-select');
    const deleteAllButton = document.getElementById('delete-all-button');

    // Array untuk menyimpan daftar tugas
    let todos = [];

    // Muat tugas dari Local Storage saat aplikasi dimuat
    const loadTodos = () => {
        const storedTodos = localStorage.getItem('todos');
        if (storedTodos) {
            todos = JSON.parse(storedTodos);
        }
        renderTodos();
    };

    // Simpan tugas ke Local Storage
    const saveTodos = () => {
        localStorage.setItem('todos', JSON.stringify(todos));
    };

    // Render (Tampilkan) daftar tugas ke tabel
    const renderTodos = () => {
        // Tentukan tugas yang akan ditampilkan berdasarkan filter
        const selectedFilter = filterSelect.value;
        const filteredTodos = todos.filter(todo => {
            if (selectedFilter === 'all') {
                return true;
            } else if (selectedFilter === 'completed') {
                return todo.completed;
            } else if (selectedFilter === 'pending') {
                return !todo.completed;
            }
        });

        // Kosongkan daftar tugas yang ada di DOM
        todoList.innerHTML = '';

        // Tampilkan pesan 'Belum ada tugas ditemukan' jika tidak ada tugas
        if (filteredTodos.length === 0) {
            noTaskFound.style.display = 'table-row'; // Tampilkan baris pesan
        } else {
            noTaskFound.style.display = 'none'; // Sembunyikan baris pesan

            // Iterasi dan tambahkan tugas ke tabel
            filteredTodos.forEach((todo, index) => {
                // Tentukan nomor urut. Karena kita menggunakan filteredTodos, 
                // kita perlu nomor urut yang benar untuk filtered list.
                // Jika ingin nomor urut berdasarkan semua tugas, gunakan `index` dari `filteredTodos` + 1
                const displayedIndex = todoList.children.length + 1; 
                
                // Buat elemen baris (<tr>)
                const row = document.createElement('tr');
                row.className = `border-b hover:bg-gray-50 ${todo.completed ? 'bg-green-50/50' : ''}`;
                
                // Isi baris dengan data tugas
                row.innerHTML = `
                    <td class="px-3 py-3 text-center w-10 text-gray-900 font-medium">${displayedIndex}</td>
                    <td class="px-6 py-4 text-gray-900 ${todo.completed ? 'line-through text-gray-500' : 'font-medium'}">
                        ${todo.text}
                    </td>
                    <td class="px-4 py-3 text-center text-gray-900 whitespace-nowrap">
                        ${todo.date}
                    </td>
                    <td class="px-4 py-3 text-center whitespace-nowrap">
                        <button class="toggle-button text-white rounded p-1.5 text-xs font-semibold mr-2 transition duration-300
                            ${todo.completed ? 'bg-yellow-500 hover:bg-yellow-600' : 'bg-green-500 hover:bg-green-600'}" 
                            data-id="${todo.id}">
                            ${todo.completed ? 'Pending' : 'Done'}
                        </button>
                        <button class="delete-button bg-red-500 text-white rounded p-1.5 text-xs font-semibold hover:bg-red-600 transition duration-300"
                            data-id="${todo.id}">
                            Delete
                        </button>
                    </td>
                `;
                
                // Tambahkan baris ke body tabel
                todoList.appendChild(row);
            });
        }
    };

    // Tambahkan tugas baru
    const addTodo = (event) => {
        event.preventDefault(); // Mencegah form melakukan submit default

        const text = todoInput.value.trim();
        const date = todoDate.value; // Ambil nilai tanggal

        if (text && date) {
            const newTodo = {
                id: Date.now(), // ID unik berdasarkan timestamp
                text: text,
                date: date,
                completed: false
            };

            todos.push(newTodo);
            saveTodos();
            renderTodos();

            // Reset form
            todoInput.value = '';
            todoDate.value = '';
        } else {
            alert('Tugas dan Tanggal harus diisi!');
        }
    };

    // Toggle status tugas (Selesai/Belum Selesai)
    const toggleTodoStatus = (id) => {
        todos = todos.map(todo => {
            if (todo.id === id) {
                return { ...todo, completed: !todo.completed };
            }
            return todo;
        });
        saveTodos();
        renderTodos();
    };

    // Hapus tugas
    const deleteTodo = (id) => {
        todos = todos.filter(todo => todo.id !== id);
        saveTodos();
        renderTodos();
    };
    
    // Hapus semua tugas
    const deleteAllTodos = () => {
        if (todos.length === 0) {
            alert("Tidak ada tugas untuk dihapus.");
            return;
        }
        
        if (confirm("Apakah Anda yakin ingin menghapus SEMUA tugas? Tindakan ini tidak dapat dibatalkan.")) {
            todos = []; 
            saveTodos();
            renderTodos();
        }
    }

    // Listener untuk form submit (tambah tugas)
    todoForm.addEventListener('submit', addTodo);

    // Listener untuk toggle dan delete (menggunakan delegation)
    todoList.addEventListener('click', (event) => {
        const target = event.target;
        
        // Cek jika target adalah tombol toggle
        if (target.classList.contains('toggle-button')) {
            const id = parseInt(target.dataset.id); // Ambil ID dari data-id
            toggleTodoStatus(id);
        } 
        
        // Cek jika target adalah tombol delete
        else if (target.classList.contains('delete-button')) {
            const id = parseInt(target.dataset.id);
            if (confirm("Yakin ingin menghapus tugas ini?")) {
                deleteTodo(id);
            }
        }
    });
    
    // Listener untuk filter tugas
    filterSelect.addEventListener('change', renderTodos);
    
    // Listener untuk tombol Delete All
    deleteAllButton.addEventListener('click', deleteAllTodos);

    // Muat tugas saat halaman dimuat
    loadTodos();
});