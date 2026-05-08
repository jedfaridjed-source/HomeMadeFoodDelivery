const mongoose = require("mongoose");

const koujinaSchema = mongoose.Schema({
  createdAt: { type: Number, default: () => Math.floor(Date.now() / 1000) },

  name: String,
  description: String,
  tel: String,
  email: String,
  conditionChecked:Boolean,
  likeCount: {
    type: Number,
    default: 0, // Optional: set a default value if needed
  },
  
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
    enum: ['sending','traitement','accepted','banni'], 
    default: 'sending'
  },
  loggedIn : Boolean,
  
});

const Koujina = mongoose.model("Koujina", koujinaSchema);

module.exports = Koujina;
