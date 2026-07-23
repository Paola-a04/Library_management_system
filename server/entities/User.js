const { EntitySchema } = require('typeorm');

module.exports = new EntitySchema({
  name: 'User',
  tableName: 'users',
  columns: {
    id: {
      type: 'int',
      primary: true,
      generated: true,
    },
    name: {
      type: 'varchar',
      length: 100,
      nullable: false,
    },
    email: {
      type: 'varchar',
      length: 255,
      nullable: false,
      unique: true,
    },
    password_hash: {
      type: 'varchar',
      length: 255,
      nullable: false,
    },
    role: {
      type: 'varchar',
      length: 10,
      default: 'user',
    },
    created_at: {
      type: 'timestamp',
      createDate: true,
    },
  },
  relations: {
    books: {
      type: 'one-to-many',
      target: 'Book',
      inverseSide: 'user',
    },
  },
});