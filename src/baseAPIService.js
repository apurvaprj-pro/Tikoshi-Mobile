import axios from "axios";
import AsyncStorage from '@react-native-async-storage/async-storage';

const baseUrl = "https://api.tikoshishop.com/api/";

// Helper to get the token from AsyncStorage
const getHeaders = async (isFormData = false) => {
  let headers = {
    "Access-Control-Allow-Origin": "*",
    "Content-Type": isFormData ? "multipart/form-data" : "application/json",
  };

  try {
    const jsonValue = await AsyncStorage.getItem('userData');
    if (jsonValue != null) {
      const userData = JSON.parse(jsonValue);
      // If your API uses a specific token field, use it here. 
      // Otherwise, we use the passwordHash or skip if not needed for Registration.
      if (userData.token) {
        headers["Authorization"] = `Bearer ${userData.token}`;
      }
    }
  } catch (e) {
    console.error("Error fetching token from storage", e);
  }
  
  return headers;
};

export const getApi = async (urlPath) => {
  const headers = await getHeaders();
  let apiURL = `${baseUrl}${urlPath}`;
  return await axios.get(apiURL, { headers });
};

export const postApi = async (urlPath, data) => {
  const headers = await getHeaders();
  let apiURL = `${baseUrl}${urlPath}`;
  // For Registration/Login, headers might be empty, which is fine
  return await axios.post(apiURL, data, { headers });
};

export const putApi = async (urlPath, data) => {
  const headers = await getHeaders();
  let apiURL = `${baseUrl}${urlPath}`;
  return await axios.put(apiURL, data, { headers });
};

export const patchApi = async (urlPath, data) => {
  const headers = await getHeaders();
  let apiURL = `${baseUrl}${urlPath}`;
  return await axios.patch(apiURL, data, { headers });
};

export const delApi = async (urlPath) => {
  const headers = await getHeaders();
  let apiURL = `${baseUrl}${urlPath}`;
  return await axios.delete(apiURL, { headers });
};

export const postFormDataApi = async (urlPath, data) => {
  const headers = await getHeaders(true);
  let apiURL = `${baseUrl}${urlPath}`;
  return await axios.post(apiURL, data, { headers });
};