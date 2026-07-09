import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ActivityIndicator, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../theme/colors';
import { Mail, Lock, Truck, ArrowRight } from 'lucide-react-native';

export default function LoginScreen({ navigation }: any) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  // Pegamos as margens reais do aparelho do usuário de forma confiável
  const insets = useSafeAreaInsets();

  const handleLogin = () => {
    if (!email || !password) {
      Alert.alert('Atenção', 'Por favor, preencha todos os campos.');
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      if (email === 'motorista@truckwise.com' && password === '123') {
        navigation.replace('DriverTabs');
      } else if (email === 'admin@truckwise.com' && password === 'admin') {
        navigation.replace('AdminTabs');
      } else {
        Alert.alert('Erro', 'Credenciais inválidas.\nUse:\nMotorista: motorista@truckwise.com / 123\nAdmin: admin@truckwise.com / admin');
      }
    }, 1500);
  };

  const fillMock = (type: 'driver' | 'admin') => {
    if (type === 'driver') {
      setEmail('motorista@truckwise.com');
      setPassword('123');
    } else {
      setEmail('admin@truckwise.com');
      setPassword('admin');
    }
  };

  return (
    // Substitui o componente genérico SafeAreaView por insets precisos na View Raiz
    <View style={[styles.safeArea, { paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, 24) }]}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        {/* Wrapper para agrupar e centralizar verticalmente */}
        <View style={styles.centerWrapper}>
          <View style={styles.headerArea}>
            <View style={styles.logoCircle}>
              <Truck color="#000000" size={36} />
            </View>
            <Text style={styles.title}>TruckWise</Text>
            <Text style={styles.subtitle}>Gestão de frota conectada.</Text>
          </View>
          
          <View style={styles.formContainer}>
            <View style={styles.inputWrapper}>
              <Mail color={colors.textMuted} size={20} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Digite seu e-mail"
                placeholderTextColor={colors.textMuted}
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />
            </View>

            <View style={styles.inputWrapper}>
              <Lock color={colors.textMuted} size={20} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Sua senha de acesso"
                placeholderTextColor={colors.textMuted}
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
                <ActivityIndicator color="#000000" />
              ) : (
                <>
                  <Text style={styles.buttonText}>Acessar Plataforma</Text>
                  <ArrowRight color="#000000" size={20} />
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

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#000000',
  },
  container: {
    flex: 1,
    paddingHorizontal: 24,
  },
  centerWrapper: {
    flex: 1,
    justifyContent: 'center', // Centraliza verticalmente o combo Cabeçalho + Formulário
  },
  headerArea: {
    alignItems: 'center',
  },
  logoCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 38,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -1,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: colors.textMuted,
    marginTop: 8,
    fontWeight: '500',
    textAlign: 'center',
  },
  formContainer: {
    marginTop: 48,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 8,
    marginBottom: 12,
    paddingHorizontal: 16,
    height: 56,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    color: colors.text,
    fontSize: 16,
    fontWeight: '500',
    height: '100%',
  },
  button: {
    flexDirection: 'row',
    backgroundColor: colors.primary,
    height: 56,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    gap: 12,
  },
  buttonText: {
    color: '#000000',
    fontSize: 18,
    fontWeight: '900',
  },
  mockActions: {
    marginTop: 'auto',
    alignItems: 'center',
  },
  mockButtonsRow: {
    flexDirection: 'row',
    gap: 16,
  },
  mockBtn: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  mockBtnText: {
    color: colors.textMuted,
    fontSize: 14,
    fontWeight: '600'
  }
});
