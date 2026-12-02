import express from "express"
import db from "./config/database.js"

const app = express()

app.use(express.json())

const isValidProduct = ({ name, price, quantity }) =>
  typeof name === "string" &&
  name.trim() !== "" &&
  Number.isInteger(price) &&
  price >= 0 &&
  Number.isInteger(quantity) &&
  quantity >= 0;


app.get("/", (req, res) => {
    res.status(200).json({
        message: "hello from dev side",
        status: "successful"
    })
})

app.get("/products",(req, res) => {
    const products = db
      .prepare(`SELECT * FROM products ORDER BY id DESC`)
      .all();

    res.status(200).json({
      status: "Success",
      results: products.length,
      data: {
        products,
      },
    });
});

app.get("/products/:id", (req, res) => {
  const id = Number(req.params.id);

  // check id if it is number 
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({
      status: "Fail",
      message: "id must be a positive integer",
    });
  }

  const product = db
    .prepare(`SELECT * FROM products WHERE id = ?`)
    .get(id);



    // check product if not empty
  if (!product) {
    return res.status(404).json({
      status: "Fail",
      message: "Product not found",
    });
  }

  res.status(200).json({
    status: "Success",
    data: {
      product,
    },
  });
});

app.post("/products", (req, res) => {
  const { name, price, quantity } = req.body ?? {};

  if (!isValidProduct({ name, price, quantity })) {
    return res.status(400).json({
      status: "Fail",
      message:
        "name must be a non-empty string, price and quantity must be integers >= 0",
    });
  }

  const result = db
    .prepare(`INSERT INTO products (name, price, quantity) VALUES (?, ?, ?)`)
    .run(name.trim(), price, quantity);

  const product = db
    .prepare(`SELECT * FROM products WHERE id = ?`)
    .get(result.lastInsertRowid);

  res.status(201).json({
    status: "Success",
    data: {
      product,
    },
  });
});


// update a product patch/put
app.patch("/products/:id", (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({
      status: "Fail",
      message: "id must be a positive integer",
    });
  }

  const { name, price, quantity } = req.body ?? {};

  if (!isValidProduct({ name, price, quantity })) {
    return res.status(400).json({
      status: "Fail",
      message:
        "name must be a non-empty string, price and quantity must be integers >= 0",
    });
  }

  const result = db
    .prepare(
      `UPDATE products
       SET name = ?, price = ?, quantity = ?, updated_at = datetime('now')
       WHERE id = ?`,
    )
    .run(name.trim(), price, quantity, id);

  if (result.changes === 0) {
    return res.status(404).json({
      status: "Fail",
      message: "Product not found",
    });
  }

  const product = db
    .prepare(`SELECT * FROM products WHERE id = ?`)
    .get(id);

  res.status(200).json({
    status: "Success",
    data: {
      product,
    },
  });
});

const port = 3000

app.listen(port, () => {
    console.log("running")
})