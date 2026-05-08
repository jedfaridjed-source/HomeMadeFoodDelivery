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
const addressSchema = mongoose.Schema({
  country: String,
  country_code: String,
  display_name: String,
  lat: Number,
  lon: Number,
  postcode: String,
  road: String,
  state: String
});


const orderSchema = mongoose.Schema({
  
  createdAt: { type: Number, default: () => Math.floor(Date.now() / 1000) },
  endTime : Date ,
  clientId: String,
  livreur : String,
  prixDelivery : Number,
  total : Number,
  productList: [productSchema],
  name: String,
  tel: String,
  email: String,
  reception: String,
  deliveryAddress: addressSchema,
  img: [
    {
      type: Object,
      required: false,
    },
  ],
  status: {
    type: String,
    enum: ['sending', 'received','recuperation','delivered','acceptedByLivreur','acceptedByKoujina', 'finished','annuler', 'refused','recuperer'], 
    default: 'sending'
  }, 
   koujina: {
    type: String,
    enum: ['np', 'payerBank','payerPost','payerCache'], 
    default: 'none'
  },
   reglement: {
    type: String,
    enum: ['np','payer','cacheLivreur','ticketLivreur','bankPayer','postPayer','cacheKoujina' ], 
    default: 'np'
  },  
   modePaiement: {
    type: String,
    enum: ['cache','cc','cheque','ticket' ], 
    default: 'cache'
  }
});

const Order = mongoose.model("Order", orderSchema);

module.exports = Order;
