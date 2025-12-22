import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, ScrollView } from 'react-native';
import { useAuth } from "../context/AuthContext";
import { postApi } from '../baseAPIService';

const Register = ({ navigation }) => {
  const { login } = useAuth(); // Access the dynamic login function
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    password: '',
  });

  const handleRegister = async () => {
    // Basic Validation
    if (!form.email || !form.password || !form.firstName || !form.phoneNumber) {
      Alert.alert("Error", "Please fill in all required fields");
      return;
    }

    setLoading(true);
    try {
      // ✅ MATCHING POSTMAN STRUCTURE EXACTLY
      const payload = {
        buyerID: 0,
        firstName: form.firstName,
        lastName: form.lastName || "", // Backend might hate nulls
        email: form.email,
        phoneNumber: form.phoneNumber,
        passwordHash: form.password, // This is your password field
        profileImage: "",
        isActive: true,
        createdOn: new Date().toISOString(),
        updatedOn: new Date().toISOString(),
        addresses: [] // Postman likely sends an empty array
      };

      console.log("Sending Payload:", payload); // Debugging

      const response = await postApi('Buyers/BuyerRegistration', payload);

      if (response.data.success) {
        // This triggers the 30-day session and navigation switch
        await login(response.data.data); 
      } else {
        // If success is false, show the server's specific message
        Alert.alert("Registration Failed", response.data.message || "Check your details");
      }
    } catch (error) {
      // This catches the 'Service unavailable' from baseAPIService
      console.error("Registration Error:", error);
      Alert.alert("Error", "Could not connect to Tikoshishop. Check your internet.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Create Account</Text>
      
      <TextInput style={styles.input} placeholder="First Name" onChangeText={(t) => setForm({...form, firstName: t})} />
      <TextInput style={styles.input} placeholder="Last Name" onChangeText={(t) => setForm({...form, lastName: t})} />
      <TextInput style={styles.input} placeholder="Email" keyboardType="email-address" autoCapitalize="none" onChangeText={(t) => setForm({...form, email: t})} />
      <TextInput style={styles.input} placeholder="Phone Number" keyboardType="phone-pad" onChangeText={(t) => setForm({...form, phoneNumber: t})} />
      <TextInput style={styles.input} placeholder="Password" secureTextEntry onChangeText={(t) => setForm({...form, password: t})} />

      <TouchableOpacity style={styles.button} onPress={handleRegister} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Register</Text>}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('Login')}>
        <Text style={styles.linkText}>Already have an account? Login</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 20, justifyContent: 'center', backgroundColor: '#fff' },
  title: { fontSize: 28, fontWeight: 'bold', marginBottom: 30, color: '#111' },
  input: { backgroundColor: '#f5f5f5', padding: 15, borderRadius: 10, marginBottom: 15, fontSize: 16 },
  button: { backgroundColor: '#0d99ff', padding: 18, borderRadius: 10, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: '600' },
  linkText: { textAlign: 'center', marginTop: 20, color: '#0d99ff' }
});

export default Register;