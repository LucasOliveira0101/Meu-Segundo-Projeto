const URL_API = "http://localhost:3000"

const elTitulo = document.querySelector("h1");
const elFiltro = document.getElementById("filtro");
const elTarefas = document.getElementById("tarefas");
const elNovaTarefaDescricao = document.getElementById("nova-tarefa");
const elAdicionarNovaTarefa = document.getElementById("adicionar-nova-tarefa");

let tarefas = []

function montarListaDeTarefas(tarefas) {
    elTarefas.innerHTML = ""
    tarefas.forEach(tarefa => {
        const elTarefaItem = document.createElement("li")
        elTarefaItem.classList.add(tarefa.completa ? "completa" : "pendente")

        const elTarefaDescricao = document.createElement("span")
        elTarefaDescricao.classList.add("descricao")
        elTarefaDescricao.innerText = tarefa.descricao

        const elTarefaStatus = document.createElement("span")
        elTarefaStatus.classList.add("status")
        elTarefaStatus.innerText = tarefa.completa ? "FEITO" : "A FAZER"
        
        const elTarefaApagar = document.createElement("button")
        elTarefaApagar.classList.add("apagar")
        elTarefaApagar.innerText = "Apagar"

        elTarefaItem.appendChild(elTarefaDescricao)
        elTarefaItem.appendChild(elTarefaStatus)
        elTarefaItem.appendChild(elTarefaApagar)

        elTarefaItem.addEventListener("click", () => definirStatusDaTarefa(tarefa.id, !tarefa.completa))
        elTarefaApagar.addEventListener("click", (evt) => {
            evt.stopPropagation()
            apagarTarefa(tarefa.id)
        })

        elTarefas.appendChild(elTarefaItem)
    })
}

async function definirStatusDaTarefa(id, completa) {
    try {
        const response = await fetch(`${URL_API}/tarefa/${id}/${completa ? 'completa' : 'incompleta'}`, {
            method: "PATCH",
            credentials: 'include'
        })

        if (response.ok) {
            await carregarTarefas()
        } else if (response.status === 401) {
            window.location.href = `${URL_API}/auth/github`
        } else {
            console.error("Erro ao atualizar status da tarefa:")
        }
    } catch {
        console.error("Erro de internet ao atualizar status da tarefa:")
    }
}      

async function apagarTarefa(id) {
    try {
        const response = await fetch(`${URL_API}/tarefa/${id}`, {
            method: "DELETE",
            credentials: 'include'
        })

        if (response.ok) {
            await carregarTarefas()            
        } else if (response.status === 401) {
            window.location.href = `${URL_API}/auth/github`
        } else {
            console.error("Erro ao apagar tarefa:")
        }
    } catch {
        console.error("Erro de internet ao apagar tarefa:")
    }
}      

async function carregarTarefas() {
    try {
        const response = await fetch(`${URL_API}/tarefas`, {
            credentials: 'include'
        })

        if (response.ok) {
            tarefas = await response.json()
            montarListaDeTarefas(tarefas)
            
        } else if (response.status === 401) {
            window.location.href = `${URL_API}/auth/github`
        } else {
            console.error("Erro ao carregar tarefas:")
        }
    } catch {
        console.error("Erro de internet ao carregar tarefas:",)
    }
}

async function adicionarNovaTarefa(descricao) {
    try {
        const response = await fetch(`${URL_API}/tarefa`, {
            method: "POST",
            credentials: 'include',
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                descricao,
                completa: false
            })
        })

        if (response.ok) {
            elNovaTarefaDescricao.value = ""
            await carregarTarefas()
        } else if (response.status === 401) {
            window.location.href = `${URL_API}/auth/github`
        } else {
            console.error("Erro ao criar nova tarefa:")
        }

    } catch {
        console.error("Erro de internet ao criar nova tarefa:")
    }
}

elFiltro.addEventListener("input", (event) => {
    const filtro = event.target.value.toLowerCase()
    const tarefasFiltradas = tarefas.filter(
        tarefa => tarefa.descricao.toLowerCase().includes(filtro)
    )
    montarListaDeTarefas(tarefasFiltradas)
})

elAdicionarNovaTarefa.addEventListener("click", evento => {
    const novaTarefaDescricao = elNovaTarefaDescricao.value.trim()
    if (novaTarefaDescricao !== "") {
        adicionarNovaTarefa(novaTarefaDescricao)    }
})

elTitulo.addEventListener("click", () => {
    document.body.attributes["data-theme"].value = 
        document.body.attributes["data-theme"].value !== "light"
            ? "light"
            : "dark"
    })

window.onload = carregarTarefas()