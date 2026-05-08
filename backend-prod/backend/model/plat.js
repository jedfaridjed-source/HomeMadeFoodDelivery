const mongoose = require("mongoose")


const platSchema = mongoose.Schema({
  createdAt: { type: Number, default: () => Math.floor(Date.now() / 1000) },
 
  cathegorie :String,
   name1er :String,
   name2eme :String,
   name :String,
   prix :Number,
   maxQt :Number,
   prixAuKg :Number,
   description : String,
   koujinaId :String,
   ourPart :Number,
   prixFinal :Number,
   img:[
    {
    
         type:Object,
         required:false

       }
     
  ]
})

const plat =  mongoose.model("Plat",platSchema);

module.exports =  plat