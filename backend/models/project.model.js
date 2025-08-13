import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema(
  { 
    name: {
      type: String,
      required: true, 
      trim: true,
      unique: [true, 'Project name must be unique'],
      lowercase: true,
    },

    description: {
      type: String,
      default: '',
      trim: true,
    },

    users: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'user',
      }
    ],

    fileTree: {
      type: Object,
      default: {}
    }
  },
  {
    timestamps: true // <-- This enables createdAt and updatedAt fields
  },
  
);

const Project = mongoose.model('Project', projectSchema);

export default Project;
