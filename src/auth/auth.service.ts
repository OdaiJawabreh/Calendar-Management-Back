import { Injectable } from '@nestjs/common';
import { FirebaseService } from '../firebase/firebase.service';

@Injectable()
export class AuthService {
  private readonly collection = 'users';

  constructor(private readonly firebaseService: FirebaseService) {}

  async createUser(userData: any): Promise<any> {
    const now = new Date().toISOString();
    const user = {
      ...userData,
      createdAt: now,
      updatedAt: now,
    };

    const id = await this.firebaseService.createDocument(this.collection, user, userData.uid);
    return { id, ...user };
  }

  async getUser(uid: string): Promise<any> {
    return this.firebaseService.getDocument(this.collection, uid);
  }

  async updateUser(uid: string, userData: any): Promise<any> {
    const updatedData = {
      ...userData,
      updatedAt: new Date().toISOString(),
    };

    await this.firebaseService.updateDocument(this.collection, uid, updatedData);
    return updatedData;
  }
}
