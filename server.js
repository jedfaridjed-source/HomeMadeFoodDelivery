
const http = require('http');
const https = require('https'); 
const app = require("./backend/app");
const { Server } = require('socket.io');
const Message = require("./backend/model/message");
const cors = require('cors');
const server = http.createServer(app);
 const fs = require('fs');
 const express = require('express');
 const path = require('path');

 app.use(express.static(path.join(__dirname, 'backend')));

const io = require('socket.io')(server, {
  cors: {
    origin: 'http://localhost:4200',
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  },
});
// const httpsServer = https.createServer({
//   key: fs.readFileSync('/etc/letsencrypt/live/chfammaftour.tn/privkey.pem'),
//   cert: fs.readFileSync('/etc/letsencrypt/live/chfammaftour.tn/fullchain.pem'),
// }, app);


app.use(cors({
  origin: 'http://localhost:4200'
}));

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);
  // Handle joining a room
  socket.on('join', (room) => {
    socket.join(room);
    console.log(`User ${socket.id} joined room ${room}`);
  });

  // Handle leaving a room
  socket.on('leave', (room) => {
    socket.leave(room);
    console.log(`User ${socket.id} left room ${room}`);
  });

  // Handle message events
  socket.on('newMessage', (data) => {
    const { conversationId, livreurId, orderId, proprioId, proprioTel, senderId, shippingAddress, livreurTel, orderAddress, paiement, content, buttons } = data;

    // Save the message to MongoDB
    if (conversationId === livreurId) {
      // Livreur message
      const livreurMessage = new Message({ conversationId, livreurId, orderId, proprioId, proprioTel, senderId, shippingAddress, orderAddress, paiement, content, buttons });
      livreurMessage.save()
        .then(savedMessage => {
          // Emit the message to the livreurId room
          io.to(livreurId).emit('messageReceived', savedMessage);
        })
        .catch(error => {
          console.error('Error saving livreur message:', error);
        });
    } else {
      // Proprio message
      const proprioMessage = new Message({ conversationId, livreurId, orderId, proprioId, livreurTel, paiement, content, buttons });
      proprioMessage.save()
        .then(savedMessage => {
          // Emit the message to the proprioId room
          io.to(proprioId).emit('messageReceived', savedMessage);
        })
        .catch(error => {
          console.error('Error saving proprio message:', error);
        });
    }
  });
  socket.on('send-call', (data) => {
    console.log('Received send-call:', data);
  
    const { livreurId } = data;
  
    // Perform any necessary actions or processing based on the received data
    // ...
  
    // Simulate a call-like notification with a timer
    timer = setTimeout(() => {
      const response = {
        status: 'timeout',
        message: 'No response from the delivery person',
        timeout: true // Add a timeout property to indicate it's a timeout response
      };
      io.to(livreurId).emit('call-response', response);
    }, 5000); 
  
    // Emit the call request to the livreurId room
    io.to(livreurId).emit('incoming-call', { data, senderId: socket.id });
  });

  let timer;


// Handle call cancellation
// Define a variable to store the timeout
let timeout;



// Handle call response from the livreur
socket.on('call-response', (response) => {
  console.log('Received call-response:', response);

  // Check if the response is due to a timeout or user cancellation
  if (response.timeout) {
    // Timeout occurred
    clearTimeout(timeout); // Cancel the timeout
    io.to(socket.id).emit('send-call-cancel', cancelResponse);
        console.log('Timeout occurred');
  } else if (response.cancelled) {
    // User cancelled the call
    clearTimeout(timeout); // Cancel the timeout
  
    
    // Handle user cancellation logic
    console.log('Call cancelled by the user');
  } else {
    // Call response received
    clearTimeout(timeout); // Cancel the timeout
    // Handle the received response
    console.log('Call response received:', response);
    // Emit the response back to the sender
    io.to(response.senderId).emit('call-response', response);
    io.to(socket.id).emit('send-call-cancel', cancelResponse);
    console.log('Response emitted from service');
  }
});
  
socket.on('send-call-cancel', () => {
  clearTimeout(timer); // Cancel the timeout
  const response = {
    status: 'cancelled',
    message: 'Call cancelled by the user',
    cancelled: true // Add a cancelled property to indicate it's a cancellation response
  };
  io.to(socket.id).emit('call-response', response);
});


// Handle call cancellation
// ...

// Handle call cancellation
// const cancelCallback = () => {
//   clearTimeout(timeout); // Cancel the timeout
//   const cancelResponse = {
//     status: 'cancelled',
//     message: 'Call cancelled by the user',
//     cancelled: true // Add a cancelled property to indicate it's a cancellation response
//   };
//   io.to(socket.id).emit('call-response', cancelResponse); // Emit the response to the specific socket
// };

socket.on('send-call-cancel', () => {
  clearTimeout(timer); // Cancel the timeout
  const response = {
    status: 'cancelled',
    message: 'Call cancelled by the user',
    cancelled: true // Add a cancelled property to indicate it's a cancellation response
  };
  io.to(socket.id).emit('call-response', response);
});

// Start the timeout
timeout = setTimeout(() => {
  // Timeout logic
  const timeoutResponse = { timeout: true };
  socket.emit('call-response', timeoutResponse);
  console.log('Timeout emitted from service');
}, 15000); // 15 seconds timeout


socket.on('notification', (notification) => {
  const { id, message} = notification;

  // Emit the notification to the livreurId room
  io.to(id).emit('notification', { message,id});
  io.emit('play-notification-sound'); 

  console.log(`Notification sent to  ${id}: ${message}`);
 
});
  // Handle disconnection
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);

    // Clean up user session data if necessary
  });
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}.`);
});

// httpsServer.listen(3000, () => {
//    console.log('Hurray & Hamdoullah, HTTPS server is working good!');
//   })



// const https = require('https'); 
// const fs = require('fs');

// const httpsServer = https.createServer({
//   key: fs.readFileSync('/etc/letsencrypt/live/chfammaftour.tn/privkey.pem'),
//   cert: fs.readFileSync('/etc/letsencrypt/live/chfammaftour.tn/fullchain.pem'),
// }, app);

// const PORT = process.env.PORT || 3000;

// //app.listen(PORT, () => {
// //  console.log(`Server is running on port ${PORT}.`);
// //});
// httpsServer.listen(3000, () => {
//  console.log('Hurray & Hamdoullah, HTTPS server is working good!');
// })
