import { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Image,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { authService } from '../../imports/authService';
import { firestoreService } from '../../imports/firestoreService';
import { adminService } from '../../imports/adminService';
import { firebaseDebug } from '../../imports/firebaseDebug';

interface AuthScreenProps {
  onLogin: (uid: string, email: string) => void;
}

export default function AuthScreen({ onLogin }: AuthScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [userName, setUserName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async () => {
    setErrorMsg('');
    if (!email.trim() || !password.trim()) {
      setErrorMsg('Por favor, preencha email e senha');
      return;
    }

    setLoading(true);
    try {
      let user;
      if (isSignUp) {
        user = await authService.signUp(email, password);
        await firestoreService.saveUserProfile(user.uid, user.email || '', userName, false);
      } else {
        user = await authService.signIn(email, password);
      }
      onLogin(user.uid, user.email || '');
    } catch (error: any) {
      const errorMsg = error.message || 'Erro ao fazer login';
      setErrorMsg(errorMsg);
      Alert.alert('❌ Erro', errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.contentContainer}
        keyboardShouldPersistTaps="handled"
      >
        <LinearGradient
          colors={['#7c2d12', '#7f1d1d', '#b45309']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradientContainer}
        >
          <View style={styles.header}>
            <Text style={styles.title}>🎲 Torre de Dados</Text>
            <Text style={styles.subtitle}>Sistema Tormenta RPG</Text>
          </View>

          <View style={styles.formContainer}>
            {errorMsg ? (
              <View style={styles.errorBanner}>
                <MaterialCommunityIcons name="alert-circle" size={16} color="#ff6b6b" />
                <Text style={styles.errorText}>{errorMsg}</Text>
              </View>
            ) : null}

            {isSignUp && (
              <View style={styles.inputGroup}>
                <View style={styles.inputWrapper}>
                  <MaterialCommunityIcons
                    name="account"
                    size={20}
                    color="#fed7aa"
                    style={styles.icon}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="Nome (opcional)"
                    placeholderTextColor="#fed7aa"
                    value={userName}
                    onChangeText={setUserName}
                    autoCapitalize="words"
                  />
                </View>
              </View>
            )}

            <View style={styles.inputGroup}>
              <View style={styles.inputWrapper}>
                <MaterialCommunityIcons
                  name="email"
                  size={20}
                  color="#fed7aa"
                  style={styles.icon}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Email"
                  placeholderTextColor="#fed7aa"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  editable={!loading}
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <View style={styles.inputWrapper}>
                <MaterialCommunityIcons
                  name="lock"
                  size={20}
                  color="#fed7aa"
                  style={styles.icon}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Senha"
                  placeholderTextColor="#fed7aa"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  editable={!loading}
                />
                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                  disabled={loading}
                >
                  <MaterialCommunityIcons
                    name={showPassword ? 'eye-off' : 'eye'}
                    size={20}
                    color="#fed7aa"
                  />
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity
              style={[styles.submitButton, loading && styles.submitButtonDisabled]}
              onPress={handleSubmit}
              activeOpacity={0.8}
              disabled={loading}
            >
              <Text style={styles.submitButtonText}>
                {loading ? '⏳ Carregando...' : isSignUp ? 'Criar Conta' : 'Entrar'}
              </Text>
            </TouchableOpacity>

            {!isSignUp ? (
              <>
                <View style={styles.divider}>
                  <View style={styles.dividerLine} />
                  <Text style={styles.dividerText}>OU</Text>
                  <View style={styles.dividerLine} />
                </View>

                <TouchableOpacity
                  style={styles.googleButton}
                  onPress={() => {
                    Alert.alert('Em desenvolvimento', 'Login com Google será implementado em breve');
                  }}
                  activeOpacity={0.8}
                >
                  <MaterialCommunityIcons name="google" size={20} color="#fff" />
                  <Text style={styles.googleButtonText}>Entrar com Google</Text>
                </TouchableOpacity>
              </>
            ) : (
              <TouchableOpacity
                onPress={() => {
                  setIsSignUp(false);
                  setEmail('');
                  setPassword('');
                  setUserName('');
                  setErrorMsg('');
                }}
                activeOpacity={0.7}
              >
                <Text style={styles.toggleText}>Voltar ao login</Text>
              </TouchableOpacity>
            )}

            {!isSignUp && (
              <TouchableOpacity
                onPress={() => {
                  setIsSignUp(true);
                  setErrorMsg('');
                }}
                activeOpacity={0.7}
              >
                <Text style={styles.toggleText}>
                  Não tem uma conta? Criar
                </Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              onPress={async () => {
                Alert.alert('🔧 Testando Firebase...', 'Verifique o Console (F12)');
                await firebaseDebug.testFirebaseConfig();
              }}
              style={styles.debugButton}
            >
              <Text style={styles.debugButtonText}>🔧 Testar Firebase</Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1e1b4b',
  },
  contentContainer: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  gradientContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#fed7aa',
  },
  formContainer: {
    width: '100%',
    maxWidth: 320,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  icon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    color: '#fff',
    fontSize: 14,
  },
  submitButton: {
    backgroundColor: '#ea580c',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 20,
  },
  submitButtonDisabled: {
    backgroundColor: '#999',
    opacity: 0.7,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  dividerText: {
    marginHorizontal: 10,
    color: '#fed7aa',
    fontSize: 12,
  },
  googleButton: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  googleButtonText: {
    color: '#fff',
    fontSize: 14,
    marginLeft: 8,
    fontWeight: '500',
  },
  adminButton: {
    flexDirection: 'row',
    backgroundColor: 'rgba(76, 175, 80, 0.2)',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#4cb50099',
    marginBottom: 12,
  },
  adminButtonText: {
    color: '#fff',
    fontSize: 14,
    marginLeft: 8,
    fontWeight: '500',
  },
  errorBanner: {
    backgroundColor: 'rgba(255, 107, 107, 0.2)',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ff6b6b99',
  },
  debugButton: {
    marginTop: 16,
    padding: 8,
    borderRadius: 6,
    backgroundColor: 'rgba(100, 100, 100, 0.3)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  debugButtonText: {
    color: '#aaa',
    textAlign: 'center',
    fontSize: 12,
  },
  errorText: {
    color: '#ff6b6b',
    fontSize: 12,
    marginLeft: 8,
    flex: 1,
  },
  toggleText: {
    color: '#fed7aa',
    textAlign: 'center',
    marginTop: 16,
    fontSize: 14,
  },
});
