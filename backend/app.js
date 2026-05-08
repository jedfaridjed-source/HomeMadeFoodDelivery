const express = require("express");
const mongoose = require("mongoose");

mongoose.connect('mongodb+srv://jihedjed:tr1TKVMzLIrKOC4t@cluster0.zw0s1t7.mongodb.net/chfammaFtour')

const PDFDocument = require('pdfkit');
const fs = require('fs');
const bodyParser = require("body-parser")
const app = express()
const path = require('path');
const bcrypt = require('bcrypt')
const Facture = require('./model/facturation');
const nodemailer = require('nodemailer');
const multer = require('multer');
const Plat = require('./model/plat')
const Client = require('./model/client')
const Koujina = require('./model/koujina')
const Livreur = require('./model/livreur')
const Admin = require('./model/admin')
const Order = require('./model/order')
const AnnulerOrder = require('./model/annulerOrder')
const cors = require('cors');
const client = require("./model/client");
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const os = require('os');


const compression = require('compression');
const livreur = require("./model/livreur");
app.use(cors({
  origin: 'http://localhost:4200'
}));
app.use(cors({ origin: 'http://localhost:3000' }));
app.use(compression());

app.use('/images', express.static(path.join('backend/images')))
app.use(cors());

const MIME_TYPE = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg'

}

const storage = multer.diskStorage({
  // destination

  destination: (req, file, cb) => {
    const isValid = MIME_TYPE[file.mimetype];
    let error = new Error("Mime type is invalid");
    if (isValid) {
      error = null;
    }
    cb(null, 'backend/images');
  },
  filename: (req, file, cb) => {
    const filename = file.originalname.toLowerCase().split(' ').join('-');
    const extension = MIME_TYPE[file.mimetype];
    const imgName = filename + '-' + Date.now() + '-NWA-' + '.' + extension;
    cb(null, imgName);
  }
});




app.use(bodyParser.json());
// 2. Parse Request object
app.use(bodyParser.urlencoded({ extended: true }));

app.use(express.json());

app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader(
    "Access-Control-Allow-Headers",
    "Origin, X-Requested-With, Content-Type, Accept, Authorization"
  );
  res.setHeader(
    "Access-Control-Allow-Methods",
    "GET, POST, DELETE, OPTIONS, PATCH, PUT"
  );
  next();
});


app.options('*', (req, res) => {
  res.status(200).end();
});



