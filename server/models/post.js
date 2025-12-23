const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const PostSchema = new Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    location: {
        _id: false, // Prevents Mongoose from adding IDs to the location object
        type: {
            type: String,
            enum: ['Point', 'LineString'],
            required: true
        },
        profile: {
            type: String,
            enum: ['foot', 'bike'],
            default: 'foot'
        },
        coordinates: [] // Use an empty array to allow any coordinate depth
    },
    images: [{ type: String, required: false }],
    made_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    liked_by: { type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], required: true, default: [] },
    likes: { type: Number, default: 0 },
    tags: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Tag' }]
},
    { timestamps: true }
);

PostSchema.index({ location: "2dsphere" });

module.exports = mongoose.model("Post", PostSchema);