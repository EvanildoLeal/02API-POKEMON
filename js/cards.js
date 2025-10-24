let offset = 0
const limit = 20
let modoPesquisa = false

// Função para fazer fetch com tratamento de CORS
const fetchComCORS = async (url) => {
    try {
        // Tentativa 1: Fetch normal
        let response = await fetch(url)
        
        // Se der CORS, tentar com proxy
        if (!response.ok && response.status === 0) {
            console.log("🔄 Tentando com proxy CORS...")
            const proxyUrl = `https://corsproxy.io/?${encodeURIComponent(url)}`
            response = await fetch(proxyUrl)
        }
        
        return response
    } catch (error) {
        console.log("🔄 Usando proxy alternativo...")
        // Proxy alternativo
        const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`
        return await fetch(proxyUrl)
    }
}

const getCards = async (nomePokemon = null) => {
    try {
        let url
        if (nomePokemon) {
            url = `https://api.pokemontcg.io/v1/cards?name=${nomePokemon}`
            modoPesquisa = true
        } else {
            url = `https://api.pokemontcg.io/v1/cards?page=1&pageSize=${limit}`
        }

        console.log("🔍 Buscando:", url)
        
        const response = await fetchComCORS(url)

        if(!response.ok) {
            throw new Error("Erro ao buscar os cards!");
        }

        const data = await response.json() 
        const resultado = document.getElementById("container--cards")

        // Limpar resultados
        if (offset === 0 || nomePokemon) {
            resultado.textContent = ""
        }

        if(data.cards && data.cards.length) {
            data.cards.forEach( carta => {
                const img = document.createElement("img");
                img.src = carta.imageUrl;
                img.alt = carta.name;
                img.classList.add("card");
                
                // Adicionar fallback se imagem falhar
                img.onerror = function() {
                    console.log("❌ Imagem não carregada:", carta.name)
                    this.src = './src/assets/pokeball.ico'
                }
                
                resultado.appendChild(img);
            })

            // Mostrar/ocultar botão Carregar Mais
            const btnCarregarMais = document.getElementById("btnCarregarMais");
            if (nomePokemon || modoPesquisa) {
                btnCarregarMais.style.display = "none";
            } else {
                btnCarregarMais.style.display = data.cards.length === limit ? "block" : "none";
            }

        } else {
            resultado.textContent = "Nenhuma carta encontrada.";
            const btnCarregarMais = document.getElementById("btnCarregarMais");
            btnCarregarMais.style.display = "none";
        }

    } catch (error) {
        console.error("❌ Erro ao buscar os cards: ", error);
        const resultado = document.getElementById("container--cards");
        resultado.innerHTML = `
            <div style="color: white; text-align: center; font-size: 18px;">
                <p>⏳ API está lenta... Tentando novamente</p>
                <button onclick="getCards()" style="margin-top: 10px; padding: 10px; background: chocolate; color: white; border: none; border-radius: 5px; cursor: pointer;">
                    Tentar Novamente
                </button>
            </div>
        `;
        
        // Tentar novamente após 3 segundos
        setTimeout(() => {
            if (!modoPesquisa) getCards()
        }, 3000)
    }
}

// Carregar cards iniciais
getCards();

// Evento do botão Carregar Mais
document.getElementById("btnCarregarMais").addEventListener("click", function () {
    offset += limit;
    getCards();
});

// Funcionalidade de pesquisa
document.addEventListener('DOMContentLoaded', function() {
    const btnAbrirPesquisa = document.getElementById("btnAbrirPesquisa");
    const containerPesquisa = document.getElementById("containerPesquisa");
    const btnPesquisar = document.getElementById("btnPesquisar");
    const btnVoltar = document.getElementById("btnVoltar");
    const inputPesquisa = document.getElementById("inputPesquisa");

    // Abrir pesquisa
    btnAbrirPesquisa.addEventListener('click', function() {
        containerPesquisa.style.display = 'flex';
        btnAbrirPesquisa.style.display = 'none';
        inputPesquisa.focus();
    });

    // Fechar pesquisa
    btnVoltar.addEventListener('click', function() {
        containerPesquisa.style.display = 'none';
        btnAbrirPesquisa.style.display = 'block';
        inputPesquisa.value = '';
        modoPesquisa = false;
        offset = 0;
        getCards();
    });

    // Pesquisar Pokémon
    btnPesquisar.addEventListener('click', function() {
        const nomePokemon = inputPesquisa.value.trim();
        if (nomePokemon) {
            getCards(nomePokemon);
        } else {
            alert('Por favor, digite o nome de um Pokémon!');
        }
    });

    // Pesquisar com Enter
    inputPesquisa.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            const nomePokemon = inputPesquisa.value.trim();
            if (nomePokemon) {
                getCards(nomePokemon);
            }
        }
    });
});