app.post('/generate-pdf', (req, res) => {
  // Assuming you receive the invoice object as JSON in the request
  const invoice = req.body;
   console.log('Received Invoice:', invoice);

  // Create a new PDF document
  const doc = new PDFDocument();
  const tempDir = path.join(__dirname, 'temp');
  const filePath = path.join(tempDir, 'facture.pdf');
   console.log('PDF File Path:', filePath);

  // Pipe the PDF to a file
  const stream = doc.pipe(fs.createWriteStream(filePath));

  const logoPath = path.join('src', 'assets', 'img', 'logonoir.jpg');
  //'/','var','www','html','chfamma-ftour', 'assets', 'img', 'logonoir.jpg'
  //  const logoPath = path.join('src', 'assets', 'img', 'logonoir.jpg');
   console.log('Logo Path:', logoPath);

  doc.image(logoPath, 50, 30, { width: 100 });

  // Add content to the PDF based on the received invoice object
  const startY = 250;
  const lineSpacing = 20;

    // Invoice header
    doc.font('Helvetica-Bold').fontSize(20).text('Chfamma Ftour', 200, 30);
    doc.font('Helvetica-Bold').fontSize(16).text(`Facture Num: ${invoice.numFacture}`, { align: 'left' });
   
  
    // Invoice details
    const formattedDate = new Date(invoice.createdAt * 1000).toLocaleString('en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
    });
    const formattedDateOrder = new Date(invoice.dateOrder * 1000).toLocaleString('en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
    });
  
    const additionalSpace = 40;
  
    doc.font('Helvetica').fontSize(12).text(`Date Facture: ${formattedDate}`, { align: 'left' });
    doc.y += lineSpacing + additionalSpace;
  
    doc.font('Helvetica').fontSize(12).text(`Date Commande: ${formattedDateOrder}`, { align: 'left' });
    doc.font('Helvetica').fontSize(10).text(`Commande Id: ${invoice.orderId}`, { align: 'left' });
    doc.font('Helvetica').fontSize(10).text(`Client Id: ${invoice.clientId}`, { align: 'left' });
    doc.font('Helvetica').fontSize(10).text(`LivreurId: ${invoice.livreurId}`, { align: 'left' });
  
    let currentY = startY;
  
    // Draw the table manually
    const tableHeaders = ['Plat', 'Cathegorie','koujina', 'Quantité', 'Prix'];
  
    let x = 50;
    let y = currentY;
  
    tableHeaders.forEach((header, i) => {
      doc.font('Helvetica-Bold').fontSize(12).text(header, x, y);
      x += 110; // Adjust column width
    });
  
    y += 20; // Move to the next row
  
    invoice.products.forEach((product) => {
      x = 50;
      const productDetails = [product.productName, product.cathegorie, product.koujinaId.slice(-5), product.quantite, `${product.prix} Dt`];
      productDetails.forEach((cell, i) => {
        doc.font('Helvetica').fontSize(12).text(cell, x, y);
        x += 110; // Adjust column width
      });
      y += 20; // Move to the next row
    });
  
    // Adjust the vertical position for the next content
    currentY = y + lineSpacing;
  
    currentY += lineSpacing;
  
    doc.font('Helvetica').fontSize(12).text(`Chfamma ftour part: ${invoice.ourPart.toFixed(3)} Dt`, 350, currentY, { align: 'left' });
    currentY += lineSpacing;
    doc.font('Helvetica').fontSize(12).text(`Koujina part: ${invoice.koujinaPart} Dt`, 350, currentY, { align: 'left' });
    currentY += lineSpacing;
    doc.font('Helvetica').fontSize(12).text(`livreur part: ${invoice.livreurPart} Dt`, 350, currentY, { align: 'left' });
    currentY += lineSpacing;
  
    // Total
    doc.font('Helvetica-Bold').fontSize(16).text(`Total: ${invoice.ourPart + invoice.koujinaPart + invoice.livreurPart} Dt`, 350, currentY);
  
    // End the document and close the stream
    doc.end();
  
    stream.on('finish', () => {
      // File writing is complete, now send the response
      res.type('application/pdf');
  
      // Send the generated PDF file as a response
      res.download(filePath, (err) => {
        if (fs.existsSync(filePath)) {
          fs.unlink(filePath, (unlinkErr) => {
            if (unlinkErr) {
              console.error('Error deleting generated PDF file:', unlinkErr);
            }
          });
        }
      });
    });
  });


app.post('/send-email', (req, res) => {
  // console.log(req.body);
  const { name, email, message, raison, npax, budget, date } = req.body;

  // Use Nodemailer to send the email
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: 'chfammaftour@gmail.com',
      pass: 'wbcusrrdxzywwvhp'
    }
  });

  const mailOptions = {
    from: email,
    to: 'chfammaftour@gmail.com',
    subject: raison,
    text: `Name: ${name}\nMessage: ${message} \date : ${date} \npax : ${npax} \budget : ${budget}\email : ${email}`
  };

  transporter.sendMail(mailOptions, (error, info) => {
    if (error) {
      return res.status(500).send(error.toString());
    }

    res.json({ message: 'Email sent', response: info.response });
  });
});

app.post("/abonnees", async (req, res) => {
  // console.log(req.body);
  const { email } = req.body; // Assuming email is a string in the request body

  try {
    // Store the email address in the database
    const EmailAddress = mongoose.model('Abonnees', { email: String });
    const newEmailAddress = new EmailAddress({ email });
    await newEmailAddress.save();

    // Send a single plain text response
    res.json({ message: 'Email saved', response: newEmailAddress });
  } catch (error) {
    res.status(500).json({ message: 'Error saving email', response: error });
  }
});



