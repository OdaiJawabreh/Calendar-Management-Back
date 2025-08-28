import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as admin from 'firebase-admin';

@Injectable()
export class FirebaseService implements OnModuleInit {
  private db: admin.firestore.Firestore;

  constructor(private configService: ConfigService) {}

  async onModuleInit() {
    try {
      const privateKey = this.configService.get<string>('FIREBASE_PRIVATE_KEY')?.replace(/\\n/g, '\n');
      const projectId = this.configService.get<string>('FIREBASE_PROJECT_ID');
      const clientEmail = this.configService.get<string>('FIREBASE_CLIENT_EMAIL');
      
      
      
      if ( !admin.apps.length && privateKey && projectId && clientEmail) {
        console.log("OM HERE");
        
        admin.initializeApp({
          credential: admin.credential.cert({
            projectId,
            privateKey,
            clientEmail,
          }),
        });
        this.db = admin.firestore();
        console.log('Firebase initialized successfully');
      } else {
        console.warn('Firebase credentials not properly configured or mock mode forced. Using mock mode.');
        // this.db remains undefined, which will trigger mock mode
      }
    } catch (error) {
      console.log(error);
      
      console.warn('Failed to initialize Firebase:', error.message);
      console.warn('Running in mock mode without Firebase');
      // this.db remains undefined, which will trigger mock mode
    }
  }

  getFirestore(): admin.firestore.Firestore {
    return this.db;
  }

  async createDocument(collection: string, data: any, id?: string): Promise<string> {
    if (!this.db) {
      // Mock mode - return a generated ID
      const mockId = id || `mock_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      console.log(`Mock: Created document in ${collection} with ID: ${mockId}`);
      return mockId;
    }
    
    try {
      if (id) {
        await this.db.collection(collection).doc(id).set(data);
        return id;
      } else {
        const docRef = await this.db.collection(collection).add(data);
        return docRef.id;
      }
    } catch (error) {
      throw new Error(`Failed to create document: ${error.message}`);
    }
  }

  async getDocument(collection: string, id: string): Promise<any> {
    if (!this.db) {
      console.log(`Mock: Get document ${id} from ${collection}`);
      return null; // Mock mode - return null for non-existent documents
    }
    
    try {
      const doc = await this.db.collection(collection).doc(id).get();
      if (!doc.exists) {
        return null;
      }
      return { id: doc.id, ...doc.data() };
    } catch (error) {
      throw new Error(`Failed to get document: ${error.message}`);
    }
  }

  async updateDocument(collection: string, id: string, data: any): Promise<void> {
    if (!this.db) {
      console.log(`Mock: Update document ${id} in ${collection}`);
      return; // Mock mode - do nothing
    }
    
    try {
      await this.db.collection(collection).doc(id).update(data);
    } catch (error) {
      throw new Error(`Failed to update document: ${error.message}`);
    }
  }

  async deleteDocument(collection: string, id: string): Promise<void> {
    if (!this.db) {
      console.log(`Mock: Delete document ${id} from ${collection}`);
      return; // Mock mode - do nothing
    }
    
    try {
      await this.db.collection(collection).doc(id).delete();
    } catch (error) {
      throw new Error(`Failed to delete document: ${error.message}`);
    }
  }

  async getCollection(collection: string, filters?: any[]): Promise<any[]> {
    console.log(this.db, "Taha");
    
    if (!this.db) {
      console.log(`Mock: Get collection ${collection} with filters:`, filters);
      return []; // Mock mode - return empty array
    }
    
    try {
      let query: admin.firestore.Query = this.db.collection(collection);
      
      if (filters) {
        filters.forEach(filter => {
          query = query.where(filter.field, filter.operator, filter.value);
        });
      }

      const snapshot = await query.get();
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      throw new Error(`Failed to get collection: ${error.message}`);
    }
  }
}
