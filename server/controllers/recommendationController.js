const AppDataSource = require('../config/data-source');
const Book = require('../entities/Book');

function bookRepo() {
  return AppDataSource.getRepository(Book);
}


exports.getRecommendations = async (req, res) => {
  try {
    
    const allBooks = await bookRepo().find();
    const myBooks = allBooks.filter((b) => b.user_id === req.user.id);

    const ownedKey = (b) => `${b.title.trim().toLowerCase()}::${b.author.trim().toLowerCase()}`;
    const ownedSet = new Set(myBooks.map(ownedKey));

    
    const genreSource = myBooks.filter((b) => ['reading', 'completed'].includes(b.status));
    const pool = (genreSource.length ? genreSource : myBooks).map((b) => b.genre).filter(Boolean);
    const genreFreq = {};
    pool.forEach((g) => {
      const k = g.trim().toLowerCase();
      genreFreq[k] = (genreFreq[k] || 0) + 1;
    });
    const topGenres = new Set(
      Object.entries(genreFreq)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([g]) => g)
    );

    
    const similarUserIds = new Set(
      allBooks
        .filter((b) => b.user_id !== req.user.id && ownedSet.has(ownedKey(b)))
        .map((b) => b.user_id)
    );

    
    const candidates = {};
    for (const b of allBooks) {
      if (b.user_id === req.user.id) continue;
      const key = ownedKey(b);
      if (ownedSet.has(key)) continue;

      if (!candidates[key]) {
        candidates[key] = {
          title: b.title,
          author: b.author,
          genre: b.genre,
          price: b.price,
          pages: b.pages,
          popularity: 0,
          collab: 0,
          genreMatch: 0,
        };
      }
      
      if (candidates[key].price == null && b.price != null) candidates[key].price = b.price;
      if (candidates[key].pages == null && b.pages != null) candidates[key].pages = b.pages;

      candidates[key].popularity += 1;
      if (similarUserIds.has(b.user_id)) candidates[key].collab += 1;
      if (b.genre && topGenres.has(b.genre.trim().toLowerCase())) candidates[key].genreMatch = 1;
    }

    let list = Object.values(candidates);
    const basis = myBooks.length === 0 ? 'popular' : 'genre_and_similar_readers';

    if (basis === 'popular') {
      list.sort((a, b) => b.popularity - a.popularity);
    } else {
      list = list
        .map((c) => ({ ...c, score: c.genreMatch * 3 + c.collab * 2 + c.popularity }))
        .sort((a, b) => b.score - a.score);
    }

    const recommendations = list
      .slice(0, 8)
      .map(({ title, author, genre, price, pages }) => ({ title, author, genre, price, pages }));

    res.json({ basis, top_genres: [...topGenres], recommendations });
  } catch (err) {
    console.error('Recommendation error:', err);
    res.status(500).json({ message: 'Could not generate recommendations.' });
  }
};