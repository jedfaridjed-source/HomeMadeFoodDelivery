

const mongoose = require("mongoose");

const adminSchema = mongoose.Schema({



  email: String,
  pwd: String,
  

});

const Admin = mongoose.model("Admin", adminSchema);

module.exports = Admin;
