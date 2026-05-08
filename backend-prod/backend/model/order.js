const mongoose = require("mongoose");

const productSchema = mongoose.Schema({
  createdAt: { type: Number, default: () => Math.floor(Date.now() / 1000) },
  id: String,
  cathegorie: String,
  name1er: String,
  name2eme: String,
  name: String,
  modalite: String,
  prix: Number,
  prixFinal: Number,
  prixAuKg: Number,
  description: String,
  quantite: Number,
  total: Number,
  koujinaId: String,
  img: [
    {
      type: Object,
      required: false,
    },
  ],

});

const orderSchema = mongoose.Schema({
  
  createdAt: { type: Number, default: () => Math.floor(Date.now() / 1000) },

  clientId: String,

  productList: [productSchema],
  name: String,
  tel: String,
  email: String,
  reception: String,
  adresse: String,
  img: [
    {
      type: Object,
      required: false,
    },
  ],
  status: {
    type: String,
    enum: ['sending', 'received','traitement','pickedDelivery','pickedClient','finished,annuler'], 
    default: 'sending'
  },
   reglement: {
    type: String,
    enum: ['np','payer' ], 
    default: 'np'
  }
});

const Order = mongoose.model("Order", orderSchema);

module.exports = Order;
