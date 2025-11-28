const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const PostSchema = new Schema({
    title: { type: String, required: true },
    description: { type: String, required: true},
    location:{
        type: {
            type: String,
            enum: ["Point"],
            default: "Point"
        },
        coordinates: { 
            type: [Number], //longitude, latitude
            required: true
        } 
    },
    images: [{ type: String, required: false }],
    made_by: { type:mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    liked_by: { type: [{type:mongoose.Schema.Types.ObjectId, ref: 'User'}], required: true, default:[] },
    likes: { type: Number, default: 0 },
    tags: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Tag' }]
    },
    { timestamps: true } 
);

PostSchema.index({ location: "2dsphere" });

module.exports = mongoose.model("Post", PostSchema);