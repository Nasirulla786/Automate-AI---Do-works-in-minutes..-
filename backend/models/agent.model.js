import mongoose from "mongoose";

const agentSchema = new mongoose.schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    knowledgeBase: {
      type: String,
      required: true,
    },
    instruction: {
      type: String,
      required: true,
    },
    tools: [
      {
        type: String,
        trim: true,
      },
    ],
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

const AgentModel = mongoose.model("AgentModel", agentSchema);

export default AgentModel;
