const express = require('express');
const cors = require('cors');
const app = express();
require('dotenv').config()
const { MongoClient, ServerApiVersion } = require('mongodb');

const dns = require("dns");
//Change DNS
dns.setServers([
  '1.1.1.1',
  '8.8.8.8'
])

const port = process.env.PORT || 3000;

// middleware
app.use(cors());
app.use(express.json());

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASSWORD}@am.7mxwxuq.mongodb.net/?appName=AM`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();

    const db = client.db('loan_link_2');
    const usersCollection = db.collection('users');
    const loansCollection = db.collection('loans');

    // user related API
    app.post('/users', async (req, res) => {
      const user = req.body;
      const role = user.role
      const email = user.email
      const query = { email: email }
      const existingUser = await usersCollection.findOne(query);
      if (existingUser) {
        return res.status(400).send({ error: 'User with this email already exists' });
      }
      const result = await usersCollection.insertOne(user);
      res.send(result);
    });

    // loans related API
    app.post('/loans', async(req,res) => {
      const loan = req.body;
      const newLoan = {
        ...loan,
         createdAt: new Date(),
  }
      const result = await loansCollection.insertOne(newLoan);
      res.send(result);
})

  app.get('/featured-loans', async(req,res) => {
    const cursor = loansCollection.find().sort({ createdAt: -1 }).limit(6);
    const result = await cursor.toArray();
    res.send(result);
  })


    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);

app.get('/', (req, res) => {
  res.send('Server is running!');
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});