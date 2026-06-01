import { authService } from './authService';
import { firestoreService } from './firestoreService';

const ADMIN_EMAIL = 'admin.pedro@gmail.com';
const ADMIN_PASSWORD = 'admin123';

export const adminService = {
  createFirstAdmin: async () => {
    try {
      const currentUser = authService.getCurrentUser();
      if (currentUser?.email === ADMIN_EMAIL) {
        console.log('Admin já existe');
        return { success: true, message: 'Admin já existe' };
      }

      try {
        const adminUser = await authService.signUp(ADMIN_EMAIL, ADMIN_PASSWORD);
        await firestoreService.saveUserProfile(adminUser.uid, ADMIN_EMAIL, 'Admin', true);
        console.log('Admin criado com sucesso!');
        return { success: true, message: 'Admin criado com sucesso!' };
      } catch (signUpError: any) {
        if (signUpError.message.includes('already')) {
          console.log('Usuário admin já existe, atualizando...');
          const adminUser = await authService.signIn(ADMIN_EMAIL, ADMIN_PASSWORD);
          await firestoreService.saveUserProfile(adminUser.uid, ADMIN_EMAIL, 'Admin', true);
          return { success: true, message: 'Admin atualizado' };
        }
        throw signUpError;
      }
    } catch (error: any) {
      console.error('Erro ao criar admin:', error);
      throw new Error(error.message);
    }
  },

  isAdmin: async (uid: string): Promise<boolean> => {
    try {
      const profile = await firestoreService.getUserProfile(uid);
      return profile?.isAdmin ?? false;
    } catch (error) {
      console.error('Erro ao verificar admin:', error);
      return false;
    }
  },

  createUser: async (email: string, password: string, displayName: string = '') => {
    try {
      const currentUser = authService.getCurrentUser();
      if (!currentUser) {
        throw new Error('Você precisa estar autenticado');
      }

      const isAdminUser = await adminService.isAdmin(currentUser.uid);
      if (!isAdminUser) {
        throw new Error('Apenas administradores podem criar novos usuários');
      }

      const newUser = await authService.signUp(email, password);
      
      await firestoreService.saveUserProfile(newUser.uid, newUser.email || '', displayName, false);

      return { success: true, message: 'Usuário criado com sucesso', user: newUser };
    } catch (error: any) {
      throw new Error(error.message);
    }
  },

  listAllUsers: async () => {
    try {
      const currentUser = authService.getCurrentUser();
      if (!currentUser) {
        throw new Error('Você precisa estar autenticado');
      }

      const isAdminUser = await adminService.isAdmin(currentUser.uid);
      if (!isAdminUser) {
        throw new Error('Apenas administradores podem listar usuários');
      }

      return { success: true, message: 'Lista de usuários' };
    } catch (error: any) {
      throw new Error(error.message);
    }
  },
};
