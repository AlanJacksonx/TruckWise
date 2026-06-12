import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';
import { useState } from 'react';
import { RootStackParamList } from '../navigation/RootNavigator';
import {styles} from '../styles';

type Props = NativeStackScreenProps<RootStackParamList, 'Cadastro'>;


export default function CadastroScreen({ navigation }: Props) {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [cpf, setCpf] = useState('');
  const [placa, setPlaca] = useState('');
  const [senha, setSenha] = useState('');

  function salvar() {
    if (!nome.trim() || !email.trim() || !cpf.trim() || !placa.trim() || !senha.trim()) {
      Alert.alert('Por favor, preencha todos os campos');
      return;
    }

    navigation.replace('Entrar');
    Alert.alert('Cadastro realizado com sucesso!');
}

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}> Novo Usuário </Text>

      <TextInput
        style={styles.input}
        placeholder="Nome do usuário"
        value={nome}
        onChangeText={setNome}
      />

      <TextInput
        style={styles.input}
        placeholder="E-mail"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <TextInput
        style={styles.input}
        placeholder="CPF"
        value={cpf}
        onChangeText={setCpf}
        keyboardType="numeric"
      />

      <TextInput
        style={styles.input}
        placeholder="placa do veículo"
        value={placa}
        onChangeText={setPlaca}
      />

      <TextInput
        style={styles.input}
        placeholder="Senha"
        value={senha}
        onChangeText={setSenha}
        secureTextEntry
      />

      <Pressable style={styles.botaoPrimario} onPress={salvar}>
        <Text style={styles.botaoPrimarioTexto}>Salvar usuário</Text>
      </Pressable>

      <Pressable style={styles.botaoSecundario} onPress={() => navigation.goBack()}>
        <Text style={styles.botaoSecundarioTexto}>Voltar sem salvar</Text>
      </Pressable>
    </View>
    );

  }

  
