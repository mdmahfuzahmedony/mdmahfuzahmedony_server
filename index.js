const express = require('express');
const cors = require('cors');
require('dotenv').config();
const {
  MongoClient,
  ServerApiVersion,
  ObjectId
} = require('mongodb');

const app = express();
const port = process.env.PORT || 2001;

// মিডলওয়্যার
app.use(cors());
app.use(express.json());

const uri = "mongodb+srv://mdmahfuzahmedony:bola%21jabe%21na@cluster0.awjlwox.mongodb.net/?appName=Cluster0";

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    const db = client.db("mdmahfuzahmedony");
    const blogCollection = db.collection("blogs");
    const usersCollections = db.collection("users");
    const messagesCollection = db.collection("messages");
    const projectCollection = db.collection("projects");


    // --- BLOGS API ---

    // ১. সব ব্লগ পাওয়ার জন্য
    app.get('/blogs', async (req, res) => {
      const result = await blogCollection.find().toArray();
      res.send(result);
    });

    // ২. নির্দিষ্ট আইডি দিয়ে একটি ব্লগ পাওয়ার জন্য (Update পেজে ডাটা লোড করতে লাগবে)
    app.get("/blogs/:id", async (req, res) => {
      const id = req.params.id;
      const query = {
        _id: new ObjectId(id)
      };
      const result = await blogCollection.findOne(query);
      res.send(result);
    });

    // ৩. নতুন ব্লগ অ্যাড করার জন্য
    app.post('/blogs', async (req, res) => {
      const blog = req.body;
      const result = await blogCollection.insertOne(blog);
      res.send(result);
    });

    // ৪. ব্লগ আপডেট (Edit) করার জন্য (এটি আপনার কোডে ছিল না)
    app.put('/blogs/:id', async (req, res) => {
      const id = req.params.id;
      const updatedBlog = req.body;
      const filter = {
        _id: new ObjectId(id)
      };
      const updateDoc = {
        $set: {
          title: updatedBlog.title,
          category: updatedBlog.category,
          image: updatedBlog.image,
          description: updatedBlog.description,
          status: updatedBlog.status
        },
      };
      const result = await blogCollection.updateOne(filter, updateDoc);
      res.send(result);
    });

    // ৫. ব্লগ ডিলিট করার জন্য
    app.delete('/blogs/:id', async (req, res) => {
      const id = req.params.id;
      const query = {
        _id: new ObjectId(id)
      };
      const result = await blogCollection.deleteOne(query);
      res.send(result);
    });


    // --- SUBSCRIBERS API ---

    // ১. সব সাবস্ক্রাইবার পাওয়ার জন্য (ড্যাশবোর্ডের জন্য লাগবে)
    app.get('/subscribers', async (req, res) => {
      const result = await usersCollections.find().toArray();
      res.send(result);
    });

    // ২. নতুন সাবস্ক্রাইবার অ্যাড করার জন্য
    app.post("/subscribers", async (req, res) => {
      const {
        email
      } = req.body;
      if (!email) {
        return res.status(400).send({
          message: "Email is required"
        });
      }

      const existingUser = await usersCollections.findOne({
        email: email
      });
      if (existingUser) {
        return res.status(400).send({
          message: "You are already subscribed!"
        });
      }

      const result = await usersCollections.insertOne({
        email: email,
        subscribedAt: new Date()
      });
      res.send(result);
    });

    // ৩. সাবস্ক্রাইবার ডিলিট করার জন্য
    app.delete('/subscribers/:id', async (req, res) => {
      const id = req.params.id;
      const query = {
        _id: new ObjectId(id)
      };
      const result = await usersCollections.deleteOne(query);
      res.send(result);
    });


    app.post('/messages', async (req, res) => {
      const messageData = req.body;
      messageData.createdAt = new Date(); // মেসেজ আসার সময় সেভ করা
      const result = await messagesCollection.insertOne(messageData);
      res.send(result);
    });

    app.get('/messages', async (req, res) => {
      const result = await messagesCollection.find().sort({
        createdAt: -1
      }).toArray();
      res.send(result);
    });

    app.delete('/messages/:id', async (req, res) => {
      const id = req.params.id;
      const query = {
        _id: new ObjectId(id)
      };
      const result = await messagesCollection.deleteOne(query);
      res.send(result);
    });


    // ১. সব প্রজেক্ট পাওয়ার API
app.get('/projects', async (req, res) => {
  const result = await projectCollection.find().toArray();
  res.send(result);
});

// ২. নির্দিষ্ট আইডি দিয়ে একটি প্রজেক্ট পাওয়া
app.get('/projects/:id', async (req, res) => {
  const id = req.params.id;
  const query = { _id: new ObjectId(id) };
  const result = await projectCollection.findOne(query);
  res.send(result);
});

// ৩. নতুন প্রজেক্ট অ্যাড করা
app.post('/projects', async (req, res) => {
  const project = req.body;
  const result = await projectCollection.insertOne(project);
  res.send(result);
});

// ৪. প্রজেক্ট আপডেট করা
app.put('/projects/:id', async (req, res) => {
  const id = req.params.id;
  const updatedProject = req.body;
  const filter = { _id: new ObjectId(id) };
  const updateDoc = {
    $set: {
      name: updatedProject.name,
      category: updatedProject.category,
      image: updatedProject.image,
      liveLink: updatedProject.liveLink,
      githubLink: updatedProject.githubLink,
      description: updatedProject.description,
    },
  };
  const result = await projectCollection.updateOne(filter, updateDoc);
  res.send(result);
});

// ৫. প্রজেক্ট ডিলিট করা
app.delete('/projects/:id', async (req, res) => {
  const id = req.params.id;
  const query = { _id: new ObjectId(id) };
  const result = await projectCollection.deleteOne(query);
  res.send(result);
});



    console.log("Connected to MongoDB!");
  } catch (error) {
    console.error("Connection Error:", error);
  }
}

run().catch(console.dir);

app.get('/', (req, res) => {
  res.send('Mahfuz Server is Running!');
});

app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});