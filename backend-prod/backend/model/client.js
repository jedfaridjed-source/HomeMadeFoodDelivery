const mongoose = require("mongoose")


const clientSchema = mongoose.Schema({
   createdAt: { type: Number, default: () => Math.floor(Date.now() / 1000) },


   name :String,
   tel :String,
   email : String,
   reception : String,
   pwd : String

})

const client =  mongoose.model("Client",clientSchema);

module.exports =  client