app.post("/plat", multer({ storage: storage }).array('img'), async (req, res) => {
  // console.log(req.body);
  const url = req.protocol + '://' + req.get('host');
  let imageNames = req.body.img; // Assuming it's an array of image file names


  // console.log(imageNames,'req.body');



  // const images = imageNames.map((imageName ) => ({
  //   img: url + '/images/' + imageName

  // }));
  const images = req.files.map((file) => ({
    img: url + '/images/' + file.filename
  }));

  // console.log(images, ' images');

  const ourPart = parseFloat(req.body.ourPart);
  const prix = parseFloat(req.body.prix) || 0; // Use 0 if req.body.prix is not defined or falsy
  const prixAuKg = parseFloat(req.body.prixAuKg) || 0; // Use 0 if req.body.prixAuKg is not defined or falsy

  const prixFinal = ourPart + (prix || prixAuKg);

  const platObj = new Plat({


    cathegorie: req.body.cathegorie,
    name: req.body.name,
    maxQt: req.body.maxQt,
    name1er: req.body.name1er,
    name2eme: req.body.name2eme,
    prix: req.body.prix,
    prixAuKg: req.body.prixAuKg,
    koujinaId: req.body.koujinaId,
    description: req.body.description,
    ourPart: ourPart,
    prixFinal: prixFinal,

    img: images
    //  img : url + '/images/'+ req.file.filename
  });



  platObj.save()
    .then((doc) => {
      // Send a success message and the user's information back to the client
      // console.log(doc,'ths is doc');
      const platToSend = {
        id: doc.id,
        cathegorie: doc.cathegorie,
        name: doc.name,
        maxQt: doc.maxQt,
        name1er: doc.name1er,
        name2eme: doc.name2eme,
        prix: doc.prix,
        prixFinal: doc.prixFinal,
        prixAuKg: doc.prixAuKg,
        description: doc.description,
        koujinaId: doc.koujinaId,
        ourPart: doc.ourPart

      };
      res.json({ message: "Plat ajouter avec succée", plat: platToSend });
    })
    .catch((err) => {
      // console.log(err,'errrrroror');
      // Handle any errors that occur during the save operation
      res.json({ message: "Database error" });
    });




});

app.get("/plats", (req, res) => {
  let plats = req.body


  Plat.find(plats).then((data) => {

    if (data) {
      res.json({ plats: data })
    }
  })

})

app.get("/plat/:id", (req, res) => {
  // console.log("here into display plat",req.params.id);
  Plat.findOne({ _id: req.params.id }).then((response) => {
    //  console.log("here data after display", response);

    res.json({ plat: response })

  })
});



app.post("/koujina", multer({ storage: storage }).single("img"), (req, res) => {
  // console.log(req.body, 'req.body');


  const url = req.protocol + '://' + req.get('host');
  if (req.file) {
    // console.log("req.file", req.file);
  }

  const koujinaObj = new Koujina({
    name: req.body.name,
    description: req.body.description,
    email: req.body.email,
    tel: req.body.tel,
    conditionChecked: req.body.conditionChecked,
    loggedIn: false,
    address: {
      country: req.body.address.country || "",
      country_code: req.body.address.country_code || "",
      display_name: req.body.address.display_name || "",
      lat: req.body.address.lat || "",
      lon: req.body.address.lon || "",
      postcode: req.body.address.postcode || "",
      road: req.body.address.road || "",
      state: req.body.address.state || "",
    },
    pwd: req.body.pwd,
    img: url + "/images/" + req.file.filename,
  });


  Koujina.findOne({ email: req.body.email }).then((responseEmail) => {
    if (responseEmail) {
      // Return an error message if the email already exists
      return res.json({ message: "Email exists" });
    } else {
      koujinaObj.save()
        .then((doc) => {
          // Send a success message and the user's information back to the client
          // console.log(doc, 'this is doc');
          const koujinaToSend = {
            name: doc.name,
            description: doc.description,
            email: doc.email,
            tel: doc.tel,
            address: doc.address,
            id: doc._id,
            conditionChecked : doc.conditionChecked

          };

          res.json({ message: "Welcome", koujina: koujinaToSend });
        })
        .catch((err) => {
          // console.log(err, 'error');
          // Handle any errors that occur during the save operation
          res.json({ message: "Database error" });
        });
    }
  });
});

app.get("/koujinas", (req, res) => {
  let koujinas = req.body


  Koujina.find(koujinas).then((data) => {

    if (data) {
      res.json({ koujinas: data })
    }
  })

})





