const mongoose = require("mongoose");

const productSchema = mongoose.Schema({
  productName: String,
  prix: Number,
  cathegorie: String,
  modalite: String,
  quantite: Number,
  total: Number,
  koujinaId: String
});

const factureSchema = mongoose.Schema({
  createdAt: { type: Number, default: () => Math.floor(Date.now() / 1000) },
  numFacture: {
    type: Number,
    required: true,
    unique: true,
  },
  orderId: String,
  clientId: String,
  livreurId : String,
  dateOrder: String,
  ourPart: Number,
  koujinaPart: Number,
  livreurPart: Number,
  products: [productSchema]  // Array of products
});

const Facture = mongoose.model("Facture", factureSchema);

module.exports = Facture;
