
// models/message.js
const mongoose = require("mongoose")
const { Schema } = mongoose; // Import the Schema object from mongoose
const messageSchema = new Schema({
  conversationId: {
    type: Schema.Types.ObjectId,
    ref: 'Conversation',
    required: false,
  }, 
  livreurId: {
    type: Schema.Types.ObjectId,
    ref: 'Conversation',
    required: false,
  },
  livreurTel: {
    type: Number,
    ref: 'User',
    required: false,
  },
  senderId: {
    type: Schema.Types.Mixed,
    ref: 'User',
    required: false,
  }, 
   proprioId: {
    type: Schema.Types.Mixed,
    ref: 'User',
    required: false,
  },
   orderId: {
    type: Schema.Types.Mixed,
    ref: 'User',
    required: false,
  },
  content: {
    type: Schema.Types.Mixed,
    required: false,
  }, 
  paiement : {
    type: Schema.Types.Mixed,
    ref: 'User',
    required: false,
  },
   proprioTel : {
    type: Schema.Types.Mixed,
    required: false,
  },
  shippingAddress: {
  shippinAdressLat : Schema.Types.Mixed,
  shippinAdressLon : Schema.Types.Mixed,
   
  },
  orderAddress :{
    orderAddressLat : Schema.Types.Mixed,
    orderAddressLon :Schema.Types.Mixed
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  readBy: [{
    type: Schema.Types.ObjectId,
    ref: 'User',
  }],
  status: {
    type: String,
    enum: ['sent', 'confirmed', 'cancelled'],
    default: 'sent',
  },
  buttons: {
    type: Array,
    required: false,
  },
});

const Message = mongoose.model ('Message', messageSchema);

module.exports = Message
