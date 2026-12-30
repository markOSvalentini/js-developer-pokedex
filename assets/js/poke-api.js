
const pokeApi = {}

function convertPokeApiDetailToPokemon(pokeDetail) {
    const pokemon = new Pokemon()
    pokemon.number = pokeDetail.id
    pokemon.name = pokeDetail.name

    const types = pokeDetail.types.map((typeSlot) => typeSlot.type.name)
    const [type] = types

    pokemon.types = types
    pokemon.type = type

    const { dream_world, 'official-artwork': artwork } = pokeDetail.sprites.other
    pokemon.photo = dream_world.front_default || artwork.front_default

    pokemon.height = pokeDetail.height / 10
    pokemon.weight = pokeDetail.weight / 10
    pokemon.abilities = pokeDetail.abilities.map((slot) => slot.ability.name)
    pokemon.stats = pokeDetail.stats.map((slot) => ({
        name: slot.stat.name,
        value: slot.base_stat
    }))

    return pokemon
}

function fetchJson(url) {
    return fetch(url).then((response) => {
        if (!response.ok) {
            throw new Error(`Erro ${response.status} ao buscar ${url}`)
        }
        return response.json()
    })
}

pokeApi.getPokemonDetail = (pokemon) => {
    return fetchJson(pokemon.url)
        .then(convertPokeApiDetailToPokemon)
}

pokeApi.getPokemons = (offset = 0, limit = 5) => {
    const url = `https://pokeapi.co/api/v2/pokemon?offset=${offset}&limit=${limit}`

    return fetchJson(url)
        .then((jsonBody) => jsonBody.results)
        .then((pokemons) => pokemons.map(pokeApi.getPokemonDetail))
        .then((detailRequests) => Promise.all(detailRequests))
        .then((pokemonsDetails) => pokemonsDetails)
}
