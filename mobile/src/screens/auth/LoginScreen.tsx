import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { themes } from '../../theme/colors';
import { useAuth } from '../../contexts/AuthContext';
import { getLoginStyles } from '../../styles/auth/LoginStyles';
import { Mail, Lock, Truck, ArrowRight } from 'lucide-react-native';

export default function LoginScreen({ navigation }: any) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { login: contextLogin, preferences } = useAuth();
  const theme = themes[preferences?.theme || 'dark'];
  const styles = getLoginStyles(theme);

  const insets = useSafeAreaInsets();

  const handleLogin = async () => {
    setErrorMsg(null);
    if (!email || !password) {
      const msg = 'Por favor, preencha e-mail e senha.';
      setErrorMsg(msg);
      if (Platform.OS !== 'web') Alert.alert('Atenção', msg);
      return;
    }

    setIsLoading(true);
    try {
      const loggedUser = await contextLogin(email.trim(), password);
      if (loggedUser.role === 'ADMIN') {
        navigation.replace('AdminTabs');
      } else {
        navigation.replace('DriverTabs');
      }
    } catch (error: any) {
      const msg = error?.message || 'Não foi possível conectar ao servidor.';
      setErrorMsg(msg);
      if (Platform.OS !== 'web') Alert.alert('Erro', msg);
    } finally {
      setIsLoading(false);
    }
  };

  const fillMock = (type: 'driver' | 'admin') => {
    setErrorMsg(null);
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
            <Text style={styles.subtitle}>App do Motorista • IA & Telemetria</Text>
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

            {errorMsg && (
              <View
                style={{
                  backgroundColor: 'rgba(247, 90, 104, 0.14)',
                  borderColor: 'rgba(247, 90, 104, 0.4)',
                  borderWidth: 1,
                  borderRadius: 10,
                  padding: 12,
                  marginBottom: 14,
                }}
              >
                <Text style={{ color: theme.status.danger, fontSize: 13, fontWeight: '600', textAlign: 'center' }}>
                  {errorMsg}
                </Text>
              </View>
            )}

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
