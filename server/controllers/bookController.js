const AppDataSource = require('../config/data-source');
const Book = require('../entities/Book');
const { validateBookFields } = require('../utils/bookValidation');

function getBookRepo() {
  return AppDataSource.getRepository(Book);
}

exports.getMyBooks = async (req, res) => {
  try {
    const where = { user_id: req.user.id };
    if (req.query.genre) where.genre = req.query.genre;
    if (req.query.status) where.status = req.query.status;

    const books = await getBookRepo().find({
      where,
      order: { genre: 'ASC', title: 'ASC' },
    });
    res.json({ books });
  } catch (err) {
    console.error('Get books error:', err);
    res.status(500).json({ message: 'Could not load your books.' });
  }
};

exports.getBookById = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ message: 'Invalid book id.' });

    const book = await getBookRepo().findOneBy({ id, user_id: req.user.id });
    if (!book) return res.status(404).json({ message: 'Book not found.' });
    res.json({ book });
  } catch (err) {
    console.error('Get book error:', err);
    res.status(500).json({ message: 'Could not load this book.' });
  }
};

exports.createBook = async (req, res) => {
  try {
    const { errors, values } = validateBookFields(req.body, { requireTitleAuthor: true });
    if (errors.length) {
      return res.status(400).json({ message: errors[0] });
    }

    const bookRepo = getBookRepo();
    const book = bookRepo.create({
      user_id: req.user.id,
      ...values,
    });
    await bookRepo.save(book);
    res.status(201).json({ book });
  } catch (err) {
    console.error('Create book error:', err);
    res.status(500).json({ message: 'Could not add this book.' });
  }
};

exports.updateBook = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ message: 'Invalid book id.' });

    const bookRepo = getBookRepo();
    const book = await bookRepo.findOneBy({ id, user_id: req.user.id });
    if (!book) return res.status(404).json({ message: 'Book not found.' });

    const { errors, values } = validateBookFields(req.body, { requireTitleAuthor: false });
    if (errors.length) {
      return res.status(400).json({ message: errors[0] });
    }

    Object.assign(book, values);
    await bookRepo.save(book);
    res.json({ book });
  } catch (err) {
    console.error('Update book error:', err);
    res.status(500).json({ message: 'Could not update this book.' });
  }
};

exports.deleteBook = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ message: 'Invalid book id.' });

    const bookRepo = getBookRepo();
    const result = await bookRepo.delete({ id, user_id: req.user.id });
    if (!result.affected) return res.status(404).json({ message: 'Book not found.' });
    res.json({ message: 'Book deleted.', id });
  } catch (err) {
    console.error('Delete book error:', err);
    res.status(500).json({ message: 'Could not delete this book.' });
  }
};