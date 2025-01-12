export const setToLocalStorage = (payload) => {
  Object.keys(payload).forEach((data) => {
    localStorage.setItem(data, payload[data]);
  });
};

export function UserCredentials() {
  const accessToken = localStorage.getItem('accessToken');
  return {
    Authorization: `bearer ${accessToken}`,
  };
}
