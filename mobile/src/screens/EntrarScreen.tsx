import { useState } from 'react';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';
import { styles } from '../styles';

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

export function EntrarScreen() {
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

      <Pressable style={styles.botaoPrimario} onPress={enviar}>
        <Text style={styles.botaoPrimarioTexto}>Entrar</Text>
      </Pressable>
    </View>
  );
}



