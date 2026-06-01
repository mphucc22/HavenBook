const jsonServer = require('json-server');

const server = jsonServer.create();
const router = jsonServer.router('db.json');
const middlewares = jsonServer.defaults();
const port = process.env.PORT || 3001;

server.get('/', (req, res) => {
  res.json({
    message: 'HavenBook Fake API is running',
    frontend: 'http://localhost:3000',
    api: `http://localhost:${port}`,
    routes: {
      books: `http://localhost:${port}/books`,
      users: `http://localhost:${port}/users`,
      categories: `http://localhost:${port}/categories`,
      orders: `http://localhost:${port}/orders`,
      carts: `http://localhost:${port}/carts`,
      coupons: `http://localhost:${port}/coupons`
    }
  });
});

server.use(middlewares);
server.use(router);

server.listen(port, () => {
  console.log(`JSON Server running on port ${port}`);
});