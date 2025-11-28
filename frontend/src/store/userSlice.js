import { createSlice } from '@reduxjs/toolkit';

const persistedUser = JSON.parse(localStorage.getItem('sbbox_user') || 'null');
const persistedTokens = JSON.parse(localStorage.getItem('sbbox_tokens') || 'null');

const initialState = {
  user: persistedUser,
  tokens: persistedTokens,
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setCredentials(state, action) {
      state.user = action.payload.user;
      state.tokens = {
        accessToken: action.payload.accessToken,
        refreshToken: action.payload.refreshToken,
      };
      localStorage.setItem('sbbox_user', JSON.stringify(state.user));
      localStorage.setItem('sbbox_tokens', JSON.stringify(state.tokens));
    },
    updateAccessToken(state, action) {
      if (state.tokens) {
        state.tokens.accessToken = action.payload;
        localStorage.setItem('sbbox_tokens', JSON.stringify(state.tokens));
      }
    },
    logout(state) {
      state.user = null;
      state.tokens = null;
      localStorage.removeItem('sbbox_user');
      localStorage.removeItem('sbbox_tokens');
    },
  },
});

export const { setCredentials, updateAccessToken, logout } = userSlice.actions;
export default userSlice.reducer;

