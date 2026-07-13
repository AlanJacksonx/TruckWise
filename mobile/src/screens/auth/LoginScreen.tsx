import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ActivityIndicator, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { themes } from '../../theme/colors';
import { useAuth } from '../../contexts/AuthContext';
import { getLoginStyles } from '../../styles/auth/LoginStyles';
import { Mail, Lock, Truck, ArrowRight } from 'lucide-react-native';
import { apiFetch } from '../../services/api';

export default function LoginScreen({ navigation }: any) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login: contextLogin, preferences } = useAuth();
  const theme = themes[preferences?.theme || 'dark'];
  const styles = getLoginStyles(theme);

  const insets = useSafeAreaInsets();

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Atenção', 'Por favor, preencha todos os campos.');
      return;
    }

    setIsLoading(true);
    try {
      // Usar a função de login do AuthContext em vez do fetch direto
      await contextLogin(email, password);
      // Se não lançou erro, conseguimos pegar a role. 
      // Mas o contextLogin não retorna a resposta. 
      // Então temos que fazer a verificação para redirecionamento.
      const response = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });

      if (response && response.success) {
        if (response.user.role === 'ADMIN') {
          navigation.replace('AdminTabs');
        } else {
          navigation.replace('DriverTabs');
        }
      } else {
        Alert.alert('Erro', 'Credenciais inválidas.');
      }
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível conectar ao servidor.');
    } finally {
      setIsLoading(false);
    }
  };

  const fillMock = (type: 'driver' | 'admin') => {
    if (type === 'driver') {
      setEmail('motorista@truckwise.com');
      setPassword('123');
    } else {
      setEmail('admin@truckwise.com');
      setPassword('123');
    }
  };

  return (
    <View style={[styles.safeArea, { paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, 24) }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <View style={styles.centerWrapper}>
          <View style={styles.headerArea}>
            <View style={styles.logoCircle}>
              <Truck color={theme.background} size={36} />
            </View>
            <Text style={styles.title}>TruckWise</Text>
            <Text style={styles.subtitle}>Gestão de frota conectada.</Text>
          </View>

          <View style={styles.formContainer}>
            <View style={styles.inputWrapper}>
              <Mail color={theme.textMuted} size={20} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Digite seu e-mail"
                placeholderTextColor={theme.textMuted}
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />
            </View>

            <View style={styles.inputWrapper}>
              <Lock color={theme.textMuted} size={20} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Sua senha de acesso"
                placeholderTextColor={theme.textMuted}
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />
            </View>

            <TouchableOpacity
              style={styles.button}
              onPress={handleLogin}
              disabled={isLoading}
              activeOpacity={0.8}
            >
              {isLoading ? (
                <ActivityIndicator color={theme.background} />
              ) : (
                <>
                  <Text style={styles.buttonText}>Acessar Plataforma</Text>
                  <ArrowRight color={theme.background} size={20} />
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.mockActions}>
          <View style={styles.mockButtonsRow}>
            <TouchableOpacity onPress={() => fillMock('driver')} style={styles.mockBtn}>
              <Text style={styles.mockBtnText}>Demo Motorista</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => fillMock('admin')} style={styles.mockBtn}>
              <Text style={styles.mockBtnText}>Demo Admin</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

