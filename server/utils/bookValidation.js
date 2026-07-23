const VALID_STATUSES = ['want_to_read', 'reading', 'completed'];

 
function validateBookFields(body, { requireTitleAuthor = false } = {}) {
  const { title, author, genre, status, price, pages } = body;
  const errors = [];
  const values = {};

  if (requireTitleAuthor || title !== undefined) {
    if (requireTitleAuthor && (!title || !title.trim())) {
      errors.push('Title is required.');
    } else if (title !== undefined) {
      values.title = title.trim();
    }
  }

  if (requireTitleAuthor || author !== undefined) {
    if (requireTitleAuthor && (!author || !author.trim())) {
      errors.push('Author is required.');
    } else if (author !== undefined) {
      values.author = author.trim();
    }
  }

  if (genre !== undefined) {
    values.genre = genre ? genre.trim() : null;
  }

  if (status !== undefined) {
    if (!VALID_STATUSES.includes(status)) {
      errors.push(`Status must be one of: ${VALID_STATUSES.join(', ')}.`);
    } else {
      values.status = status;
    }
  } else if (requireTitleAuthor) {
    values.status = 'want_to_read';
  }

  if (price !== undefined) {
    if (price === '' || price === null) {
      values.price = null;
    } else {
      const parsed = Number(price);
      if (Number.isNaN(parsed) || parsed < 0) {
        errors.push('Price must be a valid non-negative number.');
      } else {
        values.price = parsed;
      }
    }
  }

  if (pages !== undefined) {
    if (pages === '' || pages === null) {
      values.pages = null;
    } else {
      const parsed = Number(pages);
      if (Number.isNaN(parsed) || !Number.isInteger(parsed) || parsed < 0) {
        errors.push('Pages must be a valid non-negative whole number.');
      } else {
        values.pages = parsed;
      }
    }
  }

  
  if (requireTitleAuthor && (errors.includes('Title is required.') || errors.includes('Author is required.'))) {
    return { errors: ['Title and author are required.'], values };
  }

  return { errors, values };
}

module.exports = { validateBookFields, VALID_STATUSES };