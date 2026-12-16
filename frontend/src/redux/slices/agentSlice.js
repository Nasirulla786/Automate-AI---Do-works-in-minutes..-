import { createSlice } from "@reduxjs/toolkit";

const agentSlice = createSlice({
  name: "agents",
  initialState: {
    agents: [],
    selectedAgentId: null,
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
      if (state.selectedAgentId === action.payload) {
        state.selectedAgentId = null;
      }
    },
    setSelectedAgentId(state, action) {
      state.selectedAgentId = action.payload;
    },
  },
});

export const {
  setAgents,
  addAgent,
  removeAgent,
  setSelectedAgentId,
} = agentSlice.actions;
export default agentSlice.reducer;
