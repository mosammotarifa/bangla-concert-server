const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const { createRemoteJWKSet, jwtVerify } = require("jose");

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

let client;
let clientPromise;

async function getCollections() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is missing");
  }

  if (!clientPromise) {
    client = new MongoClient(uri, {
      serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
      },
    });
    clientPromise = client.connect();
  }

  try {
    const connectedClient = await clientPromise;
    const db = connectedClient.db("bangla-concert");
    return {
      concertCollection: db.collection("concert"),
      bookingCollection: db.collection("booking"),
    };
  } catch (error) {
    clientPromise = null;
    throw error;
  }
}

let cachedJwks = null;
let cachedClientUrl = null;

function getJwks() {
  const clientUrl = process.env.CLIENT_URL || process.env.CLIENT;
  if (!clientUrl) {
    throw new Error("CLIENT_URL is missing");
  }

  if (!cachedJwks || cachedClientUrl !== clientUrl) {
    cachedClientUrl = clientUrl;
    cachedJwks = createRemoteJWKSet(new URL(`${clientUrl}/api/auth/jwks`));
  }

  return cachedJwks;
}

const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).send({ message: "unauthorized" });
    }

    const token = authHeader.split(" ")[1];
    if (!token) {
      return res.status(401).send({ message: "unauthorized" });
    }

    const jwks = getJwks();
    const { payload } = await jwtVerify(token, jwks);
    req.user = payload;
    next();
  } catch (error) {
    if (error.message === "CLIENT_URL is missing") {
      console.error("Auth configuration error:", error.message);
      return res.status(500).send({ message: "Server auth configuration error" });
    }
    console.error("Token verification error:", error.message);
    return res.status(401).send({ message: "unauthorized" });
  }
};

app.get("/", (req, res) => {
  res.send({ message: "server is ready" });
});

app.post("/concert", verifyToken, async (req, res) => {
  try {
    const { concertCollection } = await getCollections();
    const data = req.body;
    const result = await concertCollection.insertOne(data);
    res.send(result);
  } catch (error) {
    console.error("Create concert error:", error);
    res.status(500).send({ message: "Failed to create concert" });
  }
});

app.get("/concert", async (req, res) => {
  try {
    const { concertCollection } = await getCollections();
    const result = await concertCollection.find().toArray();
    res.send(result);
  } catch (error) {
    console.error("Get concerts error:", error);
    res.status(500).send({ message: "Failed to fetch concerts" });
  }
});

app.get("/concert/:id", verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    if (!ObjectId.isValid(id)) {
      return res.status(400).send({ message: "Invalid concert ID" });
    }

    const { concertCollection } = await getCollections();
    const result = await concertCollection.findOne({ _id: new ObjectId(id) });
    if (!result) {
      return res.status(404).send({ message: "Concert not found" });
    }

    res.send(result);
  } catch (error) {
    console.error("Get single concert error:", error);
    res.status(500).send({ message: "Failed to get single concert" });
  }
});

app.patch("/concert/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!ObjectId.isValid(id)) {
      return res.status(400).send({ message: "Invalid concert ID" });
    }

    const { concertCollection } = await getCollections();
    const { _id, ...updateData } = req.body || {};
    const result = await concertCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    );

    if (result.matchedCount === 0) {
      return res.status(404).send({ message: "Concert not found" });
    }

    res.send(result);
  } catch (error) {
    console.error("Update concert error:", error);
    res.status(500).send({ message: "Failed to update concert" });
  }
});

app.delete("/concert/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!ObjectId.isValid(id)) {
      return res.status(400).send({ message: "Invalid concert ID" });
    }

    const { concertCollection } = await getCollections();
    const result = await concertCollection.deleteOne({ _id: new ObjectId(id) });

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
    const { bookingCollection } = await getCollections();
    const data = req.body;
    const result = await bookingCollection.insertOne(data);
    res.send(result);
  } catch (error) {
    console.error("Create booking error:", error);
    res.status(500).send({ message: "Failed to create booking" });
  }
});

app.get("/booking/:email", async (req, res) => {
  try {
    const { bookingCollection } = await getCollections();
    const { email } = req.params;
    const result = await bookingCollection.find({ userEmail: email }).toArray();
    res.send(result);
  } catch (error) {
    console.error("Get bookings error:", error);
    res.status(500).send({ message: "Failed to fetch bookings" });
  }
});

if (require.main === module && !process.env.VERCEL) {
  app.listen(port, () => {
    console.log(`Server is ready and listening on port ${port}`);
  });
}

module.exports = app;