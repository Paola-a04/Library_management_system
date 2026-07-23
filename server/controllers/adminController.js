const AppDataSource = require('../config/data-source');
const User = require('../entities/User');
const Book = require('../entities/Book');
const { validateBookFields } = require('../utils/bookValidation');

function getUserRepo() {
  return AppDataSource.getRepository(User);
}
function getBookRepo() {
  return AppDataSource.getRepository(Book);
}

exports.getAllUsers = async (req, res) => {
  try {
    const userRepo = getUserRepo();
    const users = await userRepo
      .createQueryBuilder('user')
      .loadRelationCountAndMap('user.book_count', 'user.books')
      .orderBy('user.created_at', 'DESC')
      .getMany();

    const shaped = users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      created_at: u.created_at,
      book_count: u.book_count,
    }));
    res.json({ users: shaped });
  } catch (err) {
    console.error('Admin get users error:', err);
    res.status(500).json({ message: 'Could not load users.' });
  }
};

exports.updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ message: "Role must be 'user' or 'admin'." });
    }
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ message: 'Invalid user id.' });
    if (id === req.user.id) {
      return res.status(400).json({ message: 'You cannot change your own role.' });
    }

    const userRepo = getUserRepo();
    const user = await userRepo.findOneBy({ id });
    if (!user) return res.status(404).json({ message: 'User not found.' });

    user.role = role;
    await userRepo.save(user);
    res.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    console.error('Admin update role error:', err);
    res.status(500).json({ message: 'Could not update user role.' });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ message: 'Invalid user id.' });
    if (id === req.user.id) {
      return res.status(400).json({ message: 'You cannot delete your own account.' });
    }
    const result = await getUserRepo().delete({ id });
    if (!result.affected) return res.status(404).json({ message: 'User not found.' });
    res.json({ message: 'User and their books deleted.', id });
  } catch (err) {
    console.error('Admin delete user error:', err);
    res.status(500).json({ message: 'Could not delete this user.' });
  }
};

exports.getAllBooks = async (req, res) => {
  try {
    const books = await getBookRepo().find({
      relations: { user: true },
      order: { created_at: 'DESC' },
    });

    const shaped = books.map((b) => ({
      id: b.id,
      title: b.title,
      author: b.author,
      genre: b.genre,
      status: b.status,
      price: b.price,
      pages: b.pages,
      user_id: b.user_id,
      created_at: b.created_at,
      updated_at: b.updated_at,
      owner_name: b.user?.name,
      owner_email: b.user?.email,
    }));
    res.json({ books: shaped });
  } catch (err) {
    console.error('Admin get books error:', err);
    res.status(500).json({ message: 'Could not load books.' });
  }
};

exports.updateAnyBook = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ message: 'Invalid book id.' });

    const bookRepo = getBookRepo();
    const book = await bookRepo.findOneBy({ id });
    if (!book) return res.status(404).json({ message: 'Book not found.' });

    const { errors, values } = validateBookFields(req.body, { requireTitleAuthor: false });
    if (errors.length) {
      return res.status(400).json({ message: errors[0] });
    }

    Object.assign(book, values);
    await bookRepo.save(book);
    res.json({ book });
  } catch (err) {
    console.error('Admin update book error:', err);
    res.status(500).json({ message: 'Could not update this book.' });
  }
};

exports.deleteAnyBook = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ message: 'Invalid book id.' });

    const result = await getBookRepo().delete({ id });
    if (!result.affected) return res.status(404).json({ message: 'Book not found.' });
    res.json({ message: 'Book deleted.', id });
  } catch (err) {
    console.error('Admin delete book error:', err);
    res.status(500).json({ message: 'Could not delete this book.' });
  }
};