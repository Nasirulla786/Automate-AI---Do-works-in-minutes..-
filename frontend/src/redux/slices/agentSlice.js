import { createSlice } from "@reduxjs/toolkit";

const agentSlice = createSlice({
  name: "agents",
  initialState: {
    agents: [],
  },
  reducers: {
    setAgents(state, action) {
      state.agents = action.payload;
    },
    addAgent(state, action) {
      state.agents.unshift(action.payload);
    },
    removeAgent(state, action) {
      state.agents = state.agents.filter(
        (agent) => agent._id !== action.payload,
      );
    },
  },
});

export const { setAgents, addAgent, removeAgent } = agentSlice.actions;
export default agentSlice.reducer;
