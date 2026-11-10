const express = require("express");
const app = express();
const port = process.env.PORT || 5000;
const cors = require("cors");
require("dotenv").config();

const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const uri = process.env.MONGODB_URI;
app.use(cors());
app.use(express.json());
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});
const run = async () => {
  try {
    await client.connect();
    const db = client.db("bangla-concert");
    const concertCollection = db.collection("concert");
    const bookingCollection = db.collection("booking");
    await client.db("admin").command({ ping: 1 });
    console.log("deployment pinged ok");
    app.post("/concert", async (req, res) => {
      try {
        const data = req.body;
        const result = await concertCollection.insertOne(data);
        res.send(result);
      } catch (error) {
        res.status(500).send({ message: "faied to create conert form" });
      }
    });
    app.get("/concert", async (req, res) => {
      try {
        const cursor = concertCollection.find();
        const result = await cursor.toArray();
        res.send(result);
      } catch (error) {
        res.status(500).send({
          message: "faied to get create data from create concert form",
        });
      }
    });
    app.get("/concert/:id", async (req, res) => {
      try {
        const { id } = req.params;
        const query = { _id: new ObjectId(id) };
        const result = await concertCollection.findOne(query);
        res.send(result);
      } catch (error) {
        res.status(500).send({ message: "failed to get single data" });
      }
    });
    app.patch("/concert/:id", async (req, res) => {
      const { id } = req.params;
      const query = { _id: new ObjectId(id) };
      const data = req.body;
      const update = { $set: data };
      const result = await concertCollection.updateOne(query, update);
      res.send(result);
    });
    app.delete("/concert/:id", async (req, res) => {
      try {
        const { id } = req.params;

        const query = { _id: new ObjectId(id) };

        const result = await concertCollection.deleteOne(query);

        if (result.deletedCount === 0) {
          return res.status(404).send({
            message: "Concert not found",
          });
        }

        res.status(200).send({
          message: "Concert deleted successfully",
          result,
        });
      } catch (error) {
        console.error("Delete error:", error);

        res.status(500).send({
          message: "Failed to delete concert",
        });
      }
    });
    app.post("/booking", async (req, res) => {
      try {
        const data = req.body;
        const result = await bookingCollection.insertOne(data);
        res.send(result);
      } catch (error) {
        res.status(500).send({ message: "failed to fetched " });
      }
    });
    app.get("/booking/:email", async (req, res) => {
      const { email } = req.params;
      const data = { userEmail: email };
      const result = await bookingCollection.find(data).toArray();
      res.send(result);
    });
  } finally {
    // await client .close()
  }
};
run().catch(console.dir);
app.get("/", async (req, res) => {
  res.send({ message: "server is ready" });
});
app.listen(port, (req, res) => {
  console.log("server in readky to serving");
});
