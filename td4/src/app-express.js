import express from 'express';
import morgan from 'morgan'; 

process.loadEnvFile('.env');

const host = process.env.HOST || 'localhost';
const port = process.env.PORT || 3000;

const app = express();

app.set('view engine', 'ejs');

app.use(morgan('combined'));  // Log HTTP requests

app.get('/', function(req, res) {
    res.send('Hello !');
});

app.get('/home', function(req, res) {
  res.send('Maison :-)');
});

app.get('/user/:uid', function(req, res) {
  res.render('user', {uid: req.params.uid});
});

app.use(function(req, res){
  res.status(404).send('Page introuvable !');
});

app.listen(port, host, () => {
    console.log(`Server is running on http://${host}:${port}`)
});
