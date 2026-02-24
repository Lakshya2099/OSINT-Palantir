import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ICountryRisk extends Document {
  countryName: string;
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  score: number;
  summary: string;
  sources: {
    title: string;
    url: string;
    sentiment: 'Positive' | 'Negative' | 'Neutral';
  }[];
  coordinates?: {
    lat: number;
    lng: number;
  };
  riskFactors: string[];
  recommendations: string[];
  lastUpdated: Date;
}

const CountryRiskSchema: Schema = new Schema({
  countryName: { type: String, required: true, unique: true },
  riskLevel: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Critical'],
    required: true,
    index: true
  },
  score: { type: Number, required: true, min: 0, max: 100 },
  summary: { type: String, required: true },
  sources: [{
    title: { type: String, required: true },
    url: { type: String, required: true },
    sentiment: { type: String, enum: ['Positive', 'Negative', 'Neutral'] }
  }],
  coordinates: {
    lat: { type: Number },
    lng: { type: Number }
  },
  riskFactors: [{ type: String }],
  recommendations: [{ type: String }],
  lastUpdated: { type: Date, default: Date.now }
});

const CountryRisk: Model<ICountryRisk> = mongoose.models.CountryRisk || mongoose.model<ICountryRisk>('CountryRisk', CountryRiskSchema);

export default CountryRisk;
