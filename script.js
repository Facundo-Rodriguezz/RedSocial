const urlBase = "https://jsonplaceholder.typicode.com/posts"; // URL base de la API

//inicio los posteos como un array vacio
let posts = [];

function getData() {
  fetch(urlBase)
    .then((response) => response.json())
    .then((data) => {
      posts = data;
      renderPostList();
    })
    .catch((error) => console.error("Error al cargar el posteo", error));
}
// llamo a getData al cargar la pagina
getData();

function renderPostList() {
  const postList = document.getElementById("postList");
  postList.innerHTML = ""; 

  posts.forEach((post) => {
    const listItem = document.createElement("li");
    listItem.classList.add("postItem");
    listItem.innerHTML = `
    <strong>${post.title}</strong>
    <p>${post.body}</p>
    <button onclick="editPost(${post.id})">Editar</button>
    <button onclick="deletePost(${post.id})">Eliminar</button>
    <div id="editForm-${post.id}" class="editForm" style="display:none;">
        <label for="editTitle-${post.id}">Título:</label>
        <input type="text" id="editTitle-${post.id}" value="${post.title}" required>
        <label for="editBody">Comentario:</label>
        <textarea id="editBody-${post.id}" required>${post.body}</textarea>
        <button onclick="updatePost(${post.id})">Guardar</button>
        <button onclick="cancelEdit(${post.id})">Cancelar</button>
    </div>`;
    postList.appendChild(listItem);
  });
}

function postData() {
  const postTitle = document.getElementById("postTitle").value;
  const postBody = document.getElementById("postBody").value;

  if (postTitle.trim() === '' || postBody.trim() === '') {
    alert("Por favor, complete todos los campos.");
    return;
  }

  fetch(urlBase, {
    method: "POST",
    body: JSON.stringify({
      title: postTitle,
      body: postBody,
      userId: 1,
    }),
    headers: {
      "Content-type": "application/json; charset=UTF-8",
    },
  })
    .then((res) => res.json())
    .then(data => {
      
      const newId = posts.length > 0 ? Math.max(...posts.map(p => p.id)) + 1 : 1;
      data.id = newId;

      posts.unshift(data); 
      renderPostList();

     
      document.getElementById("postTitle").value = '';
      document.getElementById("postBody").value = '';
    })
    .catch((error) => console.error("Error al crear el posteo", error));
}

function editPost(id) {
  const editForm = document.getElementById(`editForm-${id}`);
  editForm.style.display = (editForm.style.display == 'none') ? 'block' : 'none';

}

function updatePost(id) {
  const editTitle = document.getElementById(`editTitle-${id}`).value;
  const editBody = document.getElementById(`editBody-${id}`).value;

  // si es un post nuevo (id > 100), solo lo actualizamos en el array local
  if (id > 100) {
    const index = posts.findIndex(post => post.id === id);
    if (index !== -1) {
      posts[index].title = editTitle;
      posts[index].body = editBody;
    }
    renderPostList();
    return;
  }

  // si es un post original (id entre 1 y 100), hacemos PUT en la API
  fetch(`${urlBase}/${id}`, {
    method: 'PUT',
    body: JSON.stringify({
      id: id,
      title: editTitle,
      body: editBody,
      userId: 1,
    }),
    headers: {
      'Content-type': 'application/json; charset=UTF-8',
    },
  })
    .then(res => res.json())
    .then(data => {
      const index = posts.findIndex(post => post.id === id);
      if (index !== -1) {
        posts[index] = data;
      }
      renderPostList();
    })
    .catch(error => console.error('Error al actualizar el posteo', error));
}


function cancelEdit(id) {
  const editForm = document.getElementById(`editForm-${id}`);
  editForm.style.display = 'none';
}
function deletePost(id) {
  fetch(`${urlBase}/${id}`, {
    method: "DELETE",
  })
  .then(res => {
    if (res.ok) {
      posts = posts.filter(post => post.id !== id);
      renderPostList();
    } else {
      alert("No se pudo eliminar el posteo.");
    }
  })
  .catch(error => console.error('Error al eliminar el posteo', error));
}
