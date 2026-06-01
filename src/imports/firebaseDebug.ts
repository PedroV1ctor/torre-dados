import { auth } from './firebase';

export const firebaseDebug = {
  testFirebaseConfig: async () => {
    try {
      console.log('=== FIREBASE DEBUG ===');
      console.log('Firebase App Initialized:', !!auth);
      console.log('Auth Object:', auth);
      console.log('Project ID:', auth.app.options.projectId);
      console.log('API Key:', auth.app.options.apiKey);
      console.log('Auth Domain:', auth.app.options.authDomain);
      
      const testUrl = `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${auth.app.options.apiKey}`;
      console.log('Testing API endpoint:', testUrl);
      
      const response = await fetch(testUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken: 'test' })
      });
      
      console.log('API Response Status:', response.status);
      const data = await response.json();
      console.log('API Response:', data);
      
      if (response.status === 400 && data.error?.code === 'OPERATION_NOT_ALLOWED') {
        console.error('❌ EMAIL/PASSWORD AUTHENTICATION NÃO ESTÁ ATIVADO!');
        console.error('Ative em: Firebase Console > Authentication > Sign-in method > Email/Password');
        return false;
      }
      
      console.log('✅ Firebase parece estar configurado corretamente');
      return true;
    } catch (error) {
      console.error('Firebase Debug Error:', error);
      return false;
    }
  }
};
