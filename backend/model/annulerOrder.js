const mongoose = require("mongoose");

const productSchema = mongoose.Schema({
  createdAt: { type: Number, default: Date.now().valueOf() },
  cathegorie: String,
  name1er: String,
  name2eme: String,
  name: String,
  prix: Number,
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

const AnnulerOrderSchema = mongoose.Schema({
  
  createdAt: { type: Number, default: Date.now().valueOf() },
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
    enum: ['sending', 'received','en cours de traitement','finish','picked by delivery', 'delivered','picked',], 
    default: 'sending'
  }
});

const AnnulerOrder = mongoose.model("AnnulerOrder", AnnulerOrderSchema);

module.exports = AnnulerOrder;
