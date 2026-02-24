const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config({ path: '.env.local' });

async function clear() {
  await mongoose.connect(process.env.MONGODB_URI);
  const Schema = mongoose.Schema;
  const CountryRisk = mongoose.models.CountryRisk || mongoose.model('CountryRisk', new Schema({}, { strict: false }), 'countryrisks');

  const result = await CountryRisk.deleteOne({ countryName: "India" });
  console.log("Deleted India records:", result.deletedCount);
  await mongoose.disconnect();
}
clear();