app.post("/livreur",multer({ storage: storage }).array('img'), async (req, res) => {
   console.log(req.body, 'req.body');


  const url = req.protocol + '://' + req.get('host');
  if (req.file) {
     console.log("req.file", req.file);
  }
  let imageNames = req.body.img;
  if (!Array.isArray(imageNames)) {
    imageNames = [imageNames];
  }

  const images = req.files.map((file) => ({
    img: url + '/images/' + file.filename
  }));

  const livreurObj = new Livreur({
    name: req.body.name,
    lastName: req.body.lastName,
    age: req.body.age,
    vehicule: req.body.vehicule,
    
    email: req.body.email,
    tel: req.body.tel,
    conditionChecked: req.body.conditionChecked,
    loggedIn: false,
    address: {
      country: req.body.address.country || "",
      country_code: req.body.address.country_code || "",
      display_name: req.body.address.display_name || "",
      lat: req.body.address.lat || "",
      lon: req.body.address.lon || "",
      postcode: req.body.address.postcode || "",
      road: req.body.address.road || "",
      state: req.body.address.state || "",
    },
    pwd: req.body.pwd,
    img: images,
  });


  Livreur.findOne({ email: req.body.email }).then((responseEmail) => {
    if (responseEmail) {
      
      return res.json({ message: "Email exists" });
    } else {
      livreurObj.save()
        .then((doc) => {
         
           console.log(doc, 'this is doc');
          const livreurToSend = {
            name: doc.name,
           lastName : doc.lastName,
           age  : doc.age,
            email: doc.email,
            tel: doc.tel,
            address: doc.address,
            id: doc._id,
            conditionChecked : doc.conditionChecked

          };

          res.json({ message: "Welcome", livreur: livreurToSend });
        })
        .catch((err) => {
           console.log(err, 'error');
         
          res.json({ message: "Database error" });
        });
    }
  });
});


app.get("/livreurs", (req, res) => {

  Livreur.find({ livreurs: Livreur }).then((response) => {
    res.json({ livreurs: response })
  })
})

app.post("/login", async (req, res) => {
  const { email, pwd } = req.body;
   console.log(req.body);
  try {
    let user;

    const client = await Client.findOne({ email: req.body.email });

    const admin = await Admin.findOne({ email: req.body.email });
    // console.log(admin);

    const koujina = await Koujina.findOne({ email: req.body.email });
    
    const livreur = await Livreur.findOne({ email: req.body.email });

    if (!client && !admin && !koujina && !livreur) {
      return res.json({ success: false, message: "Invalid email" });
    }
    if (client && client.pwd !== pwd) {
      return res.json({ success: false, message: "Password Error" });
    }
    if (admin && admin.pwd !== pwd) {
      // console.log(pwd, 'pwd');
      // console.log(admin.pwd, 'admin.pwd');
      return res.json({ success: false, message: "Password Error" });
    } if (koujina && koujina.pwd !== pwd) {
      // console.log(koujina.pwd);
      // console.log(pwd);
      return res.json({ success: false, message: "Password Error" });
    }if (livreur && livreur.pwd !== pwd) {
      console.log(livreur.pwd);
      console.log(pwd);
      return res.json({ success: false, message: "Password Error" });
    }
 
    const userType = client ? 'client' : admin ? 'admin' : koujina ? 'koujina' : livreur ? 'livreur' : '';

    user = client || admin || koujina || livreur;

    const userData = {
      id: user.id,
      name: user.name,
      email: user.email,
      tel: user.tel,
      img: user.img,
      address: user.address,
      status: user.status,
      loggedIn: true
    };

    res.json({ success: true, user: userData, userType });

  } catch (error) {
    console.error("Error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
});





app.get("/koujina/:id", (req, res) => {
  // console.log(req.body);
  Koujina.findOne({ _id: req.params.id }).then((response) => {
    res.json({ koujina: response })
  })
})

app.get("/livreur/:id", (req, res) => {
  // console.log(req.body);
  Livreur.findOne({ _id: req.params.id }).then((response) => {
    res.json({ livreur: response })
  })
})
app.get("/plats/koujinaId/:id", (req, res) => {
  const koujinaId = req.params.id;
  // console.log(koujinaId);

  Plat.find({ koujinaId: koujinaId }).then((data) => {
    res.send(data)
    // console.log(data);
  })

});


app.post("/client", (req, res) => {
   console.log(req.body, 'req.body.body');

  const clientObj = new Client({
    name: req.body.name,
    email: req.body.email,
    tel: req.body.tel,
    reception: req.body.reception,
    address: {
      country: req.body.address.country || "",
      country_code: req.body.address.country_code || "",
      display_name: req.body.address.display_name || "",
      lat: req.body.address.lat || "",
      lon: req.body.address.lon || "",
      postcode: req.body.address.postcode || "",
      road: req.body.address.road || "",
      state: req.body.address.state || "",
    },
  });
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: 'chfammaftour@gmail.com',
      pass: 'wbcusrrdxzywwvhp'
    }
  });

  const mailOptions = {
    from: 'chfammaftour@gmail.com',
    to: clientObj.email,
    subject: 'chfamma ftour',
    text: `Votre compte a été créé. Bienvenue dans la famille!\n\nClick on the following link to access your profile:\nhttps://chfammaftour.tn/client-profile/${clientObj._id}`
  };


  Client.findOne({ email: req.body.email }).then((responseEmail) => {
    if (responseEmail) {
      // console.log(responseEmail);
      return res.json({ message: "Email exists", client: responseEmail });

    } else {
      clientObj.save()
        .then((doc) => {
          // Send a success message and the user's information back to the client
          // console.log(doc, 'this is doc');
          const clientToSend = {
            name: doc.name,
            email: doc.email,
            tel: doc.tel,
            id: doc._id

          }


          transporter.sendMail(mailOptions, (error, info) => {
            if (error) {
              return res.status(500).send(error.toString());
            }

            res.json({ message: 'Email sent', response: info.response });
          });

          res.json({ message: "Welcome", client: clientToSend });
        })
        .catch((err) => {
          // console.log(err, 'error');
          // Handle any errors that occur during the save operation
          res.json({ message: "Database error" });
        });
    }
  });
});

