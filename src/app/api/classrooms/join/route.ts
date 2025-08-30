
import { NextRequest, NextResponse } from 'next/server';
import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';

// Initialize Firebase Admin SDK
function initializeFirebaseAdmin() {
  if (getApps().length > 0) {
    return;
  }
  
  const serviceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
  if (!serviceAccountKey) {
    throw new Error('Firebase service account key is not set in environment variables.');
  }
  
  try {
    const serviceAccount = JSON.parse(serviceAccountKey);
    initializeApp({
      credential: cert(serviceAccount)
    });
  } catch(e) {
    console.error("Failed to parse Firebase service account key:", e);
    throw new Error("Firebase service account key is malformed.");
  }
}


export async function POST(req: NextRequest) {
  try {
    initializeFirebaseAdmin();
    const db = getFirestore();

    const body = await req.json();
    const { classCode, token } = body;

    if (!classCode || !token) {
      return NextResponse.json({ error: 'Missing class code or auth token.' }, { status: 400 });
    }

    // Verify user's token
    const decodedToken = await getAuth().verifyIdToken(token);
    const userId = decodedToken.uid;

    // Find the classroom with the given code
    const classroomsRef = db.collection('classrooms');
    const classroomQuery = await classroomsRef.where('classCode', '==', classCode.trim()).limit(1).get();

    if (classroomQuery.empty) {
      return NextResponse.json({ error: 'Invalid class code.' }, { status: 404 });
    }

    const classroomDoc = classroomQuery.docs[0];
    const classroomData = classroomDoc.data();

    if (classroomData.memberIds.includes(userId)) {
      return NextResponse.json({ message: 'Already a member.', classroomId: classroomDoc.id }, { status: 200 });
    }

    // Add user to the classroom and user's own classroom list
    const userClassroomRef = db.collection('users').doc(userId).collection('classrooms').doc(classroomDoc.id);

    await db.runTransaction(async (transaction) => {
        transaction.update(classroomDoc.ref, {
            memberIds: FieldValue.arrayUnion(userId)
        });
        transaction.set(userClassroomRef, {
            classroomId: classroomDoc.id,
            joinedAt: FieldValue.serverTimestamp()
        });
    });
    
    return NextResponse.json({ message: 'Successfully joined classroom.', classroomId: classroomDoc.id }, { status: 200 });

  } catch (error: any) {
    console.error('Error joining classroom:', error);
    if (error.code === 'auth/id-token-expired') {
        return NextResponse.json({ error: 'Authentication token has expired. Please sign in again.' }, { status: 401 });
    }
    return NextResponse.json({ error: error.message || 'An unexpected error occurred.' }, { status: 500 });
  }
}
