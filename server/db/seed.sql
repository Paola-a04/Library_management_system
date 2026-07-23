INSERT INTO users (id, name, email, password_hash, role, created_at) VALUES
  (6, 'Ava Bennett', 'ava@example.com', '$2b$10$ItmrTmz6Fpn/mm7gXgSJZ.YgdlE.ghlByHwLC8OGZkkBJ.7WyLTBi', 'admin', '2026-01-16 23:08:54.979'),
  (7, 'Liam Carter', 'liam@example.com', '$2b$10$ItmrTmz6Fpn/mm7gXgSJZ.YgdlE.ghlByHwLC8OGZkkBJ.7WyLTBi', 'user', '2026-01-16 23:08:54.979'),
  (8, 'Maya Torres', 'maya@example.com', '$2b$10$ItmrTmz6Fpn/mm7gXgSJZ.YgdlE.ghlByHwLC8OGZkkBJ.7WyLTBi', 'user', '2026-01-16 23:08:54.979'),
  (9, 'Noah Kim', 'noah@example.com', '$2b$10$ItmrTmz6Fpn/mm7gXgSJZ.YgdlE.ghlByHwLC8OGZkkBJ.7WyLTBi', 'user', '2026-02-16 23:08:54.979'),
  (10, 'Sofia Reyes', 'sofia@example.com', '$2b$10$ItmrTmz6Fpn/mm7gXgSJZ.YgdlE.ghlByHwLC8OGZkkBJ.7WyLTBi', 'user', '2026-03-16 23:08:54.979'),
  (11, 'Ethan Brooks', 'ethan@example.com', '$2b$10$ItmrTmz6Fpn/mm7gXgSJZ.YgdlE.ghlByHwLC8OGZkkBJ.7WyLTBi', 'user', '2026-05-16 23:08:54.979')
ON CONFLICT (email) DO NOTHING;

