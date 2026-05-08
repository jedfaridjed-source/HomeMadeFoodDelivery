const mongoose = require("mongoose");

const factureSchema = mongoose.Schema({
  createdAt: { type: Number, default: () => Math.floor(Date.now() / 1000) },
  numFacture: {
    type: Number,
    required: true,
    unique: true,
  },
  id: String,
  orderId : String,
  cathegorie: String,
  modalite: String,
  quantite: Number,
  productName : String,
  prix : Number,
  total: Number,
  koujinaId: String,
  koujinaPart : Number,
  dateOrder : String,
  clientId : String,
  ourPart : Number


});


const Facture = mongoose.model("Facture", factureSchema);

module.exports = Facture;
