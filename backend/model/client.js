const mongoose = require("mongoose")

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
const clientSchema = mongoose.Schema({
   createdAt: { type: Number, default: () => Math.floor(Date.now() / 1000) },


   name :String,
   tel :String,
   email : String,
   reception : String,
   pwd : String,
   address: addressSchema

})

const client =  mongoose.model("Client",clientSchema);

module.exports =  client