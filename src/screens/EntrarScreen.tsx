import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

type FormData = {
  nome: string;
  email: string;
  senha: string;
};

type FormErrors = {
  nome?: string;
  email?: string;
  senha?: string;
};

function validar(dados: FormData): FormErrors {
  const errors: FormErrors = {};
  if (!dados.nome) {
    errors.nome = 'Nome é obrigatório';
  }
  if (!dados.email) {
    errors.email = 'Email é obrigatório';
  } else if (!/\S+@\S+\.\S+/.test(dados.email)) {
    errors.email = 'Email inválido';
  }
  if (!dados.senha) {
    errors.senha = 'Senha é obrigatória';
  } else if (dados.senha.length < 6) {
    errors.senha = 'Senha deve ter pelo menos 6 caracteres';
  }
  return errors;
}

export default function EntrarScreen() {
  const [form, setForm] = useState<FormData>({
    nome: '',
    email: '',
    senha: '',
  });
  const [erros, setFormErrors] = useState<FormErrors>({});

  function atualizarCampo(campo: keyof FormData, valor: string) {
    setForm((estadoAnterior) => ({
      ...estadoAnterior,
      [campo]: valor,
    }));
  }

  function enviar() {
    const errosValidacao = validar(form);
    setFormErrors(errosValidacao);
    if (Object.keys(errosValidacao).length > 0) {
      return;
    }

    Alert.alert('Bem-vindo!');
    setForm({
      nome: '',
      email: '',
      senha: '',
    });
    setFormErrors({});
  }
  
  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Entrar</Text>

      <TextInput
        style={[styles.input, erros.nome && styles.inputErro]}
        placeholder="Nome"
        value={form.nome}
        onChangeText={(texto) => atualizarCampo('nome', texto)}
      />
      {erros.nome ? <Text style={styles.textoErro}>{erros.nome}</Text> : null}

      <TextInput
        style={[styles.input, erros.email && styles.inputErro]}
        placeholder="E-mail"
        value={form.email}
        onChangeText={(texto) => atualizarCampo('email', texto)}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      {erros.email ? <Text style={styles.textoErro}>{erros.email}</Text> : null}

      <TextInput
        style={[styles.input, erros.senha && styles.inputErro]}
        placeholder="senha"
        value={form.senha}
        onChangeText={(texto) => atualizarCampo('senha', texto)}
      />
      {erros.senha ? <Text style={styles.textoErro}>{erros.senha}</Text> : null}

      <Pressable style={styles.botao} onPress={enviar}>
        <Text style={styles.botaoTexto}>Entrar</Text>
      </Pressable>
    </View>
  );
}





const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },

  titulo: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    backgroundColor: '#ffffff',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  inputErro: {
    borderColor: '#dc2626',
  },
  textoErro: {
    color: '#dc2626',
    fontSize: 12,
    marginBottom: 2,
  },
  botao: {
    marginTop: 10,
    backgroundColor: '#0b413d',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: 'center',
  },
  botaoTexto: {
    color: '#ffffff',
    fontWeight: '700',
  },
});

