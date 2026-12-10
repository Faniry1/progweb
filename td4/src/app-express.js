import express from 'express';
import morgan from 'morgan'; 
import { MongoClient, ObjectId } from 'mongodb';

process.loadEnvFile('.env');

const host = process.env.HOST || 'localhost';
const port = process.env.PORT || 3000;

const DABASE_NAME = process.env.DABASE_NAME || 'M2WEB';
const collection  = process.env.COLLECTION  || 'contacts';
const MONGO_URL = process.env.MONGO_URL || 'mongodb://localhost:27017';

const app = express();

app.set('view engine', 'ejs');
app.set('views', './src/views');
app.use(morgan('combined'));  // Log HTTP requests
app.use(express.json()); // Parse JSON request bodies

app.get('/', function(req, res) {
    res.send('Hello !');
});

app.get('/home', function(req, res) {
  res.send('Maison :-)');
});

app.get('/user/:uid', function(req, res) {
  res.render('user', {uid: req.params.uid});
});

const client = new MongoClient(MONGO_URL);
console.log('Trying to connect to MongoDB...');

try {

  await client.connect();
  console.log("Successfully connected to MongoDB.");
  const db = client.db(DABASE_NAME);
  const contactsCollection = db.collection(collection);

  // Get all contacts
  app.get('/contacts', async function(req, res) {
    try {
      const contacts = await contactsCollection.find().toArray();
      res.json(contacts);
    } catch (err) {
      console.error(err);
      res.status(500).send('Error retrieving contacts');
    }
  });

  // Get a contact by ID
  app.get('/contact/:id', async function(req, res) {
    try {
      const contact = await contactsCollection.findOne({ _id: new ObjectId(req.params.id) });
      if (contact) {
        res.json(contact);
      } else {
        res.status(404).send('Contact not found');
      }
    } catch (err) {
      console.error(err);
      res.status(500).send('Error retrieving contact');
    }
  });

  // Create a new contact
  app.post('/contacts', async function(req, res) {
    try {
      const newContact = req.body;
      console.log('Creating new contact:', newContact);
      const result = await contactsCollection.insertOne(newContact);
      res.status(201).json({ message: 'Contact created successfully', id: result.insertedId, contact: newContact });
    } catch (err) {
      console.error(err);
      res.status(500).send('Error creating contact');
    }
  }); 

  // Update and delete routes
  app.put('/contact/:id', async function(req, res) {
    try {
      const updatedContact = req.body;
      const result = await contactsCollection.findOneAndUpdate(
        { _id: new ObjectId(req.params.id) },
        { $set: updatedContact },
        { returnDocument: 'after' }
      );

      if (result) {
        res.json({ message: 'Contact updated successfully', contact: result.value });
      } else {
        res.status(404).send('Contact not found');
      }
    } catch (err) {
      console.error(err);
      res.status(500).send('Error updating contact');
    }
  });

  // Delete a contact
  app.delete('/contacts/:id', async function(req, res) {
    try {
      const result = await contactsCollection.deleteOne({ _id: new ObjectId(req.params.id) });
      if (result.deletedCount > 0) {
        res.json({ message: 'Contact deleted successfully' });
      } else {
        res.status(404).send('Contact not found');
      }
    } catch (err) {
      console.error(err);
      res.status(500).send('Error deleting contact');
    }
  });

  app.use(function(req, res){
    res.status(404).send('Page introuvable !');
  });

  app.listen(port, host, () => {
    console.log(`Server is running on http://${host}:${port}`)
  });

} catch (e) {
  console.error('Error connecting to MongoDB:', e);
}



