const pokemonList = document.getElementById('pokemonList')
const loadMoreButton = document.getElementById('loadMoreButton')
const statusMessage = document.getElementById('statusMessage')
const pokemonModal = document.getElementById('pokemonModal')

const maxRecords = 151
const limit = 10
let offset = 0

const loadedPokemons = new Map()

const statLabels = {
    'hp': 'HP',
    'attack': 'Ataque',
    'defense': 'Defesa',
    'special-attack': 'Ataque esp.',
    'special-defense': 'Defesa esp.',
    'speed': 'Velocidade'
}

function convertTypesToList(types) {
    return `
        <ol class="types">
            ${types.map((type) => `<li class="type ${type}">${type}</li>`).join('')}
        </ol>
    `
}

function convertPokemonToLi(pokemon) {
    return `
        <li class="pokemon ${pokemon.type}" data-number="${pokemon.number}"
            role="button" tabindex="0" aria-label="Ver detalhes de ${pokemon.name}">
            <span class="number">#${pokemon.number}</span>
            <span class="name">${pokemon.name}</span>

            <div class="detail">
                ${convertTypesToList(pokemon.types)}

                <img src="${pokemon.photo}"
                     alt="${pokemon.name}">
            </div>
        </li>
    `
}

function convertPokemonToDetail(pokemon) {
    const stats = pokemon.stats.map((stat) => `
        <li>
            <span>${statLabels[stat.name] || stat.name}</span>
            <meter min="0" max="255" value="${stat.value}"></meter>
            <strong>${stat.value}</strong>
        </li>
    `).join('')

    return `
        <header class="modal-header ${pokemon.type}">
            <button type="button" class="modal-close" aria-label="Fechar">&times;</button>
            <span class="number">#${pokemon.number}</span>
            <h2 id="modalName" class="name">${pokemon.name}</h2>
            ${convertTypesToList(pokemon.types)}
            <img src="${pokemon.photo}" alt="${pokemon.name}">
        </header>

        <div class="modal-body">
            <dl>
                <dt>Altura</dt>
                <dd>${pokemon.height.toLocaleString('pt-BR')} m</dd>
                <dt>Peso</dt>
                <dd>${pokemon.weight.toLocaleString('pt-BR')} kg</dd>
                <dt>Habilidades</dt>
                <dd class="abilities">${pokemon.abilities.join(', ')}</dd>
            </dl>

            <h3>Status base</h3>
            <ul class="stats">${stats}</ul>
        </div>
    `
}

function loadPokemonItens() {
    const pageSize = Math.min(limit, maxRecords - offset)

    loadMoreButton.disabled = true
    statusMessage.textContent = 'Carregando...'

    pokeApi.getPokemons(offset, pageSize)
        .then((pokemons) => {
            pokemons.forEach((pokemon) => loadedPokemons.set(pokemon.number, pokemon))
            pokemonList.insertAdjacentHTML('beforeend', pokemons.map(convertPokemonToLi).join(''))

            offset += pageSize
            statusMessage.textContent = ''
            loadMoreButton.textContent = 'Load More'

            if (offset >= maxRecords) {
                loadMoreButton.remove()
            }
        })
        .catch((error) => {
            console.error(error)
            statusMessage.textContent = 'Não foi possível carregar os Pokémon. Verifique sua conexão.'
            loadMoreButton.textContent = 'Tentar novamente'
        })
        .finally(() => {
            loadMoreButton.disabled = false
        })
}

function openPokemonDetail(card) {
    const pokemon = loadedPokemons.get(Number(card.dataset.number))

    pokemonModal.innerHTML = convertPokemonToDetail(pokemon)
    pokemonModal.showModal()
}

pokemonList.addEventListener('click', (event) => {
    const card = event.target.closest('.pokemon')

    if (card) {
        openPokemonDetail(card)
    }
})

pokemonList.addEventListener('keydown', (event) => {
    const card = event.target.closest('.pokemon')

    if (card && (event.key === 'Enter' || event.key === ' ')) {
        event.preventDefault()
        openPokemonDetail(card)
    }
})

pokemonModal.addEventListener('click', (event) => {
    if (event.target === pokemonModal || event.target.closest('.modal-close')) {
        pokemonModal.close()
    }
})

loadMoreButton.addEventListener('click', loadPokemonItens)

loadPokemonItens()
