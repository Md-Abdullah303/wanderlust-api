const dns = require("node:dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const app = express();
app.use(cors());
app.use(express.json());
dotenv.config();

const uri = process.env.MONGODB_URI;
const port = process.env.PORT;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    await client.connect();

    const db = client.db("wanderlust");
    const destinationCollection = db.collection("destinations");
    const bookingCollection = db.collection("bookings");

    app.get("/booking/:id", async(req, res)=>{
        const {id} = req.params;
        const result = await bookingCollection.find({userId: id}).toArray();
        res.json(result)
    })

    app.delete("/booking/:destinationId", async(req, res)=>{
      const {destinationId}= req.params;
      const result = await bookingCollection.deleteOne({_id: new ObjectId(destinationId)})
      res.json(result)
    })

    app.post("/booking", async(req, res)=>{
      const bookingData = req.body;
      console.log('form server bookingData:', bookingData);
      const result = await bookingCollection.insertOne(bookingData)
      res.json(result)
    })

    app.get("/destination", async (req, res) => {
      const result = await destinationCollection.find().toArray();
      res.json(result);
    });

    app.get("/destination/:id", async (req, res) => {
      const { id } = req.params;
      const result = await destinationCollection.findOne({
        _id: new ObjectId(id),
      });
      console.log(`single destination from server: ${result}`);
      res.json(result);
    });

    app.post("/destination", async(req, res) => {
      const destinationData = req.body;
      console.log(destinationData, "data in server");
      const result = await destinationCollection.insertOne(destinationData);
      res.json(result)
    });

    app.patch("/destination/:id", async (req, res) => {
      const { id } = req.params;
      const updatedDestination = req.body;
      
      const result = await destinationCollection.updateOne(
        { _id: new ObjectId(id) },
        { $set: updatedDestination },
      );
      res.json(result);
    });

    app.delete("/destination/:id", async(req, res)=>{
      const {id} = req.params;
      console.log(req.params);
      const result = await destinationCollection.deleteOne({_id: new ObjectId(id)})
      res.json(result);
    })

    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!",
    );
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("server running");
});

app.listen(port, () => {
  console.log(`Sever running on port : ${port}`);
});
