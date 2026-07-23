const AppDataSource = require('../config/data-source');
const User = require('../entities/User');
const Book = require('../entities/Book');

function bookRepo() {
  return AppDataSource.getRepository(Book);
}
function userRepo() {
  return AppDataSource.getRepository(User);
}

function monthKey(date) {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}
function monthLabel(key) {
  const [y, m] = key.split('-');
  return new Date(Number(y), Number(m) - 1, 1).toLocaleDateString(undefined, { month: 'short', year: '2-digit' });
}

exports.getInsights = async (req, res) => {
  try {
    const [books, users] = await Promise.all([
      bookRepo().find({ relations: { user: true } }),
      userRepo().find(),
    ]);

    const totalBooks = books.length;
    const totalUsers = users.length;

    const statusCounts = { want_to_read: 0, reading: 0, completed: 0 };
    const genreCounts = {};
    const perUser = {}; 
    const monthCounts = {}; 
    const priceVsPages = []; 

    let priceSum = 0;
    let priceCount = 0;
    let maxPriceBook = null;
    let pagesSum = 0;
    let pagesCount = 0;

    for (const b of books) {
      if (statusCounts[b.status] !== undefined) statusCounts[b.status]++;

      const genre = (b.genre || '').trim() || 'Unsorted';
      genreCounts[genre] = (genreCounts[genre] || 0) + 1;

      if (b.price != null) {
        priceSum += Number(b.price);
        priceCount++;
        if (!maxPriceBook || Number(b.price) > Number(maxPriceBook.price)) maxPriceBook = b;
      }
      if (b.pages != null) {
        pagesSum += b.pages;
        pagesCount++;
      }
      if (b.price != null && b.pages != null) {
        priceVsPages.push({ title: b.title, price: Number(b.price), pages: b.pages });
      }

      if (b.created_at) {
        const key = monthKey(b.created_at);
        monthCounts[key] = (monthCounts[key] || 0) + 1;
      }

      if (!perUser[b.user_id]) {
        perUser[b.user_id] = { count: 0, pagesSum: 0, pagesCount: 0, name: b.user?.name || `User ${b.user_id}` };
      }
      perUser[b.user_id].count++;
      if (b.pages != null) {
        perUser[b.user_id].pagesSum += b.pages;
        perUser[b.user_id].pagesCount++;
      }
    }

    const genreBreakdown = Object.entries(genreCounts)
      .sort((a, b) => b[1] - a[1])
      .map(([genre, count]) => ({ genre, count }));
    const statusBreakdown = Object.entries(statusCounts).map(([status, count]) => ({ status, count }));

    
    const sortedMonthKeys = Object.keys(monthCounts).sort();
    let running = 0;
    const monthlyGrowth = sortedMonthKeys.map((key) => {
      running += monthCounts[key];
      return { month: monthLabel(key), added: monthCounts[key], total: running };
    });

    
    const topReaders = Object.values(perUser)
      .sort((a, b) => b.count - a.count)
      .slice(0, 5)
      .map((u) => ({ name: u.name, books: u.count }));

    const topGenre = genreBreakdown[0] || null;
    const avgBooksPerUser = totalUsers ? totalBooks / totalUsers : 0;
    const avgPrice = priceCount ? priceSum / priceCount : 0;
    const avgPages = pagesCount ? pagesSum / pagesCount : 0;

    const topReaderEntry = topReaders[0] || null;
    const topReader = topReaderEntry ? { name: topReaderEntry.name, books: topReaderEntry.books } : null;

    
    let shortReader = null;
    for (const data of Object.values(perUser)) {
      if (data.pagesCount >= 2) {
        const avg = data.pagesSum / data.pagesCount;
        if (!shortReader || avg < shortReader.avg) shortReader = { name: data.name, avg };
      }
    }


    const completionRate = totalBooks ? (statusCounts.completed / totalBooks) * 100 : 0;
    const genreDiversity = genreBreakdown.length; 
    const lastTwoMonths = monthlyGrowth.slice(-2);
    let growthRate = null;
    if (lastTwoMonths.length === 2 && lastTwoMonths[0].added > 0) {
      growthRate = ((lastTwoMonths[1].added - lastTwoMonths[0].added) / lastTwoMonths[0].added) * 100;
    }

   
    let priceLengthNote = null;
    if (priceVsPages.length >= 4) {
      const sorted = [...priceVsPages].sort((a, b) => a.pages - b.pages);
      const half = Math.floor(sorted.length / 2);
      const cheaperHalfAvgPrice = sorted.slice(0, half).reduce((s, b) => s + b.price, 0) / half;
      const longerHalfAvgPrice = sorted.slice(-half).reduce((s, b) => s + b.price, 0) / half;
      if (longerHalfAvgPrice > cheaperHalfAvgPrice * 1.1) {
        priceLengthNote = 'Longer books in the library tend to cost more on average.';
      } else if (cheaperHalfAvgPrice > longerHalfAvgPrice * 1.1) {
        priceLengthNote = 'Shorter books in the library tend to cost more on average - length isn\'t driving price here.';
      } else {
        priceLengthNote = 'Book price and page count don\'t show a strong relationship in this library.';
      }
    }

    const insights = [];
    if (topGenre) {
      insights.push(
        `${topGenre.genre} is the most-read genre across the library, with ${topGenre.count} book${topGenre.count === 1 ? '' : 's'}.`
      );
    }
    if (topReader) {
      insights.push(`${topReader.name} is the most active reader, with ${topReader.books} book${topReader.books === 1 ? '' : 's'} on their shelf.`);
    }
    if (shortReader) {
      insights.push(`${shortReader.name} tends to pick shorter books, averaging about ${Math.round(shortReader.avg)} pages per book.`);
    }
    if (statusCounts.reading) {
      insights.push(`${statusCounts.reading} book${statusCounts.reading === 1 ? ' is' : 's are'} currently being read across all users.`);
    }
    if (priceCount && maxPriceBook) {
      insights.push(
        `The average book in the library costs $${avgPrice.toFixed(2)}, and the most expensive is "${maxPriceBook.title}" at $${Number(maxPriceBook.price).toFixed(2)}.`
      );
    }
    insights.push(`On average, each user has ${avgBooksPerUser.toFixed(1)} books on their shelf.`);
    insights.push(`Readers finish ${completionRate.toFixed(0)}% of the books they add to their shelf.`);
    insights.push(`The library spans ${genreDiversity} distinct genre${genreDiversity === 1 ? '' : 's'}, showing a healthy variety of reading tastes.`);
    if (growthRate !== null) {
      const direction = growthRate >= 0 ? 'up' : 'down';
      insights.push(`New book additions are ${direction} ${Math.abs(growthRate).toFixed(0)}% compared to the previous month.`);
    }
    if (priceLengthNote) insights.push(priceLengthNote);

    res.json({
      totals: { users: totalUsers, books: totalBooks },
      status_breakdown: statusBreakdown,
      genre_breakdown: genreBreakdown,
      monthly_growth: monthlyGrowth,       
      price_vs_pages: priceVsPages,        
      top_readers: topReaders,             
      averages: {
        books_per_user: Number(avgBooksPerUser.toFixed(2)),
        price: Number(avgPrice.toFixed(2)),
        pages: Number(avgPages.toFixed(1)),
        completion_rate: Number(completionRate.toFixed(1)), 
        genre_diversity: genreDiversity,                     
      },
      top_reader: topReader,
      insights,
    });
  } catch (err) {
    console.error('Insights error:', err);
    res.status(500).json({ message: 'Could not generate insights.' });
  }
};