app.post("/client/:id", (req, res) => {
  // console.log(req.body, 'req.body client' );
  Client.findOne({ _id: req.params.id }).then((response) => {
    res.json({ client: response })
  })
});


app.get("/clients", (req, res) => {

  Client.find({ clients: client }).then((response) => {
    res.json({ clients: response })
  })
})


app.put('/client', async (req, res) => {
  const clientId = req.body._id;
  const updatedClientData = req.body;

  try {
    const updatedClient = await Client.findByIdAndUpdate(clientId, updatedClientData, { new: true });

    if (!updatedClient) {
      return res.status(404).json({ success: false, message: 'Client not found' });
    }

    res.json({ success: true, message: 'Client updated successfully', updatedClient });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});


app.post("/order", (req, res) => {
   console.log(req.body, 'req.body');


   const { clientId, products,livreur, deliveryAddress } = req.body;
  // console.log(clientId, 'client id', products, 'products');

  const productList = products.map(product => ({
    cathegorie: product.cathegorie,
    koujinaId: product.koujinaId,
    description: product.description,
    name: product.name,
    modalite: product.modalite,
    maxQt: product.maxQt,
    name1er: product.name1er,
    name2eme: product.name2eme,
    prix: product.prix,
    prixFinal: product.prixFinal,
    prixAuKg: product.prixAuKg,
    quantite: product.quantite,
    total: product.total,
    id: product._id,
    
  }));

  const orderObj = new Order({
    clientId: clientId,
    productList: productList,
    livreur : livreur,
    prixDelivery : req.body.prixDelivery,
    total : req.body.total,
    modePaiement : 'cache',
    koujina : 'np',
    
    endTime : req.body.endTime,
    deliveryAddress: {
    
    
      country: deliveryAddress.country || "",
      country_code: deliveryAddress.country_code || "",
      display_name: deliveryAddress.display_name || "",
      lat: deliveryAddress.lat || "",
      lon: deliveryAddress.lon || "",
      postcode: deliveryAddress.postcode || "",
      road: deliveryAddress.road || "",
      state: deliveryAddress.state || "",
    },
    
  });



  orderObj.save()
    .then((doc) => {
      const orderToSend = {
        clientId: doc.clientId,
        productList: doc.productList,
        koujinaId: doc.koujinaId,
        livreur : doc.livreur,
        prixDelivery : doc.prixDelivery,
        total : doc.total,
        endTime : doc.endTime

      };

      res.json({ message: "Order created successfully", order: orderToSend });
    })
    .catch((err) => {
      // console.log(err, 'error');
      res.status(500).json({ message: "Failed to create order", error: err.message });
    });
});



app.get("/orders", (req, res) => {
  Order.find({ orders: Order }).then((response) => {
    res.json({ orders: response })
  })
})
app.get('/orders/livreurId/:id', (req, res) => {
console.log(req.params.id,'livreur');
console.log(req.body,'livreursss');
    Order.findOne({ livreur: req.params.id }).then((response) => {
      console.log(response);
      res.json({ order: response })
    })
})

app.get('/orders/:id', async (req, res) => {
  // console.log(req.params.id);
  const clientId = req.params.id;


  try {
    // Assuming you have a model named 'Order' for handling orders
    const orders = await Order.find({ clientId: clientId });
    res.json({ orders: orders, _id: clientId });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to fetch orders' });
  }
});
app.get('/orders/livreur/:id', async (req, res) => {
  // console.log(req.params.id);
  const livreurId = req.params.id;


  try {
    const orders = await Order.find({ livreur: livreurId });
    res.json({ orders: orders});
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to fetch orders' });
  }
});

app.get("/order/order/:id", (req, res) => {
  const orderId = req.params.id; // Use req.params to get the parameter from the URL
  // console.log(orderId);
  Order.findOne({ _id: orderId })
    .then((response) => {
      if (response) {
        res.json({ order: response });
      } else {
        res.status(404).json({ message: "Order not found" });
      }
    })
    .catch((error) => {
      console.error("Error:", error);
      res.status(500).json({ message: "Internal server error" });
    });
});




app.post("/order/aa", async (req, res) => {
  const { productId, status } = req.body;
  console.log(req.body);

  try {
    const updatedOrder = await Order.findByIdAndUpdate(
      productId,
      { $set: { status } },
      { new: true }
    );

    return res.json({ message: "Order updated successfully", order: updatedOrder });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Failed to update order" });
  }
});

app.post("/order/bb", async (req, res) => {
  const { orderId, reglement } = req.body;

  try {
    const updatedOrder = await Order.findByIdAndUpdate(
      orderId,
      { $set: { reglement } },
      { new: true }
    );

    return res.json({ message: "Order updated successfully", order: updatedOrder });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Failed to update order" });
  }
});
app.post("/order/cc", async (req, res) => {
  const { orderId, modePaiement } = req.body;

  try {
    const updatedOrder = await Order.findByIdAndUpdate(
      orderId,
      { $set: { modePaiement } },
      { new: true }
    );

    return res.json({ message: "paiement Order updated successfully", order: updatedOrder });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Failed to update order paiement" });
  }
});
app.post("/order/dd", async (req, res) => {
  const { orderId,koujina } = req.body;

  try {
    const updatedOrder = await Order.findByIdAndUpdate(
      orderId,
      { $set: { koujina } },
      { new: true }
    );

    return res.json({ message: "koujina paiement updated successfully", order: updatedOrder });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Failed to update koujina paiement" });
  }
});
app.post("/order/livreur", async (req, res) => {
   console.log(req.body ,' req.body');
  // console.log(req.body ,' req.body');
 let livreurId = req.body.livreurId
 let orderId = req.body.orderId

 

  try {
    const updatedOrder = await Order.findByIdAndUpdate(
      orderId,
      { $set: { livreur : livreurId } },
      { new: true }
    );

    return res.json({ message: "livreur in order updated successfully", order: updatedOrder });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Failed to update livreur in order" });
  }
});


app.put("/plat/updatePlatQuantity/:id", async (req, res) => {
  const productId = req.params.id;
  const { newQuantity } = req.body;
  // console.log(productId, newQuantity);
  try {
    // Update the plat quantity in the database
    const updatedPlat = await Plat.findByIdAndUpdate(
      productId,
      { $set: { maxQt: newQuantity } },
      { new: true }
    );


    if (!updatedPlat) {
      return res.status(404).json({ message: "Plat not found" });
    }

    return res.json({ message: "Plat quantity updated successfully", plat: updatedPlat });
  } catch (error) {
    // console.error(error);
    return res.status(500).json({ message: "Failed to update plat quantity" });
  }
});

app.put("/koujina/updateKoujinaStatus/:id", async (req, res) => {
  const koujinaId = req.params.id;
  const { status } = req.body;
   console.log(koujinaId, status);
  try {

    const updateStatus = await Koujina.findByIdAndUpdate(
      koujinaId,
      { $set: { status: status } },
      { new: true }
    );



    if (!updateStatus) {
      return res.status(404).json({ message: "Koujina not found" });
    }

    return res.json({ message: "Koujina Status updated successfully", koujina: updateStatus });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Failed to update koujina Status" });
  }
});
const upload = multer({ storage: storage });

app.put("/koujina", multer({ storage: storage }).single("img"), async (req, res) => {
  // console.log(req.body);
  // console.log(req.body.id);
  // console.log(req.file);
  const koujinaId = req.body.id;
  const updatedKoujinaData = req.body;
  const url = req.protocol + '://' + req.get('host');
  const imgPath = url + "/images/" + req.file.filename


  try {
    const updatedKoujina = await Koujina.findByIdAndUpdate(
      koujinaId,
      { ...updatedKoujinaData, img: imgPath },
      { new: true }
    );
    if (!updatedKoujina) {
      return res.status(404).json({ success: false, message: 'Koujina not found' });
    }

    res.json({ success: true, message: 'Koujina updated successfully', updatedKoujina });
  } catch (error) {
    // console.error('Error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});



app.put("/koujina/rating/:id", async (req, res) => {
  console.log(req.body);
  const koujinaId = req.params.id;
  const updatedRatingData = req.body;

  try {


 const koujina = await Koujina.findOne({_id : koujinaId})
 console.log(koujina.likeCount);
let likeCount = koujina.likeCount
 for (let i = 0; i < likeCount.length; i++) {
  const user = likeCount[i].client;
  console.log(user);

  if (user===updatedRatingData.client) {
    return res.json({ success: false, message: 'deja aimer' });
  }
 }

 
    const updatedKoujina = await Koujina.findByIdAndUpdate(
      koujinaId,
      { $push: { likeCount: updatedRatingData } }, // Use $push to add data to the likeCount array
      { new: true }
    );
      
   if (!updatedKoujina) {
      return res.status(404).json({ success: false, message: 'Koujina not found' });
    }

    res.json({ success: true, message: 'Koujina updated successfully', updatedKoujina });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});
app.put("/koujina/orderCount/:id", async (req, res) => {
  console.log(req.body,'orderdata');
  const koujinaId = req.params.id;
  const updateOrderCountData = req.body;
console.log(koujinaId,'koujinaid');
  console.log(req.body,"ordernumber");

  try {

 
    const updatedKoujina = await Koujina.findByIdAndUpdate(
      koujinaId,
      { $push: { orderNumber: updateOrderCountData} }, // Use $push to add data to the likeCount array
      { new: true }
    );
      
   if (!updatedKoujina) {
      return res.status(404).json({ success: false, message: 'Koujina not found' });
    }

    res.json({ success: true, message: 'Koujina count updated successfully', updatedKoujina });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

app.put("/livreur", async (req, res) => {
// console.log(req.body._id);
   const livreurId = req.body._id;
   const updatedLivreurData = req.body;
 


  try {
   const updatedLivreur = await Livreur.findByIdAndUpdate(
     livreurId,
     { ...updatedLivreurData }, 
     { new: true }
   );

   if (!updatedLivreur) {
     return res.status(404).json({ success: false, message: 'livreur not found' });
   }

   res.json({ success: true, message: 'livreur updated successfully', updatedLivreur });
 } catch (error) {
   // console.error('Error:', error);
   res.status(500).json({ success: false, message: 'Internal server error' });
 }
});

app.put("/livreur/rating/:id", async (req, res) => {
  console.log(req.body); // Log request body to verify data
  const livreurId = req.params.id;
  const updatedRatingData = req.body;
  const livreur = await Livreur.findOne({_id : livreurId})
  console.log(livreur.rating);
 let rating = livreur.rating

  for (let i = 0; i < rating.length; i++) {
   const livreur = rating[i].client;
   console.log(livreur);
 
   if (livreur===updatedRatingData.client) {
     return res.json({ success: false, message: 'deja aimer' });
   }
  }
 
  try {
    const updatedLivreur = await Livreur.findByIdAndUpdate(
      livreurId,
      { $push:{ rating: updatedRatingData } }, // Push the new rating object to the existing rating array
      { new: true }
    );

    console.log("Updated Livreur:", updatedLivreur); // Log updated livreur document

    if (!updatedLivreur) {
      return res.status(404).json({ success: false, message: 'livreur not found' });
    }

    res.json({ success: true, message: 'livreur updated successfully', updatedLivreur });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

app.put("/livreur/updateLivreurStatus/:id", async (req, res) => {
  console.log(req.body);
   const livreurId = req.body.livreurId;
   const  status  = req.body.status;

  //  console.log( status);
  //  console.log(livreurId);
   
  try {
    const updateStatus = await Livreur.findByIdAndUpdate(
      livreurId,{ $set: { status: status } },{ new: true });

    if (!updateStatus) {
      return res.status(404).json({ message: "livreur not found" });
    }

    return res.json({ message: "livreur Status updated successfully", livreur: updateStatus });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Failed to update livreur Status" });
  }
});

app.get("/getOrderStatus/:orderId", async (req, res) => {
  const orderId = req.params.orderId;

  try {
    // Fetch the order by orderId from the database
    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Return the order status
    res.json({ status: order.status });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to fetch order status' });
  }
});



app.delete("/orders/:id", async (req, res) => {
  const orderId = req.params.id;
  // console.log(orderId,'orderId');

  //  const order = await Order.findOne({ _id: orderId });
  //  console.log(order,'here finded order');
  try {




    // Find the order by ID
    const order = await Order.findOne({ _id: orderId });

    // Check if the order exists
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    // Delete the order
    const result = await Order.deleteOne({ _id: order._id });

    // Check if the order was successfully deleted
    if (result.deletedCount === 1) {
      res.json({ message: "Order deleted successfully" });
    } else {
      res.status(500).json({ message: "Failed to delete order" });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

app.delete("/plat/:id", async (req, res) => {
  const platId = req.params.id;

  try {
    const plat = await Plat.findOne({ _id: platId });

    if (!plat) {
      return res.status(404).json({ message: "Plat not found" });
    }

    const result = await Plat.deleteOne({ _id: plat._id });

    if (result.deletedCount === 1) {
      res.json({ message: "Plat deleted successfully" });
    } else {
      res.status(500).json({ message: "Failed to delete Plat" });
    }
  } catch (error) {
    console.error("Error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});



app.put("/koujina/updateLikeCount/:id", async (req, res) => {
  const { id: koujinaId } = req.params;
  const { countChange } = req.body;

  try {
    // Find the koujina in the database based on koujinaId
    const koujina = await Koujina.findById(koujinaId);

    if (!koujina) {
      return res.status(404).json({ success: false, message: "Koujina not found" });
    }

    // Ensure countChange is a valid number before updating likeCount
    const parsedCountChange = parseInt(countChange);
    if (!isNaN(parsedCountChange)) {
      // Update the like count based on the user's action
      koujina.likeCount = parsedCountChange ? koujina.likeCount + 1 : koujina.likeCount - 1;

      // Save the updated koujina object in the database
      await koujina.save().then((doc) => {
        console.log(doc);
      });

      return res.json({ success: true, message: "Like count updated successfully" });
    } else {
      return res.status(400).json({ success: false, message: "Invalid countChange value" });
    }
  } catch (error) {
    console.error("Error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
});





app.get("/factures/aa", async (req, res) => {

  try {

    const lastFacture = await Facture.findOne().sort({ numFacture: -1 });


    const newFactureNumber = lastFacture ? lastFacture.numFacture + 1 : 1;

    return res.json({ facture: newFactureNumber });
  } catch (error) {
    console.error('Error generating invoice number:', error);
    throw error;
  }
})




app.post("/facture", async (req, res) => {
  console.log(req.body);

  const products = req.body.products.map((product) => ({
      productName: product.name,
      prix: product.prix || product.prixAuKg,
      cathegorie: product.cathegorie,
      modalite: product.modalite,
      quantite: product.quantite,
      total: product.total,
      koujinaId: product.koujinaId
  }));

  const facture = new Facture({
      numFacture: req.body.numFacture,
      dateFacturation: req.body.dateFacturation,
      orderId: req.body.orderId,
      products: products,  
      clientId: req.body.clientId,
      dateOrder: req.body.dateOrder,
      livreurId : req.body.livreurId,
      ourPart: req.body.ourPart,
      koujinaPart: req.body.koujinaPart,
      livreurPart: req.body.livreurPart
  });

  facture.save().then((doc) => {
      const factureData = {
          numFacture: doc.numFacture,
          dateFacturation: doc.dateFacturation,
          orderId: doc.orderId,
          products: doc.products,  // Use the saved products from the document
          clientId: doc.clientId,
          dateOrder: doc.dateOrder,
          ourPart: doc.ourPart,
          koujinaPart: doc.koujinaPart
      };

      res.json({ facture: factureData, message: 'facture saved' });
  }).catch((err) => {
      console.error(err);
      res.json({ message: "Database error" });
  });
});



app.get("/factures", async (req, res) => {

  Facture.find({ factures: Facture }).then((response) => {
    res.json({ factures: response })
  })
})

app.get('/factures/:id', async (req, res) => {
  const koujinaId = req.params.id;
  console.log(koujinaId,'koujinaId');
  console.log(req.body,'req.body');

  try {
      // Query the database for factures with the specified Koujina ID
      const factures = await Facture.find({ 'products.koujinaId': koujinaId });

      res.json({ factures: factures });
  } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Internal server error' });
  }
});

app.post('/send-notification', (req, res) => {
  const notify = {data: req.body};
  socket.emit('notification', notify); // Updates Live Notification
  res.send(notify);
});

module.exports = app;