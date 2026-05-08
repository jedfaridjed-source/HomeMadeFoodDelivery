const mongoose = require("mongoose");

const koujinaSchema = mongoose.Schema({
  createdAt: { type: Number, default: () => Math.floor(Date.now() / 1000) },

  name: String,
  description: String,
  tel: String,
  email: String,
  conditionChecked:Boolean,
  likeCount:[{liked: Number, client : String}],
  
  address: {
    country: String,
    country_code: String,
    display_name: String,
    lat: String,
    lon: String,
    postcode: String,
    road: String,
    state: String,
  },
  pwd: String,
  img: [
    {
      type: Object,
      required: false,
    },
  ],
  status: {
    type: String,
    enum: ['sending','traitement','accepted','banni', 'enLigne','horsLigne'], 
    default: 'sending'
  },
  loggedIn : Boolean,
 
  orderNumber : [{nbrOrder: Number, client : String}],
});

const Koujina = mongoose.model("Koujina", koujinaSchema);

module.exports = Koujina;