INSERT INTO books (id, title, author, genre, status, price, pages, user_id, created_at, updated_at) VALUES
  (4, 'Neuromancer', 'William Gibson', 'Sci-Fi', 'want_to_read', 8.75, 271, 7, '2026-02-05 23:10:07.272', '2026-07-16 23:10:07.272'),
  (5, 'Foundation', 'Isaac Asimov', 'Sci-Fi', 'completed', 9.80, 255, 7, '2026-01-22 23:10:07.272', '2026-07-16 23:10:07.272'),
  (6, 'Dune', 'Frank Herbert', 'Sci-Fi', 'completed', 14.50, 412, 7, '2026-01-18 23:10:07.272', '2026-07-16 23:10:07.272'),
  (7, 'Mistborn', 'Brandon Sanderson', 'Fantasy', 'completed', 16.40, 541, 8, '2026-01-30 23:10:07.272', '2026-07-16 23:10:07.272'),
  (8, 'The Name of the Wind', 'Patrick Rothfuss', 'Fantasy', 'completed', 15.90, 662, 8, '2026-01-26 23:10:07.272', '2026-07-16 23:10:07.272'),
  (9, 'Project Hail Mary', 'Andy Weir', 'Sci-Fi', 'completed', 15.50, 476, 7, '2026-03-12 23:10:24.359', '2026-07-16 23:10:24.359'),
  (10, 'The Hobbit', 'J.R.R. Tolkien', 'Fantasy', 'completed', 9.99, 310, 7, '2026-02-24 23:10:24.359', '2026-07-16 23:10:24.359'),
  (11, 'Circe', 'Madeline Miller', 'Fantasy', 'reading', 12.30, 393, 8, '2026-03-06 23:10:24.359', '2026-07-16 23:10:24.359'),
  (12, 'A Game of Thrones', 'George R.R. Martin', 'Fantasy', 'completed', 17.20, 694, 8, '2026-02-19 23:10:24.359', '2026-07-16 23:10:24.359'),
  (13, 'Sapiens', 'Yuval Noah Harari', 'History', 'reading', 16.00, 443, 9, '2026-02-28 23:10:24.359', '2026-07-16 23:10:24.359'),
  (14, 'Educated', 'Tara Westover', 'Memoir', 'completed', 9.50, 334, 8, '2026-03-31 23:10:43.810', '2026-07-16 23:10:43.810'),
  (15, 'Deep Work', 'Cal Newport', 'Self-Help', 'want_to_read', 10.99, 296, 9, '2026-04-07 23:10:43.810', '2026-07-16 23:10:43.810'),
  (16, 'Atomic Habits', 'James Clear', 'Self-Help', 'completed', 13.49, 320, 9, '2026-03-25 23:10:43.810', '2026-07-16 23:10:43.810'),
  (17, 'Foundation', 'Isaac Asimov', 'Sci-Fi', 'want_to_read', 9.80, 255, 10, '2026-04-12 23:10:43.810', '2026-07-16 23:10:43.810'),
  (18, 'The Martian', 'Andy Weir', 'Sci-Fi', 'completed', 10.50, 384, 10, '2026-03-20 23:10:43.810', '2026-07-16 23:10:43.810'),
  (19, 'The Girl with the Dragon Tattoo', 'Stieg Larsson', 'Mystery', 'completed', 12.60, 465, 7, '2026-05-07 23:11:12.066', '2026-07-16 23:11:12.066'),
  (20, 'A Short History of Nearly Everything', 'Bill Bryson', 'History', 'completed', 14.25, 544, 8, '2026-05-02 23:11:12.066', '2026-07-16 23:11:12.066'),
  (21, 'The Lean Startup', 'Eric Ries', 'Business', 'reading', 11.00, 336, 9, '2026-04-21 23:11:12.066', '2026-07-16 23:11:12.066'),
  (22, 'Big Magic', 'Elizabeth Gilbert', 'Self-Help', 'want_to_read', 9.20, 288, 10, '2026-05-12 23:11:12.066', '2026-07-16 23:11:12.066'),
  (23, 'Gone Girl', 'Gillian Flynn', 'Mystery', 'completed', 10.20, 419, 10, '2026-04-27 23:11:12.066', '2026-07-16 23:11:12.066'),
  (24, 'Circe', 'Madeline Miller', 'Fantasy', 'completed', 12.30, 393, 9, '2026-06-10 23:11:29.049', '2026-07-16 23:11:29.049'),
  (25, 'And Then There Were None', 'Agatha Christie', 'Mystery', 'completed', 8.40, 264, 10, '2026-05-29 23:11:29.049', '2026-07-16 23:11:29.049'),
  (26, 'Sapiens', 'Yuval Noah Harari', 'History', 'completed', 16.00, 443, 11, '2026-06-04 23:11:29.049', '2026-07-16 23:11:29.049'),
  (27, 'Educated', 'Tara Westover', 'Memoir', 'reading', 9.50, 334, 11, '2026-05-23 23:11:29.049', '2026-07-16 23:11:29.049'),
  (28, 'The Hobbit', 'J.R.R. Tolkien', 'Fantasy', 'want_to_read', 9.99, 310, 11, '2026-05-17 23:11:29.049', '2026-07-16 23:11:29.049'),
  (29, 'The Lean Startup', 'Eric Ries', 'Business', 'completed', 11.00, 336, 7, '2026-07-06 23:11:43.424', '2026-07-16 23:11:43.424'),
  (30, 'Gone Girl', 'Gillian Flynn', 'Mystery', 'completed', 10.20, 419, 8, '2026-07-10 23:11:43.424', '2026-07-16 23:11:43.424'),
  (31, 'Mistborn', 'Brandon Sanderson', 'Fantasy', 'want_to_read', 16.40, 541, 9, '2026-06-30 23:11:43.424', '2026-07-16 23:11:43.424'),
  (32, 'Atomic Habits', 'James Clear', 'Self-Help', 'want_to_read', 13.49, 320, 10, '2026-06-22 23:11:43.424', '2026-07-16 23:11:43.424'),
  (33, 'The Martian', 'Andy Weir', 'Sci-Fi', 'reading', 10.50, 384, 11, '2026-06-26 23:11:43.424', '2026-07-16 23:11:43.424'),
  (34, 'The Silent Patient', 'Alex Michaelides', 'Mystery', 'reading', 11.75, 336, 11, '2026-06-18 23:11:43.424', '2026-07-16 23:11:43.424')
ON CONFLICT (id) DO NOTHING;


SELECT setval('users_id_seq', (SELECT MAX(id) FROM users));
SELECT setval('books_id_seq', (SELECT MAX(id) FROM books));