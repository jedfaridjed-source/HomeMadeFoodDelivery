const mongoose = require("mongoose");

const livreurSchema = mongoose.Schema({
  createdAt: { type: Number, default: () => Math.floor(Date.now() / 1000) },

  name: String,
  lastName: String,
  age: String,
  vehicule: String,
  tel: String,
  email: String,
  conditionChecked:Boolean,
//   likeCount: {
//     type: Number,
//     default: 0, // Optional: set a default value if needed
//   },
  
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
    enum: ['enLigne','horsLigne','livraison','banni', 'sending','accepted'], 
    default: 'sending'
  },
  loggedIn : Boolean,
  totalRating : Number,
  rating : [{rating: Number, client : Number}], 
  
});

const livreur = mongoose.model("livreur", livreurSchema);

module.exports = livreur;
