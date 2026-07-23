const { EntitySchema } = require('typeorm');

module.exports = new EntitySchema({
  name: 'Book',
  tableName: 'books',
  columns: {
    id: {
      type: 'int',
      primary: true,
      generated: true,
    },
    title: {
      type: 'varchar',
      length: 255,
      nullable: false,
    },
    author: {
      type: 'varchar',
      length: 255,
      nullable: false,
    },
    genre: {
      type: 'varchar',
      length: 100,
      nullable: true,
    },
    status: {
      type: 'varchar',
      length: 20,
      default: 'want_to_read',
    },
    price: {
      type: 'decimal',
      precision: 10,
      scale: 2,
      nullable: true,
    },
    pages: {
      type: 'int',
      nullable: true,
    },
    user_id: {
      type: 'int',
      nullable: false,
    },
    created_at: {
      type: 'timestamp',
      createDate: true,
    },
    updated_at: {
      type: 'timestamp',
      updateDate: true,
    },
  },
  relations: {
    user: {
      type: 'many-to-one',
      target: 'User',
      joinColumn: { name: 'user_id' },
      inverseSide: 'books',
      onDelete: 'CASCADE',
    },
  },
});