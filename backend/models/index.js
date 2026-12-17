import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const userSchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['tenant', 'owner', 'admin'], default: 'tenant', required: true },
  phone: { type: String, trim: true, maxlength: 30, default: '' },
  avatar: { type: String, default: '' },
  active: { type: Boolean, default: true }
}, { timestamps: true });

const propertySchema = new Schema({
  owner: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, required: true, trim: true, maxlength: 5000 },
  type: { type: String, enum: ['apartment', 'house', 'studio', 'villa', 'room'], required: true },
  address: { type: String, required: true, trim: true },
  city: { type: String, required: true, trim: true, index: true },
  state: { type: String, trim: true, default: '' },
  pincode: { type: String, trim: true, default: '' },
  bedrooms: { type: Number, min: 0, required: true },
  bathrooms: { type: Number, min: 0, required: true },
  area: { type: Number, min: 1, required: true },
  rent: { type: Number, index: true },
  deposit: { type: Number },
  available: { type: Boolean, default: true, index: true },
  images: [{ type: String }],
  amenities: [{ type: String, trim: true }],
  verificationStatus: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending', index: true },
  rejectionReason: { type: String, default: '' },
  views: { type: Number, default: 0 }
}, { timestamps: true });

propertySchema.set('toJSON', {
  transform(_document, result) {
    delete result.rentMin;
    delete result.rentMax;
    delete result.depositMin;
    delete result.depositMax;
    return result;
  }
});

propertySchema.pre('validate', function validatePriceAmounts() {
  for (const [field, label] of [
    ['rent', 'Monthly rent'],
    ['deposit', 'Security deposit']
  ]) {
    if (!this.isNew && !this.isModified(field)) continue;
    if (this[field] == null || !Number.isFinite(this[field])) {
      this.invalidate(field, `${label} is required and must be a valid number.`);
    } else if (this[field] < 5000 || this[field] > 50000) {
      this.invalidate(field, `${label} must be between 5000 and 50000.`);
    }
  }
});

const favouriteSchema = new Schema({
  tenant: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  property: { type: Schema.Types.ObjectId, ref: 'Property', required: true, index: true }
}, { timestamps: true });
favouriteSchema.index({ tenant: 1, property: 1 }, { unique: true });

const propertyViewSchema = new Schema({
  tenant: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  property: { type: Schema.Types.ObjectId, ref: 'Property', required: true, index: true },
  lastViewedAt: { type: Date, default: Date.now, index: true }
}, { timestamps: true });
propertyViewSchema.index({ tenant: 1, property: 1 }, { unique: true });

const enquirySchema = new Schema({
  tenant: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  owner: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  property: { type: Schema.Types.ObjectId, ref: 'Property', required: true, index: true },
  message: { type: String, required: true, trim: true, maxlength: 2000 },
  status: { type: String, enum: ['pending', 'accepted', 'rejected', 'closed'], default: 'pending', index: true },
  ownerResponse: { type: String, trim: true, maxlength: 2000, default: '' }
}, { timestamps: true });

const messageSchema = new Schema({
  sender: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  recipient: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  property: { type: Schema.Types.ObjectId, ref: 'Property', default: null },
  body: { type: String, required: true, trim: true, maxlength: 3000 },
  readAt: { type: Date, default: null }
}, { timestamps: true });

const notificationSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true },
  body: { type: String, required: true, trim: true },
  readAt: { type: Date, default: null },
  link: { type: String, default: '' }
}, { timestamps: true });

const propertyReportSchema = new Schema({
  property: { type: Schema.Types.ObjectId, ref: 'Property', required: true, index: true },
  reporter: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  reason: { type: String, required: true, trim: true, maxlength: 1000 },
  status: { type: String, enum: ['open', 'resolved', 'dismissed'], default: 'open', index: true },
  adminNote: { type: String, default: '' }
}, { timestamps: true });

export const User = model('User', userSchema);
export const Property = model('Property', propertySchema);
export const Favourite = model('Favourite', favouriteSchema);
export const PropertyView = model('PropertyView', propertyViewSchema);
export const Enquiry = model('Enquiry', enquirySchema);
export const Message = model('Message', messageSchema);
export const Notification = model('Notification', notificationSchema);
export const PropertyReport = model('PropertyReport', propertyReportSchema);
